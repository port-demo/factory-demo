import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { appendFileSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { frame, newState, visible } from './screen.mjs'
import { changedFiles, fullDiff, git, prepare, readPlan, slug } from './work.mjs'

const tmp = () => mkdtempSync(join(tmpdir(), 'shadow-'))

test('it works in its own clone, and committed, edited and new files all count as changes', () => {
  const source = tmp()
  const run = (...args) => execFileSync('git', ['-C', source, '-c', 'user.name=t', '-c', 'user.email=t@t.test', ...args])
  run('init', '--quiet', '--initial-branch=main')
  writeFileSync(join(source, 'a.txt'), 'one\n')
  run('add', '.')
  run('commit', '--quiet', '-m', 'first')
  run('config', 'user.name', 'Local Only')
  run('config', 'user.email', 'local@only.test')

  const { repo, base, start } = prepare(source, tmp(), 'shadow/x', [tmp(), source])
  assert.equal(git(repo, 'config', 'user.email').trim(), 'local@only.test')
  assert.equal(base, 'main')
  assert.equal(git(repo, 'branch', '--show-current').trim(), 'shadow/x')
  appendFileSync(join(repo, 'a.txt'), 'two\n')
  git(repo, '-c', 'user.name=t', '-c', 'user.email=t@t.test', 'commit', '--quiet', '-am', 'second')
  appendFileSync(join(repo, 'a.txt'), 'three\n')
  writeFileSync(join(repo, 'b.txt'), 'new\nfile\n')
  assert.deepEqual(changedFiles(repo, start), [{ file: 'a.txt', added: 2, removed: 0 }, { file: 'b.txt', added: 2, removed: 0 }])
  assert.match(fullDiff(repo, start), /\+two[\s\S]*\+three[\s\S]*b\.txt[\s\S]*\+new/)
})

test('plan lines move the plan and stay out of the log', () => {
  let { plan, text } = readPlan('Looking first.\nPLAN: read | change | test', { steps: [], at: 0 })
  assert.deepEqual(plan, { steps: ['read', 'change', 'test'], at: 0 })
  assert.equal(text, 'Looking first.')
  ;({ plan, text } = readPlan('**STEP: 2**', plan))
  assert.equal(plan.at, 1)
  assert.equal(text, '')
})

test('the screen shows the plan, changes and result, and nothing from the agent reaches the terminal raw', () => {
  const state = Object.assign(newState(), {
    task: 'Add a thing', status: 'done', plan: { steps: ['read', 'change'], at: 1 },
    log: [{ kind: 'say', name: '', text: 'hello' }, { kind: 'tool', name: 'Bash', text: 'npm test' }],
    files: [{ file: 'src/a.js', added: 3, removed: 1 }],
    result: { outcome: 'done', summary: 'Added it.\x1b[2J', pr_url: 'https://example.test/pull/1', checks: ['npm test passed'] },
  })
  const screen = frame(state, 120, 40)
  assert.doesNotMatch(screen, /\x1b\[2J/)
  const plain = visible(screen)
  for (const want of [/✓ done/, /● hello/, /· Bash npm test/, /✓ read/, /\+3 {3}-1 {4}src\/a\.js/, /pull\/1/, /npm test passed/]) assert.match(plain, want)
})

test('branch names come from the task', () => {
  assert.equal(slug('Show the item count, in the cart!'), 'show-the-item-count-in-the-cart')
  assert.equal(slug('???'), 'task')
})
