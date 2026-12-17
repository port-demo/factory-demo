import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { listProducts, getProduct, listCategories, searchProducts, parseFilters, filtersToSearch, applyFilters, EMPTY_FILTERS, productImage, productImageAlt, PLACEHOLDER_IMAGE } from './index.js'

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

const names = (list) => list.map((p) => p.name)

test('searchProducts with no filters returns every product', () => {
  assert.equal(searchProducts().length, 16)
  assert.equal(searchProducts({}).length, 16)
})

test('searchProducts matches name and category, case-insensitively', () => {
  assert.deepEqual(names(searchProducts({ query: 'MUG' })), ['Ceramic Mug'])
  assert.deepEqual(names(searchProducts({ query: 'drinkware' })), ['Steel Water Bottle', 'Ceramic Mug'])
  assert.equal(searchProducts({ query: '  mug  ' }).length, 1)
})

test('searchProducts filters by category', () => {
  const home = searchProducts({ category: 'Home' })
  assert.equal(home.length, 3)
  assert.ok(home.every((p) => p.category === 'Home'))
})

test('searchProducts price range is inclusive and each bound is optional', () => {
  const mid = searchProducts({ minPrice: 11, maxPrice: 14 })
  assert.deepEqual(names(mid), ['Notebook 3-Pack', 'Ceramic Mug', 'Phone Stand'])
  assert.ok(searchProducts({ minPrice: 79.99 }).every((p) => p.price >= 79.99))
  assert.ok(searchProducts({ maxPrice: 9.99 }).every((p) => p.price <= 9.99))
})

test('searchProducts combines query, category and price', () => {
  assert.deepEqual(names(searchProducts({ query: 'a', category: 'Drinkware', minPrice: 20, maxPrice: 30 })), ['Steel Water Bottle'])
  assert.deepEqual(searchProducts({ query: 'mug', category: 'Home' }), [])
})

test('searchProducts returns nothing when min is above max', () => {
  assert.deepEqual(searchProducts({ minPrice: 20, maxPrice: 10 }), [])
})

test('parseFilters reads the query string and ignores invalid values', () => {
  assert.deepEqual(parseFilters('?q=mug&category=Drinkware&min=10&max=20'), {
    query: 'mug', category: 'Drinkware', minPrice: '10', maxPrice: '20',
  })
  assert.deepEqual(parseFilters('?category=Nope&min=abc&max=-5'), EMPTY_FILTERS)
  assert.deepEqual(parseFilters(''), EMPTY_FILTERS)
})

test('filtersToSearch only includes set, valid filters and round-trips', () => {
  assert.equal(filtersToSearch(EMPTY_FILTERS), '')
  assert.equal(filtersToSearch({ ...EMPTY_FILTERS, minPrice: 'abc', query: '   ' }), '')
  const filters = { query: 'mug', category: 'Drinkware', minPrice: '10', maxPrice: '20' }
  assert.equal(filtersToSearch(filters), '?q=mug&category=Drinkware&min=10&max=20')
  assert.deepEqual(parseFilters(filtersToSearch(filters)), filters)
})

test('applyFilters turns filter state (strings) into a search', () => {
  assert.deepEqual(names(applyFilters({ query: 'mug', category: '', minPrice: '10', maxPrice: '20' })), ['Ceramic Mug'])
  assert.equal(applyFilters(EMPTY_FILTERS).length, 16)
  assert.deepEqual(applyFilters({ ...EMPTY_FILTERS, minPrice: '20', maxPrice: '10' }), [])
})
