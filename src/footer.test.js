import test from 'node:test'
import assert from 'node:assert/strict'
import { footerText } from './footer.js'

test('footer reads "© <year> Port Shop. All rights reserved."', () => {
  assert.equal(footerText(new Date(2026, 5, 1)), '© 2026 Port Shop. All rights reserved.')
})

test('the year follows the date, it is not hard-coded', () => {
  assert.match(footerText(new Date(2031, 0, 1)), /^© 2031 /)
})

test('defaults to the current year', () => {
  assert.ok(footerText().includes(String(new Date().getFullYear())))
})
