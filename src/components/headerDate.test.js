import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatHeaderDate } from './headerDate.js'

test('formats as "Wed, Dec 16, 2026"', () => {
  assert.equal(formatHeaderDate(new Date(2026, 11, 16, 9, 30)), 'Wed, Dec 16, 2026')
})

test('single-digit days are not padded', () => {
  assert.equal(formatHeaderDate(new Date(2027, 0, 5, 12)), 'Tue, Jan 5, 2027')
})

test('uses the local date: one minute either side of midnight', () => {
  assert.equal(formatHeaderDate(new Date(2026, 11, 16, 23, 59)), 'Wed, Dec 16, 2026')
  assert.equal(formatHeaderDate(new Date(2026, 11, 17, 0, 1)), 'Thu, Dec 17, 2026')
})
