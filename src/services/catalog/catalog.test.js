import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { listProducts, getProduct, listCategories, productImage, productImageAlt, recommendProducts, PLACEHOLDER_IMAGE } from './index.js'

const PUBLIC = join(fileURLToPath(import.meta.url), '..', '..', '..', '..', 'public')
const MAX_IMAGE_BYTES = 150 * 1024

test('lists the 16 products, each with a name, price and category', () => {
  const all = listProducts()
  assert.equal(all.length, 16)
  for (const p of all) {
    assert.ok(p.name && p.category)
    assert.ok(p.price > 0)
  }
})

test('product ids are unique', () => {
  const ids = listProducts().map((p) => p.id)
  assert.equal(new Set(ids).size, ids.length)
})

test('getProduct finds by id and returns undefined for an unknown id', () => {
  assert.equal(getProduct(6).name, 'Ceramic Mug')
  assert.equal(getProduct(999), undefined)
})

test('listCategories has no duplicates', () => {
  const cats = listCategories()
  assert.equal(new Set(cats).size, cats.length)
  assert.ok(cats.includes('Drinkware'))
})

test('every product has an existing, small image file with alt text', () => {
  for (const p of listProducts()) {
    assert.match(p.image, /^images\/products\/[\w-]+\.jpg$/, `${p.name} image path`)
    const file = join(PUBLIC, p.image)
    assert.ok(existsSync(file), `${p.name}: ${p.image} is missing`)
    assert.ok(statSync(file).size < MAX_IMAGE_BYTES, `${p.name}: image is over 150 KB`)
    assert.ok(p.imageAlt && p.imageAlt.trim().length > 0, `${p.name} has no alt text`)
  }
})

test('every product image has credit data and is listed in CREDITS.md', () => {
  const credits = readFileSync(join(PUBLIC, 'images', 'CREDITS.md'), 'utf8')
  for (const p of listProducts()) {
    const { author, authorUrl, sourceUrl, license } = p.credit ?? {}
    assert.ok(author && license, `${p.name} credit needs author and licence`)
    assert.match(authorUrl, /^https:\/\//)
    assert.match(sourceUrl, /^https:\/\//)
    assert.ok(credits.includes(p.image.replace('images/', '')), `${p.image} missing from CREDITS.md`)
  }
})

test('product images are all different files', () => {
  const images = listProducts().map((p) => p.image)
  assert.equal(new Set(images).size, images.length)
})

test('the placeholder image exists', () => {
  assert.ok(existsSync(join(PUBLIC, PLACEHOLDER_IMAGE)))
})

test('productImage falls back to the placeholder when a product has no image', () => {
  assert.equal(productImage(getProduct(6)), getProduct(6).image)
  assert.equal(productImage({ id: 99, name: 'No Photo' }), PLACEHOLDER_IMAGE)
  assert.equal(productImage(undefined), PLACEHOLDER_IMAGE)
})

test('productImageAlt is empty when the product has no image of its own', () => {
  assert.equal(productImageAlt(getProduct(6)), getProduct(6).imageAlt)
  assert.equal(productImageAlt({ id: 99, name: 'No Photo' }), '')
})

const recommended = (ids, limit) => recommendProducts(ids, limit).map((p) => p.name)
const allIds = listProducts().map((p) => p.id)

test('recommends by category pairing for the starting cart (mug and notebooks)', () => {
  assert.deepEqual(recommended([6, 5]), ['Plant Pot', 'Desk Lamp', 'Throw Blanket'])
})

test('a recommended product that is added is no longer suggested', () => {
  assert.ok(!recommended([6, 5, 13]).includes('Plant Pot'))
})

test('equal scores are ordered by price', () => {
  assert.deepEqual(recommended([10]), ['Running Socks', 'Beanie Hat', 'Canvas Backpack'])
})

test('free slots go to the cheapest other products', () => {
  assert.deepEqual(recommended([10, 7, 12]), ['Yoga Mat', 'Canvas Backpack', 'Sticker Pack'])
})

test('a repeated product id counts once', () => {
  assert.deepEqual(recommendProducts([10, 7, 7, 7, 12]), recommendProducts([10, 7, 12]))
})

test('unknown product ids are ignored', () => {
  assert.deepEqual(recommendProducts([6, 999, 5]), recommendProducts([6, 5]))
  assert.deepEqual(recommendProducts([999]), [])
})

test('recommends nothing for an empty cart or when every product is in it', () => {
  assert.deepEqual(recommendProducts([]), [])
  assert.deepEqual(recommendProducts(allIds), [])
})

test('recommends only what is left when fewer products than the limit remain', () => {
  assert.deepEqual(recommended(allIds.filter((id) => id !== 8)), ['Yoga Mat'])
  assert.equal(recommendProducts(allIds.filter((id) => id !== 8 && id !== 9)).length, 2)
})

test('the limit is respected', () => {
  assert.equal(recommendProducts([6], 1).length, 1)
  assert.equal(recommendProducts([6], 5).length, 5)
})
