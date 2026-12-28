#!/usr/bin/env node
// Bring your own factory: Port holds the line and the checkpoints, this runs the workers.
//   node byo-factory/setup.mjs                      create the three service accounts (once)
//   node byo-factory/factory.mjs                    ask for a request, then file and work it
//   node byo-factory/factory.mjs "show X in cart"   file a work item and work it
//   node byo-factory/factory.mjs wi-1234abcd        pick up an existing one
//   node byo-factory/factory.mjs logout             forget your saved sign-in
//   node byo-factory/factory.mjs build-image        build the worker container image (once)
//   node byo-factory/factory.mjs claude-token       save the Claude token the containers use (once)
import { homedir } from 'node:os'
import { join } from 'node:path'
import { emitKeypressEvents } from 'node:readline'
import { createInterface } from 'node:readline/promises'
import { saveCredentials } from './accounts.mjs'
import { myApproval, sendDecision } from './approval.mjs'
import { appendLog, changes, hasBuildCopy, readLog, saveArtifacts } from './artifacts.mjs'
import { restore, signIn, signOut } from './auth.mjs'
import { checkout } from './checkout.mjs'
import { CLAUDE_TOKEN, RUNTIME, buildImage, missing, readToken } from './container.mjs'
import { runClaude, stopAll } from './claude.mjs'
import { STAGES, summarize, usageOf, workItemUrl } from './flow.mjs'
import { follow } from './follow.mjs'
import { decideWorkItem, getWorkItem, listTools, whoAmI } from './port.mjs'
import { ROLES } from './roles.mjs'
import { track } from './runtime.mjs'
import { draw, log, restoreLog, shownStage, view } from './tui.mjs'

const WORK = process.env.BYO_FACTORY_WORKSPACE || join(homedir(), 'Code', 'byo-factory-workspace')
// Who new work is filed for when you are not signed in. Port asks them for the approvals.
const REQUESTER = process.env.BYO_FACTORY_REQUESTER

const WORK_SCHEMA = {
  type: 'object',
  properties: {
    work_item: { type: 'string' },
    outcome: { type: 'string', enum: ['success', 'changes_requested', 'failed'] },
    artifacts_json: { type: 'string', description: 'the artifacts the stage asks for, as a JSON object in a string' },
    reason: { type: 'string', description: 'required unless outcome is success' },
    summary: { type: 'string', description: 'one line on what you did' },
  },
  required: ['work_item', 'outcome', 'artifacts_json', 'summary'],
}

let creating = new Set()

// Writes what is new in the log to the work item's folder. A new request has no id until it is filed.
function persist() {
  const fresh = view.id ? view.log.filter((entry) => !entry.saved) : []
  if (!fresh.length) return
  appendLog(join(WORK, view.id), fresh.map(({ saved, ...entry }) => entry))
  for (const entry of fresh) entry.saved = true
}
view.onLog = persist

function show(event) {
  if (view.role) view.runtime[view.role] = track(view.runtime[view.role], event)
  if (event.type === 'user') {
    for (const block of [event.message.content].flat()) {
      if (block.type !== 'tool_result') continue
      if (block.is_error) {
        const said = [block.content].flat().map((c) => c?.text ?? c).join(' ')
        log(said.trim().split('\n')[0].replace(/<\/?tool_use_error>/g, ''), 'error')
      }
      // The new work item's id, so the screen can follow it while its first stage is still being worked.
      if (!creating.has(block.tool_use_id)) continue
      const id = JSON.stringify(block.content).match(/wi-[A-Za-z0-9]{8}/)?.[0]
      if (id) view.id = id
    }
    return
  }
  if (event.type !== 'assistant') return
  for (const block of event.message.content) {
    if (block.type === 'text') log(block.text, 'say')
    if (block.type === 'tool_use' && block.name !== 'StructuredOutput') {
      const name = block.name.replace(/^mcp__factory-\w+__/, '')
      if (name === 'create_work_item') creating.add(block.id)
      if (name === 'load_skill') view.loaded.add(block.input?.name)
      view.used.add(name)
      const input = block.input?.command ?? block.input?.file_path ?? block.input?.progress ?? block.input?.pattern ?? block.input?.name ?? ''
      log(input, name === block.name ? 'tool' : 'port', name)
    }
  }
}

