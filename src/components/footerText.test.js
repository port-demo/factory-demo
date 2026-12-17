import { test } from 'node:test'
import assert from 'node:assert/strict'
import { footerText } from './footerText.js'

test('footer shows the year of the given date', () => {
  assert.equal(footerText(new Date(2026, 5, 15)), '\u00a9 2026 Shop')
  assert.equal(footerText(new Date(2031, 0, 1)), '\u00a9 2031 Shop')
})

test('footer defaults to the current year', () => {
  assert.equal(footerText(), `\u00a9 ${new Date().getFullYear()} Shop`)
})
