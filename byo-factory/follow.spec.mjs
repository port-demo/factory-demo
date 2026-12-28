import { test } from 'node:test'
import assert from 'node:assert/strict'
import { follow } from './follow.mjs'

const spec = { state: 'awaiting_input', stage: 'spec', stage_run: 'wi-1-1', pending_checkpoints: ['spec_approval'] }
const build = { state: 'running', stage: 'build', stage_run: 'wi-1-2', pending_checkpoints: [] }
const done = { state: 'done', stage: 'release' }

async function run(statuses, keys = []) {
  const worked = []
  const gates = []
  const end = await follow({
    look: async () => {
      const next = statuses.shift()
      if (next instanceof Error) throw next
      return next ?? done
    },
    work: async (role) => worked.push(role),
    wait: async () => keys.shift() ?? 'poll',
    gate: (reason) => reason && gates.push(reason),
  })
  return { worked, gates, end }
}

test('an approval is picked up without a key press', async () => {
  const { worked, gates, end } = await run([spec, spec, build])
  assert.deepEqual(worked, ['build'])
  assert.equal(gates.length, 1)
  assert.equal(end, done)
})

test('looking again never reruns an open try, but pressing r does', async () => {
  assert.deepEqual((await run([build, build, build])).worked, ['build'])
  assert.deepEqual((await run([build, build, build], ['r'])).worked, ['build', 'build'])
})

test('a failed look while waiting is retried, and q stops', async () => {
  assert.deepEqual((await run([spec, new Error('offline'), build])).worked, ['build'])
  assert.equal((await run([spec, spec], ['q'])).end, null)
})
