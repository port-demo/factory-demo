// One screen: what the agent is doing on the left; its plan, changes and result on the right.
const tty = process.stdout.isTTY
const paint = (code) => (text) => (tty ? `\x1b[${code}m${text}\x1b[0m` : text)
const dim = paint(2)
const bold = paint(1)
const inverse = paint(7)
const green = paint(32)
const yellow = paint(33)
const red = paint(31)
const cyan = paint(36)

// Text from the agent and its files: keep its control characters away from the terminal.
export const clean = (text) => String(text).replace(/\t/g, '  ').replace(/[\x00-\x09\x0b-\x1f\x7f-\x9f]/g, '')
export const visible = (text) => text.replace(/\x1b\[\d+m/g, '')
const clip = (text, room) => (text.length > room ? `${text.slice(0, Math.max(0, room - 1))}…` : text)

function wrap(text, width, indent = '') {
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

export const newState = () => ({
  task: '', repo: '', branch: '', model: '', status: 'starting', plan: { steps: [], at: 0 },
  log: [], files: [], diff: '', result: null, cost: 0, turns: 0, seconds: 0,
  mode: 'work', back: 0, typing: null, notice: null,
})

// kind: task (what it was asked), say, tool, error or note.
export function logRows(log, width) {
  const rows = []
  let last = null
  for (const { kind, name, text } of log) {
    if (last && (kind === 'say' || kind === 'task' || last === 'say' || last === 'task')) rows.push('')
    last = kind
    if (kind === 'task') rows.push(...wrap(`${text}`, width - 2).map((row) => inverse(` ${row.padEnd(width - 2)} `)))
    else if (kind === 'tool') rows.push(`  ${cyan(`· ${name}`)} ${dim(clip(text, width - name.length - 5))}`)
    else if (kind === 'error') rows.push(red(`    ✗ ${clip(text, width - 6)}`))
    else if (kind === 'say') rows.push(...wrap(`● ${text}`, width, '  '))
    else rows.push(...wrap(`› ${text}`, width, '  ').map(dim))
  }
  return rows
}

const STATUS = { starting: ['● starting', yellow], working: ['● working', yellow], done: ['✓ done', green], blocked: ['✗ blocked', red], failed: ['✗ failed', red], stopped: ['✗ stopped', red] }

export const duration = (seconds) => (seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`)

function planRows({ plan, status }, width) {
  if (!plan.steps.length) return [dim('  not written yet')]
  return plan.steps.flatMap((step, i) => {
    const state = status === 'done' || i < plan.at ? 'past' : i === plan.at ? 'now' : 'next'
    const mark = { past: green('✓'), now: yellow('●'), next: dim('○') }[state]
    const color = state === 'now' ? bold : state === 'next' ? dim : (text) => text
    return wrap(clean(step), width - 4).map((row, n) => `  ${n ? ' ' : mark} ${color(row)}`)
  })
}

function changeRows({ files }, width) {
  if (!files.length) return [dim('  none yet')]
  const rows = files.slice(0, 8).map(({ file, added, removed }) => {
    const name = clean(file)
    const room = width - 14
    return `  ${green(`+${added}`.padEnd(5))}${red(`-${removed}`.padEnd(5))} ${name.length > room ? `…${name.slice(1 - room)}` : name}`
  })
  if (files.length > 8) rows.push(dim(`  and ${files.length - 8} more`))
  return rows
}

function side(state, width) {
  const total = (key) => state.files.reduce((sum, f) => sum + f[key], 0)
  const rows = [bold('PLAN'), ...planRows(state, width), '']
  rows.push(state.files.length ? `${bold('CHANGES')}  ${green(`+${total('added')}`)} ${red(`-${total('removed')}`)}  ${dim('d to read')}` : bold('CHANGES'))
  rows.push(...changeRows(state, width))
  const { result } = state
  if (result) {
    rows.push('', bold('RESULT'), ...wrap(clean(result.summary.replace(/\s+/g, ' ')), width - 2).map((row) => `  ${row}`))
    // The link is never cut: it is there to be clicked or copied.
    if (result.pr_url) rows.push('', bold('PULL REQUEST'), ...wrap(clean(result.pr_url), width - 2).map((row) => `  ${cyan(row)}`))
    rows.push('', `${bold('CHECKS')} ${dim('as the agent reports them')}`)
    for (const check of result.checks ?? []) rows.push(...wrap(clean(check.replace(/\s+/g, ' ')), width - 4).map((row, n) => `  ${n ? ' ' : '·'} ${row}`))
  }
  rows.push('', bold('RUN'), ...[`model ${state.model}`, `branch ${state.branch}`, `clone ${state.repo}`].flatMap((line) => wrap(clean(line), width - 2, '  ').map((row) => dim(`  ${row}`))))
  return rows
}

const diffColor = (line) => {
  if (/^(diff |index |\+\+\+|---)/.test(line)) return bold
  if (line.startsWith('@@')) return yellow
  if (line.startsWith('+')) return green
  return line.startsWith('-') ? red : (text) => text
}

export function frame(state, width, height) {
  const [label, color] = STATUS[state.status]
  const head = [
    `${bold('SHADOW SOFTWARE FACTORY')}  ${color(label)}   ${dim(`${duration(state.seconds)} · ${state.turns} turns · $${state.cost.toFixed(2)}`)}`,
    clip(clean(state.task), width - 1),
    dim('─'.repeat(width - 1)),
  ]
  const keys = state.mode === 'diff' ? '↑↓ space scroll · esc back' : state.status === 'working' || state.status === 'starting' ? '↑↓ scroll · d changes · q q stops' : 'f follow up · d changes · ↑↓ scroll · q quit'
  const foot = [dim('─'.repeat(width - 1))]
  if (state.typing !== null) foot.push(bold(clip(`Follow up (enter sends, esc cancels) > ${state.typing}`, width - 1)))
  else if (state.notice) foot.push(yellow(clip(state.notice, width - 1)))
  foot.push(dim(keys))
  const room = height - head.length - foot.length

  if (state.mode === 'diff') {
    const rows = state.diff ? state.diff.split('\n').flatMap((line) => wrap(clean(line), width - 1, '  ').map(diffColor(line))) : [dim('No changes yet.')]
    state.back = Math.max(0, Math.min(state.back, rows.length - room))
    return [...head, ...Array.from({ length: room }, (_, i) => rows[state.back + i] ?? ''), ...foot].join('\n')
  }

  const right = Math.min(56, Math.max(36, Math.floor(width * 0.38)))
  const left = width - right - 3
  const rows = logRows(state.log, left)
  state.back = Math.max(0, Math.min(state.back, rows.length - room))
  const shown = rows.slice(Math.max(0, rows.length - state.back - room), rows.length - state.back)
  let panel = side(state, right)
  if (panel.length > room) panel = panel.filter((row) => row !== '')
  if (panel.length > room) panel.splice(room - 1, panel.length, dim('  … make the window taller'))
  const body = Array.from({ length: room }, (_, i) => {
    const cell = shown[i] ?? ''
    return `${cell}${' '.repeat(Math.max(0, left - visible(cell).length))} ${dim('│')} ${panel[i] ?? ''}`
  })
  return [...head, ...body, ...foot].join('\n')
}

export function draw(state) {
  if (!tty) return
  const width = Math.max(90, process.stdout.columns || 120)
  const height = Math.max(24, process.stdout.rows || 40)
  process.stdout.write(`\x1b[H\x1b[2J${frame(state, width, height)}`)
}
