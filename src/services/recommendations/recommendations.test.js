import test from 'node:test'
import assert from 'node:assert/strict'
import { relatedProducts, MAX_RECOMMENDATIONS } from './index.js'
import { listProducts, getProduct } from '../catalog/index.js'

const ids = (products) => products.map((p) => p.id)

test('an empty cart has no related products', () => {
  assert.deepEqual(relatedProducts([]), [])
})

test('suggestions share a category with a cart item and are never already in the cart', () => {
  const cartIds = [4] // Desk Lamp, Home
  const result = relatedProducts(cartIds)
  assert.ok(result.length > 0)
  for (const p of result) {
    assert.equal(p.category, 'Home')
    assert.ok(!cartIds.includes(p.id))
  }
})

test('products already in the cart are excluded', () => {
  const home = listProducts().filter((p) => p.category === 'Home')
  const cartIds = [home[0].id, home[1].id]
  assert.deepEqual(ids(relatedProducts(cartIds)), [home[2].id])
})

test('at most three suggestions, even with many candidates', () => {
  const cartIds = listProducts().filter((p) => p.category === 'Home').slice(0, 1).map((p) => p.id)
  const many = relatedProducts(cartIds)
  assert.ok(many.length <= MAX_RECOMMENDATIONS)
  assert.equal(MAX_RECOMMENDATIONS, 3)
  const allButOne = listProducts().slice(1).map((p) => p.id)
  assert.ok(relatedProducts(allButOne).length <= 3)
})

test('a category with no other products gives no suggestions', () => {
  const bag = listProducts().find((p) => p.category === 'Bags')
  const sameCategory = listProducts().filter((p) => p.category === bag.category)
  assert.equal(sameCategory.length, 1)
  assert.deepEqual(relatedProducts([bag.id]), [])
})

test('unknown product ids are ignored', () => {
  assert.deepEqual(relatedProducts([9999]), [])
  assert.deepEqual(ids(relatedProducts([9999, 4])), ids(relatedProducts([4])))
})

test('results are real catalog products, in a stable order', () => {
  const a = relatedProducts([6, 5])
  const b = relatedProducts([6, 5])
  assert.deepEqual(ids(a), ids(b))
  for (const p of a) assert.equal(getProduct(p.id), p)
})

test('categories are taken in the order they appear in the cart', () => {
  const stationery = relatedProducts([5]) // Notebook 3-Pack
  const drinkware = relatedProducts([6]) // Ceramic Mug
  const both = relatedProducts([5, 6])
  assert.equal(both[0].category, getProduct(5).category)
  assert.ok(both.length <= 3)
  assert.ok(stationery.length + drinkware.length >= both.length)
})
