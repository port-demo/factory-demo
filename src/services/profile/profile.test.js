import test from 'node:test'
import assert from 'node:assert/strict'
import { getCurrentUser, getPreferredCategories, setPreferredCategories } from './index.js'

test('the signed-in user has an id, name, email and address', () => {
  const u = getCurrentUser()
  assert.equal(u.id, 'u_1')
  for (const field of ['name', 'email', 'address']) assert.ok(u[field], `missing ${field}`)
})

test('the user starts with saved preferred categories', () => {
  assert.deepEqual(getPreferredCategories(), ['Tech'])
})

test('getPreferredCategories returns a copy, so callers cannot change the saved list', () => {
  getPreferredCategories().push('Home')
  assert.deepEqual(getPreferredCategories(), ['Tech'])
})

test('setPreferredCategories saves the list, drops duplicates and invalid entries', () => {
  assert.deepEqual(setPreferredCategories(['Home', 'Audio', 'Home', '', 7, null]), ['Home', 'Audio'])
  assert.deepEqual(getPreferredCategories(), ['Home', 'Audio'])
  assert.deepEqual(setPreferredCategories(undefined), [])
  setPreferredCategories(['Tech'])
})

test('preferences do not expose email or address', () => {
  assert.ok(getPreferredCategories().every((c) => typeof c === 'string'))
  assert.equal(getPreferredCategories().email, undefined)
})
