import test from 'node:test'
import assert from 'node:assert/strict'
import { parseRoute, productPath, routeKey } from './routes.js'

test('a product hash opens that product', () => {
  assert.deepEqual(parseRoute('#product/3'), { name: 'product', id: 3 })
  assert.deepEqual(parseRoute(productPath(12)), { name: 'product', id: 12 })
})

test('a product hash with a bad id is a product route with no id', () => {
  assert.deepEqual(parseRoute('#product/abc'), { name: 'product', id: null })
  assert.deepEqual(parseRoute('#product/'), { name: 'product', id: null })
  assert.deepEqual(parseRoute('#product/3/extra'), { name: 'product', id: null })
})

test('everything else is the product list', () => {
  for (const hash of ['', '#', '#cart', '#products', undefined]) assert.deepEqual(parseRoute(hash), { name: 'home' })
})

test('routeKey ignores in-page anchors', () => {
  assert.equal(routeKey(parseRoute('#cart')), routeKey(parseRoute('')))
  assert.notEqual(routeKey(parseRoute('#product/1')), routeKey(parseRoute('#product/2')))
})