async function refresh() {
  if (!view.id) return null
  view.data = summarize(await getWorkItem(ROLES.spec, view.id))
  view.skills[view.data.stage] = view.data.skills.length ? view.data.skills : view.skills[view.data.stage] ?? []
  view.artifacts = saveArtifacts(join(WORK, view.id), view.data)
  // Build's copy changes as it works. What is on GitHub only changes when the item moves, and is slower to read.
  const at = `${view.id} ${view.data.stage} ${view.data.state}`
  if (view.mode === 'diff' || hasBuildCopy(join(WORK, view.id)) || view.diffFor !== at) {
    view.diffFor = at
    readChanges()
  }
  draw()
  return view.data
}

function readChanges() {
  if (!view.id) return
  try {
    view.diff = changes(join(WORK, view.id), view.id)
  } catch (error) {
    const why = `could not read them: ${error.message.split('\n')[0]}`
    view.diff = { source: why, error: why, diff: '' }
  }
}

let signingIn = false

async function login() {
  if (signingIn) return
  signingIn = true
  try {
    view.notice = 'Sign in to Port in your browser…'
    draw()
    const email = await signIn({ show: (url) => log(`Sign in: ${url}`) })
    view.person = email ?? (await whoAmI())
    view.notice = view.person ? null : 'Signed in, but Port did not say who you are'
  } catch (error) {
    view.notice = error.message
  }
  signingIn = false
  draw()
}

// s signs you in; y approves and n declines what is waiting for you.
let wake = null
let deciding = false

async function submit() {
  const { seen, decision, notes } = view.ask
  view.ask = null
  view.notice = 'Sending…'
  draw()
  deciding = true
  try {
    view.notice = await sendDecision({ id: view.id, seen, decision, notes: notes || undefined, look: refresh, decide: decideWorkItem })
    log(view.notice)
    if (!view.notice.startsWith('Not sent')) view.mode = 'work'
    await refresh()
  } catch (error) {
    view.notice = `Not sent: ${error.message.split('\n')[0]}`
  }
  deciding = false
  draw()
  wake?.()
}

function onDecisionKey(char, key) {
  if (key?.ctrl || deciding) return
  if (view.ask) {
    if (key?.name === 'escape') view.ask = null
    else if (view.ask.decision === 'approve') {
      if (char !== 'y') return
      return submit()
    } else if (key?.name === 'return') {
      if (!view.ask.notes.trim()) return
      return submit()
    } else if (key?.name === 'backspace') view.ask.notes = view.ask.notes.slice(0, -1)
    else if (char && char >= ' ') view.ask.notes += char
    return draw()
  }
  if (char === 's' && !view.person) return login()
  const seen = myApproval(view.data, view.person)
  if (!seen || !['y', 'n'].includes(char)) return
  // The text is shown first, so nothing is approved unread.
  Object.assign(view, { ask: { seen, decision: char === 'y' ? 'approve' : 'reject', notes: '' }, mode: 'approval', scroll: 0, notice: null })
  draw()
}

// a reads the artifacts, d the code changes, i the runtime, esc goes back to the work.
function onViewKey(char, key) {
  if (view.ask || key?.ctrl) return
  const scroll = { up: -1, down: 1, k: -1, j: 1, pageup: -20, pagedown: 20, space: 20 }[key?.name]
  if (char === 'a') Object.assign(view, { mode: 'artifacts', scroll: 0 })
  else if (view.mode === 'work' && scroll) view.back -= scroll
  else if (char === 'i') Object.assign(view, { mode: 'runtime', scroll: 0 })
  else if (char === 'v' && view.data?.pending) Object.assign(view, { mode: 'approval', scroll: 0 })
  else if (char === 'd') {
    Object.assign(view, { mode: 'diff', scroll: 0, diff: null })
    draw()
    readChanges()
  } else if (view.mode === 'work') return
  else if (key?.name === 'escape' || char === 'w') view.mode = 'work'
  else if (scroll) view.scroll += scroll
  else if (['left', 'right', 'tab'].includes(key?.name) && view.mode === 'runtime') {
    const workers = Object.keys(ROLES)
    const step = key.name === 'left' ? -1 : 1
    view.selected = workers[(workers.indexOf(shownStage()) + step + workers.length) % workers.length]
    view.scroll = 0
  } else if (['left', 'right', 'tab'].includes(key?.name) && view.mode === 'artifacts') {
    const step = key.name === 'left' ? -1 : 1
    const count = view.artifacts.length || 1
    Object.assign(view, { index: (view.index + step + count) % count, scroll: 0 })
  } else return
  draw()
}

