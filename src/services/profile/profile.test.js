import test from 'node:test'
import assert from 'node:assert/strict'
import { getCurrentUser, getOrderHistory } from './index.js'

test('the signed-in user has an id, name, email and address', () => {
  const u = getCurrentUser()
  assert.equal(u.id, 'u_1')
  for (const field of ['name', 'email', 'address']) assert.ok(u[field], `missing ${field}`)
})

test('order history holds product ids and quantities only', () => {
  const orders = getOrderHistory()
  assert.ok(orders.length > 0)
  for (const order of orders) {
    assert.deepEqual(Object.keys(order).sort(), ['id', 'lines'])
    for (const line of order.lines) assert.deepEqual(Object.keys(line).sort(), ['productId', 'qty'])
  }
})

test('order history is a copy: changing it does not change the next read', () => {
  getOrderHistory()[0].lines.length = 0
  assert.ok(getOrderHistory()[0].lines.length > 0)
})
