import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { listProducts, getProduct, listCategories, productImage, productImageAlt, popularIds, isPopular, PLACEHOLDER_IMAGE } from './index.js'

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

test('popularIds returns the 3 products with the highest sold count, best first', () => {
  const ids = popularIds()
  assert.equal(ids.length, 3)
  const sold = (id) => getProduct(id).sold
  assert.ok(sold(ids[0]) >= sold(ids[1]) && sold(ids[1]) >= sold(ids[2]))
  const others = listProducts().filter((p) => !ids.includes(p.id))
  for (const p of others) assert.ok(p.sold < sold(ids[2]) || (p.sold === sold(ids[2]) && p.id > ids[2]))
})

test('popularIds breaks a tie at 3rd place by lowest id and still returns exactly 3', () => {
  const list = [
    { id: 5, sold: 10 },
    { id: 2, sold: 50 },
    { id: 9, sold: 10 },
    { id: 4, sold: 10 },
    { id: 1, sold: 80 },
  ]
  assert.deepEqual(popularIds(list), [1, 2, 4])
})

test('popularIds returns every product when there are fewer than 3', () => {
  assert.deepEqual(popularIds([{ id: 1, sold: 3 }, { id: 2, sold: 7 }]), [2, 1])
  assert.deepEqual(popularIds([]), [])
})

test('isPopular is true for exactly three catalog products and false for unknown ones', () => {
  assert.equal(listProducts().filter(isPopular).length, 3)
  assert.equal(isPopular({ id: 999 }), false)
  assert.equal(isPopular(undefined), false)
})
