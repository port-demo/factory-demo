#!/usr/bin/env node
// An agent that takes a task and gets it done: its own clone, a plan, the change, checks, a pull request.
//   node shadow-factory/agent.mjs                        ask for the task
//   node shadow-factory/agent.mjs "show X in the cart"   start on it
import { appendFileSync, mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { emitKeypressEvents } from 'node:readline'
import { createInterface } from 'node:readline/promises'
import { clean, draw, newState } from './screen.mjs'
import { changedFiles, fullDiff, instructions, prepare, readPlan, runClaude, slug } from './work.mjs'

const SOURCE = process.env.SHADOW_REPO || 'https://github.com/port-demo/factory-demo.git'
const WORK = process.env.SHADOW_WORKSPACE || join(homedir(), 'Code', 'shadow-factory-workspace')
const MODEL = process.env.SHADOW_MODEL || 'sonnet'
const interactive = process.stdin.isTTY && process.stdout.isTTY

const state = newState()
let dir
let clone
let session
let running

function log(text, kind = 'note', name = '') {
  const entry = { kind, name: clean(name), text: clean(String(text).replace(/\s+/g, ' ')).trim() }
  if (!entry.text && !entry.name) return
  state.log.push(entry)
  state.log = state.log.slice(-2000)
  appendFileSync(join(dir, 'log.jsonl'), `${JSON.stringify(entry)}\n`)
  if (!process.stdout.isTTY) console.log([entry.name, entry.text].filter(Boolean).join(' '))
  draw(state)
}

function look() {
  if (!clone) return
  try {
    state.files = changedFiles(clone.repo, clone.start)
    if (state.mode === 'diff') state.diff = fullDiff(clone.repo, clone.start)
  } catch (error) {
    state.notice = `Could not read the changes: ${error.message.split('\n')[0]}`
  }
}

// Paths from inside the clone, which is all that matters about them.
const short = (text) => text.replaceAll(`${clone.repo}/`, '').replaceAll(`/private${clone.repo}/`, '')

function show(event) {
  if (event.type === 'user') {
    for (const block of [event.message.content].flat()) {
      if (block.type !== 'tool_result' || !block.is_error) continue
      const said = [block.content].flat().map((c) => c?.text ?? c).join(' ')
      log(said.trim().split('\n')[0].replace(/<\/?tool_use_error>/g, ''), 'error')
    }
  }
  if (event.type !== 'assistant') return
  for (const block of event.message.content) {
    if (block.type === 'text') {
      const { plan, text } = readPlan(block.text, state.plan)
      state.plan = plan
      log(text, 'say')
    }
    if (block.type === 'tool_use' && block.name !== 'StructuredOutput') {
      log(short(String(block.input?.command ?? block.input?.file_path ?? block.input?.pattern ?? '')), 'tool', block.name)
    }
  }
  draw(state)
}

// One turn: the task itself, or a follow up in the same session.
async function turn(prompt) {
  Object.assign(state, { status: 'working', result: null, notice: null, back: 0 })
  log(prompt, 'task')
  running = runClaude({
    cwd: clone.repo, model: MODEL, prompt, resume: session, onEvent: show,
    system: instructions({ base: clone.base, branch: state.branch }),
  })
  const began = Date.now() - state.seconds * 1000
  const tick = setInterval(() => {
    state.seconds = Math.round((Date.now() - began) / 1000)
    if (state.seconds % 3 === 0) look()
    draw(state)
  }, 1000)
  try {
    const done = await running.done
    session = done.session_id
    state.cost += done.total_cost_usd ?? 0
    state.turns += done.num_turns ?? 0
    state.result = done.structured_output ?? { outcome: 'blocked', summary: String(done.result), checks: [] }
    state.status = state.result.outcome === 'done' ? 'done' : 'blocked'
    log([state.result.summary, state.result.pr_url].filter(Boolean).join(' '))
  } catch (error) {
    state.status = 'failed'
    log(error.message.split('\n')[0], 'error')
  }
  clearInterval(tick)
  running = null
  look()
  draw(state)
}

let quitting = 0

function quit(code) {
  running?.stop()
  if (interactive) {
    process.stdin.setRawMode(false)
    process.stdout.write('\n')
    if (state.result?.pr_url) console.log(`Pull request: ${clean(state.result.pr_url)}`)
    if (dir) console.log(`Clone and log: ${dir}`)
  }
  process.exit(code)
}

function onKey(char, key) {
  if (key?.ctrl && key.name === 'c') quit(130)
  if (state.typing !== null) {
    if (key?.name === 'escape') state.typing = null
    else if (key?.name === 'return') {
      const ask = state.typing.trim()
      state.typing = null
      if (ask) turn(ask)
    } else if (key?.name === 'backspace') state.typing = state.typing.slice(0, -1)
    else if (char && char >= ' ' && !key?.ctrl) state.typing += char
    return draw(state)
  }
  const scroll = { up: -1, down: 1, k: -1, j: 1, pageup: -20, pagedown: 20, space: 20 }[key?.name]
  // The diff is read from the top down; the log from the newest line up.
  if (scroll) state.back += state.mode === 'diff' ? scroll : -scroll
  else if (char === 'd' && state.mode === 'work') {
    Object.assign(state, { mode: 'diff', back: 0 })
    look()
  } else if (key?.name === 'escape' || (char === 'd' && state.mode === 'diff')) Object.assign(state, { mode: 'work', back: 0 })
  else if (char === 'f' && !running && session) state.typing = ''
  else if (char === 'q') {
    if (!running || Date.now() - quitting < 3000) quit(0)
    quitting = Date.now()
    state.notice = 'Press q again to stop the agent'
  } else return
  draw(state)
}

async function ask() {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  rl.on('SIGINT', () => process.exit(130))
  const answer = await rl.question('What should the agent do?\n> ')
  rl.close()
  return answer.trim()
}

async function main() {
  let task = process.argv.slice(2).join(' ').trim()
  if (!task && interactive) task = await ask()
  if (!task) return console.log('Usage: node shadow-factory/agent.mjs "<task>"')
  // The time keeps two runs of the same task apart.
  const stamp = new Date().toISOString().replace(/\D/g, '').slice(4, 14)
  Object.assign(state, { task: clean(task), model: MODEL, branch: `shadow/${slug(task)}-${stamp}` })
  dir = join(WORK, `${stamp}-${slug(task)}`)
  mkdirSync(dir, { recursive: true })
  if (interactive) {
    emitKeypressEvents(process.stdin)
    process.stdin.setRawMode(true)
    process.stdin.resume()
    process.stdin.on('keypress', onKey)
    process.stdout.on('resize', () => draw(state))
  }
  log(`Cloning ${SOURCE}`)
  clone = prepare(SOURCE, dir, state.branch)
  state.repo = clone.repo
  log(`Working on ${state.branch}, cut from ${clone.base}`)
  await turn(task)
  if (!interactive) process.exit(state.status === 'done' ? 0 : 1)
}

main().catch((error) => {
  if (dir) log(error.message.split('\n')[0], 'error')
  else console.error(error.message)
  quit(1)
})
