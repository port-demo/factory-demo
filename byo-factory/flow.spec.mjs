import { test } from 'node:test'
import assert from 'node:assert/strict'
import { nextAction, summarize, usageOf } from './flow.mjs'

const running = (stage, pending = []) => ({ state: 'running', stage, pending_checkpoints: pending })

test('an open try goes to the worker for its stage', () => {
  for (const stage of ['spec', 'build', 'review']) assert.deepEqual(nextAction(running(stage)), { kind: 'work', role: stage })
})

test('a reported try waits on its checkpoints instead of running again', () => {
  assert.equal(nextAction(running('build', ['ci_green'])).kind, 'wait')
  assert.equal(nextAction({ state: 'awaiting_input', stage: 'spec', pending_checkpoints: ['spec_approval'] }).kind, 'wait')
})

test('no agent ever runs release, and finished items stop', () => {
  assert.equal(nextAction(running('release')).kind, 'wait')
  assert.equal(nextAction({ state: 'done', stage: 'release' }).kind, 'finished')
})

test('usage adds cached tokens to input', () => {
  const usage = usageOf({ total_cost_usd: 0.123456, modelUsage: { m: { inputTokens: 1, cacheReadInputTokens: 2, cacheCreationInputTokens: 3, outputTokens: 4 } } })
  assert.deepEqual(usage, { cost_usd: 0.1235, input_tokens: 6, output_tokens: 4 })
})

test('the screen summary follows Port: stage status, pending checks, outputs and skills', () => {
  const run = (identifier, stage, checkpoints = [], costUsd = 0) => ({ identifier, stage, checkpoints, costUsd })
  const summary = summarize({
    workItem: { identifier: 'wi-1', state: 'awaiting_input', stage: 'build', latestStageRun: 'wi-1-2' },
    stage: { identifier: 'build', checkpoints: [{ identifier: 'ci_green' }], prompt: '## Skills\nuse:\n- `shop-conventions`: x\n\n## Artifacts\n- `no`' },
    stageRuns: [run('wi-1-1', 'spec', [], 0.5), run('wi-1-2', 'build', [{ identifier: 'ci_green', result: 'pending' }])],
    artifacts: [{ key: 'spec', value: 'S', stageRun: 'wi-1-1', state: 'accepted' }],
  })
  assert.deepEqual(Object.values(summary.stages).map((s) => s.status), ['done', 'active', 'todo', 'todo'])
  assert.deepEqual(summary.pending_checkpoints, ['ci_green'])
  assert.deepEqual(summary.skills, ['shop-conventions'])
  assert.equal(summary.stages.spec.outputs[0].key, 'spec')
  assert.equal(summary.stages.spec.cost, 0.5)
})