// The worker does the stage, then reports in a second turn, so the report can carry what the work cost.
async function work(roleName, cwd, task) {
  const role = ROLES[roleName]
  view.role = roleName
  view.used = new Set()
  view.runtime[roleName] = undefined
  view.loaded = new Set()
  log(`${roleName.toUpperCase()} · ${role.label} · ${role.model}`, 'stage')
  view.tools[roleName] ??= await listTools(role)
  const id = task.match(/wi-[A-Za-z0-9]{8}/)?.[0]
  if (id && roleName !== 'spec') log(`Checked out ${checkout(cwd, id, roleName)} into ./code (plain files)`)
  draw()
  // Keeps progress, outputs and checks current while the worker runs.
  const poll = setInterval(() => refresh().catch(() => {}), 6000)
  // Keeps the run time ticking.
  const clock = setInterval(draw, 1000)
  const done = await runClaude({
    cwd, role, schema: WORK_SCHEMA, onEvent: show,
    prompt: `${task}\nDo the whole stage and report progress as you go, but do not report an outcome yet. Return what you will report.`,
  }).finally(() => {
    clearInterval(poll)
    clearInterval(clock)
  })
  const out = done.structured_output
  if (!out) throw new Error(`${role.label} returned nothing: ${done.result}`)
  const usage = usageOf(done)
  log(`${role.label}: ${out.summary}`, out.outcome === 'success' ? 'done' : 'failed')
  // Nothing was filed, so there is nothing to report on.
  if (!/^wi-[A-Za-z0-9]+$/.test(out.work_item)) throw new Error(out.reason || out.summary)
  await runClaude({
    cwd, role, resume: done.session_id, onEvent: show,
    prompt: [
      `Now report on ${out.work_item} with report_work_item.`,
      `outcome: ${out.outcome}. artifacts: ${out.artifacts_json}.`,
      out.reason ? `reason: ${out.reason}.` : '',
      out.outcome === 'changes_requested' ? 'to: build.' : '',
      `usage: ${JSON.stringify(usage)}.`,
      'If a check rejects the report, fix what it names and report again.',
    ].join(' '),
  })
  view.role = null
  return out.work_item
}

// How often Port is looked at while waiting on a person or a check.
const POLL_MS = Number(process.env.BYO_FACTORY_POLL_MS) || 10_000

// Resolves to the key pressed, or to 'poll' when it is time to look again.
function waitForKey(ms) {
  if (!process.stdin.isTTY) return Promise.resolve('q')
  return new Promise((resolve) => {
    const finish = (value) => {
      clearTimeout(timer)
      process.stdin.off('keypress', onKey)
      resolve(value)
    }
    // While a reason is being typed, r and q are letters.
    const onKey = (_, key) => !view.ask && ['r', 'q'].includes(key?.name) && finish(key.name)
    const timer = ms ? setTimeout(() => finish('poll'), ms) : undefined
    process.stdin.on('keypress', onKey)
    if (ms) wake = () => finish('poll')
  })
}

async function followItem(id) {
  view.id = id
  persist()
  restoreLog(readLog(join(WORK, id)))
  const end = await follow({
    look: async () => {
      const status = await refresh()
      view.tools[status.stage] ??= ROLES[status.stage] ? await listTools(ROLES[status.stage]) : []
      return status
    },
    work: (role, status) => work(role, join(WORK, id, role), `Work on ${id}. It is at the ${status.stage} stage.`),
    wait: () => waitForKey(POLL_MS),
    gate: (reason) => {
      view.gate = reason
      if (!reason) view.notice = view.ask = null
      if (reason) log(`${reason}. ${workItemUrl(id)}`)
      draw()
    },
  })
  if (!end) return
  log(`${id} is ${end.state}. ${workItemUrl(id)}`)
  if (!process.stdin.isTTY) return
  // Stay open so what it produced can still be read.
  view.gate = `${id} is ${end.state}`
  draw()
  while ((await waitForKey()) !== 'q');
}

async function yes(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  rl.on('SIGINT', () => process.exit(130))
  const answer = await rl.question(question)
  rl.close()
  return !/^n/i.test(answer.trim())
}

