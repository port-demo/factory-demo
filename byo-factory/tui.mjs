// The factory screen: the line, what the current worker may use, what the stage has produced, and what it is doing.
import { myApproval } from './approval.mjs'
import { STAGES, workItemUrl } from './flow.mjs'
import { ROLES } from './roles.mjs'
import { RUNTIME } from './container.mjs'
import { HOST, blockedCommands, describe, elapsed } from './runtime.mjs'

const tty = process.stdout.isTTY
const paint = (code) => (text) => (tty ? `\x1b[${code}m${text}\x1b[0m` : text)
const dim = paint(2)
const bold = paint(1)
const green = paint(32)
const yellow = paint(33)
const red = paint(31)
const cyan = paint(36)
const inverse = paint(7)

export const view = { id: null, data: null, role: null, selected: null, tools: {}, skills: {}, used: new Set(), loaded: new Set(), log: [], back: 0, onLog: null, gate: null, mode: 'work', artifacts: [], index: 0, scroll: 0, diff: null, diffFor: null, runtime: {}, person: null, ask: null, notice: null }

const KEPT = 2000
const KINDS = ['say', 'port', 'tool', 'error', 'stage', 'done', 'failed', 'note']

// Puts a saved log back on the screen. The file sits near the workers' folders, so it is checked like their text.
export function restoreLog(entries) {
  view.log = entries
    .filter((e) => KINDS.includes(e?.kind) && STAGES.includes(e.stage))
    .map((e) => ({ kind: e.kind, stage: e.stage, name: clean(String(e.name ?? '')), text: clean(String(e.text ?? '')), saved: true }))
    .slice(-KEPT)
}

// kind: say (the agent talking), port and tool (its calls), error, stage, done, failed, or note (the runner).
export function log(line, kind = 'note', name = '') {
  const text = clean(String(line).replace(/\s+/g, ' ')).trim()
  if (!text && !name) return
  // Opening an item again would repeat where it stands.
  const previous = view.log.at(-1)
  if (kind === 'note' && previous?.kind === 'note' && previous.text === text) return
  // A sign-in link is only good now, so it is not written down.
  const saved = text.startsWith('Sign in: ')
  view.log.push({ kind, name: clean(name), text, stage: view.role ?? view.data?.stage ?? 'spec', ...(saved && { saved }) })
  view.onLog?.()
  view.log = view.log.slice(-KEPT)
  if (tty) draw()
  else console.log([name, text].filter(Boolean).join(' '))
}

