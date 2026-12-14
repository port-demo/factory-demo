import test from 'node:test'
import assert from 'node:assert/strict'
import { getCurrentUser, getOrderHistory, getProductOrderCounts } from './index.js'

test('the signed-in user has an id, name, email and address', () => {
  const u = getCurrentUser()
  assert.equal(u.id, 'u_1')
  for (const field of ['name', 'email', 'address']) assert.ok(u[field], `missing ${field}`)
})

test('order history is per user, read-only and holds no personal data', () => {
  const history = getOrderHistory('u_1')
  assert.ok(history.length > 0)
  for (const order of history) assert.deepEqual(Object.keys(order).sort(), ['id', 'lines'])
  history[0].lines.push({ productId: 99, qty: 1 })
  assert.ok(!getOrderHistory('u_1')[0].lines.some((l) => l.productId === 99))
  assert.deepEqual(getOrderHistory('nobody'), [])
})

test('product order counts add up quantities across all users', () => {
  const counts = getProductOrderCounts()
  assert.equal(counts[11], 3)
  assert.equal(counts[6], 3)
  assert.equal(counts[1], undefined)
})