async function ask() {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  rl.on('SIGINT', () => process.exit(130))
  const answer = await rl.question('What should the factory build? (or a work item, wi-XXXXXXXX)\n> ')
  rl.close()
  return answer.trim()
}

// Reads a line without showing it.
function hidden(question) {
  if (!process.stdin.isTTY) return Promise.resolve('')
  process.stdout.write(question)
  emitKeypressEvents(process.stdin)
  process.stdin.setRawMode(true)
  process.stdin.resume()
  return new Promise((resolve) => {
    let value = ''
    let ending
    const finish = () => {
      process.stdin.off('keypress', onKey)
      process.stdin.setRawMode(false)
      process.stdin.pause()
      process.stdout.write('\n')
      resolve(value)
    }
    const onKey = (char, key) => {
      if (key?.ctrl && key.name === 'c') process.exit(130)
      clearTimeout(ending)
      // A line break inside a paste is followed by more of it; Enter on its own is not.
      if (key?.name === 'return' || key?.name === 'enter') return (ending = setTimeout(finish, 200))
      if (key?.name === 'backspace') value = value.slice(0, -1)
      // A paste may arrive as several characters at once.
      else if (char && !key?.ctrl) value += char
    }
    process.stdin.on('keypress', onKey)
  })
}

async function main() {
  let input = process.argv.slice(2).join(' ').trim()
  if (input === 'logout') {
    signOut()
    return console.log('Signed out. The saved sign-in is removed from the Keychain.')
  }
  if (input === 'build-image') process.exit(buildImage())
  if (input === 'claude-token') {
    const { token, error } = readToken(await hidden('Paste the token from "claude setup-token" (it is not shown), then press Enter: '))
    if (error) return console.log(`Nothing saved: ${error}.`)
    saveCredentials(CLAUDE_TOKEN, { token })
    return console.log('Saved to the Keychain. Workers will use it.')
  }
  const todo = RUNTIME === 'container' ? missing(WORK) : []
  if (todo.length) {
    console.error(`Workers run in containers, and that is not ready yet:\n${todo.map((step) => `  - ${step}`).join('\n')}`)
    process.exit(1)
  }
  view.person = await restore()
  if (view.person) console.log(`Signed in as ${view.person} (saved; "factory.mjs logout" removes it)\n`)
  else if (process.stdin.isTTY && (await yes('Sign in to Port as yourself, to file and approve from here? Opens your browser. [Y/n] '))) {
    try {
      const email = await signIn({ show: (url) => console.log(`If the browser does not open: ${url}`) })
      view.person = email ?? (await whoAmI())
      console.log(view.person ? `Signed in as ${view.person}\n` : 'Signed in, but Port did not say who you are\n')
    } catch (error) {
      console.log(`${error.message}. Carrying on without it; press s later to try again.\n`)
    }
  }
  if (!input && process.stdin.isTTY) input = await ask()
  if (!input) return console.log('Usage: node byo-factory/factory.mjs ["<request>" | wi-XXXXXXXX]')
  if (process.stdin.isTTY) {
    emitKeypressEvents(process.stdin)
    process.stdin.setRawMode(true)
    process.stdin.resume()
    process.stdin.on('keypress', (_, key) => {
      if (key?.ctrl && key.name === 'c') quit(130)
    })
  }
  process.stdout.on('resize', draw)
  process.stdin.on('keypress', onViewKey)
  process.stdin.on('keypress', onDecisionKey)
  // 1-4 looks at a stage, 0 goes back to following the work.
  process.stdin.on('keypress', (char) => {
    if (view.ask || !/^[0-4]$/.test(char ?? '')) return
    view.selected = STAGES[Number(char) - 1] ?? null
    view.back = 0
    draw()
  })
  let id = /^wi-[A-Za-z0-9]+$/.test(input) ? input : null
  // A new request is filed and specced by the same worker.
  if (!id) {
    if (!view.person && !REQUESTER) throw new Error('Sign in to file new work, or set BYO_FACTORY_REQUESTER to the email it is for')
    id = await work('spec', join(WORK, 'intake'), `File a work item for this request from ${view.person ?? REQUESTER}, then do its Spec stage: ${input}`)
  }
  await followItem(id)
  quit(0)
}

function quit(code) {
  stopAll()
  if (process.stdin.isTTY) process.stdin.setRawMode(false)
  process.exit(code)
}

main().catch((error) => {
  log(`Error: ${error.message}`, 'error')
  quit(1)
})