// A worker's own folder is long and says nothing: show paths from inside it.
const shortPaths = (text) => text.replace(/(^|[\s'"=])\/work\//g, '$1').replace(/[^\s'"=]*\/(?:intake\/spec|wi-\w+\/(?:spec|build|review))\//g, '')

// A bar across the left side where a stage begins, with how that stage stands now.
function stageBar(stage, width) {
  const info = view.data?.stages[stage]
  const status = view.role === stage ? 'active' : info?.status ?? 'todo'
  const role = ROLES[stage]
  const left = ` ${STAGES.indexOf(stage) + 1} ${stage.toUpperCase()}  ${role ? `${role.label} · ${WORKER[stage]}` : WORKER[stage]}`
  const state = view.role === stage ? '● working' : { done: '✓ done', active: '● open', failed: '✗ failed', todo: '' }[status]
  const right = `${state}${info?.cost ? `  $${info.cost.toFixed(2)}` : ''} `
  return MARK[status][1](inverse(clip(`${left}${' '.repeat(Math.max(2, width - left.length - right.length))}${right}`, width)))
}

function entryRows({ kind, name, text }, width) {
  if (kind === 'port' || kind === 'tool') {
    const args = clip(shortPaths(text), Math.max(1, width - name.length - 5))
    return [kind === 'port' ? `  ${cyan(`◆ ${name}`)} ${dim(args)}` : dim(`  · ${name} ${args}`)]
  }
  if (kind === 'error') return [red(`    ✗ ${clip(shortPaths(text), width - 6)}`)]
  const [mark, color] = { say: ['●', (t) => t], done: ['✓', green], failed: ['✗', red], note: ['›', dim] }[kind]
  return wrap(`${mark} ${text}`, width, '  ').map(color)
}

// The activity log, one section per stage, with talking, Port calls and local tools told apart at a glance.
// Each row carries its section's bar, so it can be kept in view when the log scrolls past it.
function logRows(width, only) {
  const rows = []
  let current = null
  let bar = null
  let last = null
  const open = (stage) => {
    current = stage
    bar = stageBar(stage, width)
    if (rows.length) rows.push({ text: '', bar })
    rows.push({ text: bar, bar })
    last = null
  }
  const entries = only ? view.log.filter((entry) => entry.stage === only) : view.log
  // Finished stages with nothing logged here still get their section.
  const seen = new Set(entries.map((entry) => entry.stage))
  const first = Math.min(...entries.map((entry) => STAGES.indexOf(entry.stage)), STAGES.length)
  for (const stage of only ? [only] : STAGES.slice(0, first)) {
    if (seen.has(stage) || (!only && view.data?.stages[stage]?.status !== 'done')) continue
    open(stage)
    rows.push({ text: dim('  no log saved on this machine · a to read what it handed over'), bar })
  }
  for (const entry of entries) {
    // A worker starting marks a new section even in the same stage, as when it is tried again.
    if (entry.kind === 'stage' || entry.stage !== current) open(entry.stage)
    if (entry.kind === 'stage') continue
    const spaced = ['say', 'done', 'failed']
    if (last && (spaced.includes(entry.kind) || spaced.includes(last))) rows.push({ text: '', bar })
    last = entry.kind
    rows.push(...entryRows(entry, width).map((text) => ({ text, bar })))
  }
  return rows
}

// The rows that fit, the newest unless scrolled back, with the bar of their stage kept on top.
function logWindow(width, height) {
  const rows = logRows(width, view.selected)
  view.back = Math.max(0, Math.min(view.back, rows.length - height))
  const end = rows.length - view.back
  const shown = rows.slice(Math.max(0, end - height), end)
  if (end > height && shown[0].text !== shown[0].bar) shown[0] = { text: shown[0].bar }
  return shown.map((row) => row.text)
}

// Lines added and removed per file.
export function diffStats(diff) {
  const files = []
  let inHunk = false
  for (const line of diff.split('\n')) {
    const head = line.match(/^diff --git a\/.* b\/(.*)$/)
    if (head) {
      files.push({ file: head[1], added: 0, removed: 0 })
      inHunk = false
    } else if (line.startsWith('@@')) inHunk = true
    else if (inHunk && line.startsWith('+')) files.at(-1).added++
    else if (inHunk && line.startsWith('-')) files.at(-1).removed++
  }
  return files
}

const MAX_FILES = 6

function changeRows(width) {
  const files = diffStats(view.diff?.diff ?? '')
  if (!files.length) return ['', bold('CHANGES'), dim(clip(view.diff?.error ?? '  none yet', width))]
  const total = (key) => files.reduce((sum, f) => sum + f[key], 0)
  const count = `${files.length} file${files.length === 1 ? '' : 's'}`
  const rows = ['', `${bold('CHANGES')}  ${count}  ${green(`+${total('added')}`)} ${red(`-${total('removed')}`)}  ${dim('d to read')}`]
  for (const { file, added, removed } of files.slice(0, MAX_FILES)) {
    const name = clean(file)
    const room = width - 14
    // The end of a path says more than its start.
    const short = name.length > room ? `…${name.slice(1 - room)}` : name
    rows.push(`  ${green(`+${added}`.padEnd(5))}${red(`-${removed}`.padEnd(5))} ${short}`)
  }
  if (files.length > MAX_FILES) rows.push(dim(`  and ${files.length - MAX_FILES} more`))
  return rows
}

const WORKER = { spec: 'Sonnet', build: 'Sonnet', review: 'Opus', release: 'a person' }
const MARK = { done: ['✓', green], active: ['●', yellow], failed: ['✗', red], todo: [' ', dim] }
const CHECK = { passed: green('✓'), approved: green('✓'), pending: yellow('…'), failed: red('✗'), rejected: red('✗') }
// Artifacts and code are written by agents: keep their control characters away from the terminal.
const clean = (text) => text.replace(/\t/g, '  ').replace(/[\x00-\x09\x0b-\x1f\x7f-\x9f]/g, '')
const visible = (text) => text.replace(/\x1b\[\d+m/g, '')

// The line, top to bottom.
function diagram(data, shown) {
  return STAGES.flatMap((stage, i) => {
    const info = data?.stages[stage]
    const status = info?.status ?? (i === 0 && view.role ? 'active' : 'todo')
    const [mark, color] = MARK[status]
    const note = view.role === stage ? 'working' : info?.cost ? `$${info.cost.toFixed(2)}` : ''
    const row = `${color(`[${mark}] ${i + 1} ${stage.toUpperCase().padEnd(8)}`)} ${WORKER[stage].padEnd(9)}${note}${stage === shown ? bold(' <') : ''}`
    return i === STAGES.length - 1 ? [row] : [row, dim(' |')]
  })
}

// Wraps a list of items under a heading, painting each one without breaking the column.
function listing(label, items, width) {
  const lines = []
  let line = ''
  let used = 0
  for (const [text, color = (t) => t] of items) {
    if (used && used + text.length + 2 > width - 2) {
      lines.push(line)
      line = ''
      used = 0
    }
    line += `${used ? '  ' : ''}${color(text)}`
    used += text.length + 2
  }
  lines.push(line)
  return ['', bold(label), ...lines.map((text) => `  ${text}`)]
}

const clip = (text, room) => (text.length > room ? `${text.slice(0, room - 1)}…` : text)

function wrap(text, width, indent = '    ') {
  const lines = []
  let rest = text
  while (rest.length > width && rest.length > indent.length) {
    const space = rest.lastIndexOf(' ', width)
    const at = space > width / 2 ? space : width
    lines.push(rest.slice(0, at))
    rest = `${indent}${rest.slice(at).trimStart()}`
  }
  return [...lines, rest]
}

export const shownStage = () => view.selected ?? view.role ?? view.data?.stage ?? 'spec'

// Right column: where the work is and what the worker may use.
function overview(width) {
  const data = view.data
  const shown = shownStage()
  const info = data?.stages[shown]
  const role = ROLES[shown]
  const rows = [bold('THE LINE'), ...diagram(data, shown), ...(view.id ? changeRows(width) : []), '', dim('─'.repeat(width)), bold(`${shown.toUpperCase()}${view.selected ? dim('  selected, 0 to follow') : ''}`)]
  if (role) {
    rows.push(clip(`${role.label} · ${role.model}`, width), dim(clip(`vMCP ${role.server.url.split('/').pop()}`, width)))
    const run = view.runtime[shown]
    rows.push('', `${bold('RUNTIME')} ${dim('i for more')}`, `  ${clip(RUNTIME === 'container' ? 'isolated container' : 'local process, no sandbox', width - 2)}`)
    rows.push(dim(`  ${clip(run?.state ? `${run.state} · ${elapsed(run)} · pid ${run.pid}` : HOST, width - 2)}`))
    const skills = view.skills[shown] ?? []
    rows.push(...listing('SKILLS', skills.length ? skills.map((s) => (view.loaded.has(s) ? [`${s} (loaded)`, green] : [s])) : [['shown when the stage opens', dim]], width))
    const tools = view.tools[shown]
    rows.push(...listing('PORT TOOLS', tools ? tools.map((t) => [clip(t, width - 2), view.used.has(t) ? green : undefined]) : [['shown when the stage opens', dim]], width))
    rows.push(...listing('LOCAL', role.tools.split(',').map((t) => [t, view.used.has(t) ? green : undefined]), width))
    rows.push(...listing(RUNTIME === 'container' ? 'NOT IN THE CONTAINER' : 'BLOCKED', (RUNTIME === 'container' ? ['git', 'gh', 'ssh', 'Keychain', 'your files'] : blockedCommands()).map((b) => [b, red]), width))
  } else {
    rows.push('No agent: a person merges the', 'pull request in GitHub.')
  }
  rows.push('', bold('CHECKS'))
  const checks = info?.checks ?? []
  rows.push(...(checks.length ? checks.map((c) => `  ${CHECK[c.result] ?? dim('○')} ${clip(c.id, width - 4)}`) : [dim('  none yet')]))
  rows.push('', `${bold('OUTPUTS')} ${dim('a to read')}`)
  const outputs = info?.outputs ?? []
  if (!outputs.length) rows.push(dim('  none yet'))
  for (const o of outputs) {
    const value = o.value.replace(/[#`*]/g, '').replace(/\s+/g, ' ').trim()
    rows.push(`  ${o.key}${o.state === 'accepted' ? '' : dim(' (draft)')}`, dim(`    ${clip(value, width - 4)}`))
  }
  return rows
}

const diffColor = (line) => {
  if (/^(diff |index |\+\+\+|---)/.test(line)) return bold
  if (line.startsWith('@@')) return yellow
  if (line.startsWith('+')) return green
  return line.startsWith('-') ? red : (text) => text
}

// What the signed-in person can do about a waiting approval.
function decisionRows(width) {
  const rows = []
  if (view.notice) rows.push(clip(view.notice, width - 1))
  if (view.ask?.decision === 'approve') rows.push(bold(clip(`Approve "${view.ask.seen.title}" on ${view.id}? y to confirm · esc to cancel`, width - 1)))
  else if (view.ask) rows.push(bold(clip(`Decline: type why, then enter (esc cancels) > ${view.ask.notes}`, width - 1)))
  else if (myApproval(view.data, view.person)) rows.push(bold(green(clip(`Waiting for YOU: ${view.data.pending.title} · v read it · y approve · n decline`, width - 1))))
  else if (view.data?.pending && !view.person) rows.push(dim(clip('s signs you in, to approve from here', width - 1)))
  return rows
}

const clean_lines = (text, width) => text.split('\n').flatMap((line) => wrap(clean(line), width - 1, ''))

// The full-width reader: one artifact, or the code changes, scrollable.
function reader(width, height) {
  let title
  let note
  let rows
  if (view.mode === 'approval') {
    const pending = view.data?.pending
    title = bold(clip(pending ? `WAITING: ${pending.title}` : 'Nothing is waiting', width - 1))
    note = pending ? `for ${pending.users.join(', ')}` : ''
    rows = clean_lines(pending?.review ?? '', width)
  } else if (view.mode === 'runtime') {
    const stage = ROLES[shownStage()] ? shownStage() : 'spec'
    title = `${bold('RUNTIME')}  ${Object.keys(ROLES).map((s) => (s === stage ? bold(`[${s}]`) : dim(s))).join('  ')}`
    note = ROLES[stage].label
    rows = describe(stage, ROLES[stage], view.runtime[stage]).flatMap((row) => {
      if (typeof row === 'string') return ['', bold(row)]
      const [label, value] = row
      return wrap(clean(value), width - 16, '').map((part, i) => `  ${(i ? '' : label).padEnd(13)}${part}`)
    })
  } else if (view.mode === 'diff') {
    const diff = view.diff
    const files = diff?.diff.match(/^diff --git /gm)?.length ?? 0
    title = `${bold('CODE CHANGES')}  ${diff ? clip(`${files} file${files === 1 ? '' : 's'} · ${diff.source}`, width - 16) : 'reading…'}`
    note = diff?.file ?? ''
    rows = (diff?.diff ?? '').split('\n').flatMap((line) => wrap(clean(line), width - 1, '  ').map(diffColor(line)))
  } else {
    const list = view.artifacts
    view.index = Math.max(0, Math.min(view.index, list.length - 1))
    const item = list[view.index]
    title = list.map((a, i) => (i === view.index ? bold(`[${a.stage}: ${a.key}]`) : dim(`${a.stage}: ${a.key}`))).join('  ')
    // Too many to show side by side: name the one being read.
    if (visible(title).length >= width) title = bold(`[${item.stage}: ${item.key}]  ${view.index + 1} of ${list.length}`)
    note = item ? `${item.state} · saved to ${item.file}` : ''
    rows = item ? item.value.split('\n').flatMap((line) => wrap(clean(line), width - 1, '')) : [dim('No stage has handed anything over yet.')]
    title ||= bold('ARTIFACTS')
  }
  const decision = decisionRows(width)
  const room = height - 5 - decision.length
  view.scroll = Math.max(0, Math.min(view.scroll, rows.length - room))
  const body = Array.from({ length: room }, (_, i) => rows[view.scroll + i] ?? '')
  const last = Math.min(rows.length, view.scroll + room)
  return [
    title,
    dim(clip(note, width - 1)),
    dim('─'.repeat(width - 1)),
    ...body,
    dim('─'.repeat(width - 1)),
    ...decision,
    dim(clip(`lines ${rows.length ? view.scroll + 1 : 0}-${last} of ${rows.length} · ↑↓ space scroll · ←→ next · a artifacts · d changes · i runtime · esc back`, width - 1)),
  ].join('\n')
}

export function frame(width, height) {
  if (view.mode !== 'work') return reader(width, height)
  const right = Math.min(56, Math.max(38, Math.floor(width * 0.4)))
  const left = width - right - 3
  const data = view.data
  const total = data ? Object.values(data.stages).reduce((sum, s) => sum + s.cost, 0) : 0
  const head = [
    `${bold('SOFTWARE FACTORY')} ${dim('governed by Port')}   ${dim(`cost $${total.toFixed(2)}`)}   ${view.person ? green(`you: ${view.person}`) : dim('not signed in · s to sign in')}`,
    view.id ? clip(`${view.id}  ${data?.title ?? ''}${data ? `  [${data.state}]` : ''}`, width - 1) : dim('new work item'),
    dim('─'.repeat(width - 1)),
  ]
  const foot = [
    dim('─'.repeat(width - 1)),
    ...(view.gate ? [yellow(clip(view.gate, width - 1)), view.id ? dim(clip(workItemUrl(view.id), width - 1)) : ''] : []),
    ...decisionRows(width),
    dim(view.gate ? 'checking Port every 10s · r now · ↑↓ log · 1-4 stage · 0 all · a d i views · q quit' : '↑↓ scroll log · 1-4 stage · 0 all · a artifacts · d changes · i runtime · ctrl-c quit'),
  ]
  const room = height - head.length - foot.length
  const progress = data?.progress ? [...wrap(`progress: ${data.progress}`, left).map(yellow), ''] : []
  const work = logWindow(left, Math.max(1, room - progress.length - 1))
  const where = view.selected ? `  ${view.selected.toUpperCase()} only · 0 for all` : ''
  const scrolled = view.back ? `  ${view.back} lines below ↓` : ''
  const leftRows = [`${bold('WORK')}${dim(clip(`${where}${scrolled}`, left - 4))}`, ...progress, ...work]
  let rightRows = overview(right)
  // In a short window the spacing goes first, then the lines between the stages.
  for (const spare of [(row) => row === '', (row) => visible(row) === ' |']) {
    if (rightRows.length > room) rightRows = rightRows.filter((row) => !spare(row))
  }
  if (rightRows.length > room) rightRows.splice(room - 1, rightRows.length, dim('  … make the window taller'))
  const body = Array.from({ length: room }, (_, i) => {
    const cell = leftRows[i] ?? ''
    return `${cell}${' '.repeat(Math.max(0, left - visible(cell).length))} ${dim('│')} ${rightRows[i] ?? ''}`
  })
  return [...head, ...body, ...foot].join('\n')
}

export function draw() {
  if (!tty) return
  const width = Math.max(90, process.stdout.columns || 120)
  const height = Math.max(24, process.stdout.rows || 40)
  process.stdout.write(`\x1b[H\x1b[2J${frame(width, height)}`)
}
