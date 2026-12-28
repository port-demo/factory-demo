import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { appendFileSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { appendLog, changes, readLog, saveArtifacts } from './artifacts.mjs'
import { checkout } from './checkout.mjs'
import { elapsed, track } from './runtime.mjs'
import { diffStats, frame, log, restoreLog, view } from './tui.mjs'

const tmp = (name) => mkdtempSync(join(tmpdir(), name))

function fixtureRepo() {
  const repo = tmp('byo-repo-')
  const git = (...args) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t.test', ...args])
  git('init', '--quiet', '--initial-branch=main')
  writeFileSync(join(repo, 'a.txt'), 'one\n')
  git('add', '.')
  git('commit', '--quiet', '-m', 'first')
  return repo
}

test('a worker copy has no git, and its edits and new files show as changes', () => {
  const repo = fixtureRepo()
  const work = tmp('byo-work-')
  const cwd = join(work, 'build')
  assert.equal(checkout(cwd, 'wi-1', 'build', repo), 'main')
  assert.equal(existsSync(join(cwd, 'code', '.git')), false)
  appendFileSync(join(cwd, 'code', 'a.txt'), 'two\n')
  writeFileSync(join(cwd, 'code', 'b.txt'), 'new\n')
  const { diff, file } = changes(work, 'wi-1', repo)
  assert.match(diff, /\+two/)
  assert.match(diff, /b\.txt/)
  assert.equal(readFileSync(file, 'utf8'), diff)
})

test('with no copy and nothing published, there are no changes', () => {
  assert.equal(changes(tmp('byo-work-'), 'wi-2', fixtureRepo()).diff, '')
})

test('artifacts are saved locally and can be read on the screen, without terminal escapes', () => {
  const work = tmp('byo-work-')
  const list = saveArtifacts(work, { stages: { spec: { outputs: [{ key: 'spec', value: '# Goal\n\x1b[2Jdo it', state: 'accepted' }] } } })
  assert.equal(readFileSync(list[0].file, 'utf8'), '# Goal\n\x1b[2Jdo it\n')
  Object.assign(view, { mode: 'artifacts', artifacts: list, index: 0, scroll: 0 })
  const screen = frame(100, 30)
  assert.match(screen, /# Goal/)
  assert.doesNotMatch(screen, /\x1b\[2J/)
  view.mode = 'work'
})

test('the runtime page follows the stream and says it is not sandboxed', () => {
  let run = track(undefined, { type: 'runner', pid: 42, cwd: '/tmp/x' }, 1000)
  run = track(run, { type: 'system', subtype: 'init', claude_code_version: '9.9.9', mcp_servers: [{ name: 'factory-build', status: 'connected' }] }, 2000)
  run = track(run, { type: 'result', num_turns: 3, total_cost_usd: 0.5 }, 66000)
  assert.equal(elapsed(run), '1m 5s')
  Object.assign(view, { mode: 'runtime', selected: 'build', runtime: { build: run }, scroll: 0 })
  const screen = frame(120, 40)
  assert.match(screen, /its own container|No container/)
  assert.match(screen, /9\.9\.9/)
  assert.match(screen, /factory-build: connected/)
  Object.assign(view, { mode: 'work', selected: null })
})

test('a change already merged into its release branch is still shown', () => {
  const repo = fixtureRepo()
  const git = (...args) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t.test', ...args])
  git('checkout', '--quiet', '-b', 'factory/wi-3')
  appendFileSync(join(repo, 'a.txt'), 'merged line\n')
  git('commit', '--quiet', '-am', 'change')
  git('branch', 'release/wi-3')
  assert.match(changes(tmp('byo-work-'), 'wi-3', repo).diff, /\+merged line/)
})

test('the side column counts the changed lines per file', () => {
  const diff = 'diff --git a/a.js b/a.js\n--- a/a.js\n+++ b/a.js\n@@ -1 +1,2 @@\n-one\n+two\n+++three\ndiff --git a/b.js b/b.js\nnew file mode 100644\n'
  assert.deepEqual(diffStats(diff), [{ file: 'a.js', added: 2, removed: 1 }, { file: 'b.js', added: 0, removed: 0 }])
  Object.assign(view, { id: 'wi-5', diff: { diff } })
  assert.match(frame(120, 50).replace(/\x1b\[\d+m/g, ''), /CHANGES {2}2 files {2}\+2 -1[\s\S]*\+2 {3}-1 {4}a\.js/)
  Object.assign(view, { id: null, diff: null })
})

test('messages, calls and errors look different, with paths from inside the worker folder', () => {
  view.log = []
  view.role = 'build'
  log('BUILD · Builder', 'stage')
  log('Reading the cart', 'say')
  log('/x/byo-factory-workspace/wi-1/build/code/src/a.js', 'tool', 'Read')
  log('wi-1', 'port', 'get_work_item')
  log('no such file', 'error')
  const screen = frame(130, 40).replace(/\x1b\[\d+m/g, '')
  for (const want of [/ 2 BUILD {2}Builder · Sonnet/, /● Reading the cart/, /· Read code\/src\/a\.js/, /◆ get_work_item wi-1/, /✗ no such file/]) assert.match(screen, want)
  Object.assign(view, { log: [], role: null })
})

test('the log is divided by stage, and the current bar stays when it scrolls', () => {
  const stages = { spec: { status: 'done', cost: 0.32, checks: [], outputs: [] }, build: { status: 'active', cost: 0, checks: [], outputs: [] } }
  Object.assign(view, { log: [], role: null, data: { stage: 'build', stages, skills: [] } })
  log('Waiting on a check')
  let screen = frame(130, 40).replace(/\x1b\[\d+m/g, '')
  assert.match(screen, /1 SPEC [\s\S]*✓ done {2}\$0\.32[\s\S]*no log saved[\s\S]*2 BUILD [\s\S]*● open[\s\S]*› Waiting on a check/)
  for (let i = 0; i < 60; i++) log(`call ${i}`, 'tool', 'Read')
  screen = frame(130, 30).replace(/\x1b\[\d+m/g, '')
  assert.match(screen.split('\n')[4], /^ 2 BUILD /)
  Object.assign(view, { log: [], data: null })
})

test('a finished stage can be read later: saved, reloaded, shown on its own and scrolled', () => {
  const work = tmp('byo-work-')
  appendLog(work, [{ kind: 'say', stage: 'spec', text: 'spec talk' }])
  appendLog(work, Array.from({ length: 60 }, (_, i) => ({ kind: 'tool', stage: 'build', name: 'Read', text: `file${i}` })))
  appendLog(work, [{ kind: 'bogus', stage: 'build', text: 'x' }, { kind: 'say', stage: 'review', text: 'review \x1b[2Jtalk' }])
  restoreLog(readLog(work))
  assert.equal(view.log.length, 62)
  const screen = () => frame(130, 30).replace(/\x1b\[\d+m/g, '')
  Object.assign(view, { selected: 'build', back: 0, mode: 'work' })
  assert.match(screen(), /BUILD only[\s\S]*file59/)
  assert.doesNotMatch(screen(), /spec talk|review .*talk/)
  view.back = 1000
  assert.match(screen(), /file0 /)
  Object.assign(view, { selected: 'spec', back: 0 })
  assert.match(screen(), /spec talk/)
  Object.assign(view, { selected: null, log: [] })
})

test('a worker container gets its folder and two named secrets, and nothing else of this machine', async () => {
  const { dockerArgs } = await import('./container.mjs')
  const root = tmp('byo-ctr-')
  const args = dockerArgs({ cwd: join(root, 'wi-1', 'build'), name: 'n', claudeArgs: ['-p'], uid: 501, gid: 20 })
  const after = (flag) => args.flatMap((a, i) => (a === flag ? [args[i + 1]] : []))
  assert.deepEqual(after('-v'), [`${join(root, 'wi-1', 'build')}:/work`, `${join(root, 'wi-1', '.state', 'build')}:/state`])
  assert.deepEqual(after('-e'), ['FACTORY_TOKEN', 'CLAUDE_CODE_OAUTH_TOKEN', 'HOME=/tmp', 'CLAUDE_CONFIG_DIR=/state'])
  assert.equal(existsSync(join(root, 'wi-1', '.state', 'build')), true)
  assert.deepEqual(args.slice(-2), ['claude', '-p'])
})

test('a pasted token survives its line breaks, and a wrong paste says why', async () => {
  const { readToken } = await import('./container.mjs')
  const token = `sk-ant-oat01-${'a'.repeat(60)}`
  assert.deepEqual(readToken(` ${token.slice(0, 30)}\n  ${token.slice(30)} `), { token })
  assert.match(readToken('').error, /nothing was pasted/)
  assert.match(readToken('claude setup-token').error, /sk-ant-/)
})
