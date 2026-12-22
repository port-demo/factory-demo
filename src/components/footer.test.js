import { test, mock } from 'node:test'
import assert from 'node:assert/strict'
import { copyrightText } from './footer.js'

test('copyrightText uses the year of the given date', () => {
  assert.equal(copyrightText(new Date(2031, 5, 15)), '© 2031 Port Shop')
})

test('copyrightText defaults to the current year, from a mocked clock', () => {
  mock.timers.enable({ apis: ['Date'], now: new Date(2027, 0, 1, 12) })
  try {
    assert.equal(copyrightText(), '© 2027 Port Shop')
  } finally {
    mock.timers.reset()
  }
})

test('copyrightText rolls over at New Year', () => {
  assert.equal(copyrightText(new Date(2026, 11, 31, 23, 59)), '© 2026 Port Shop')
  assert.equal(copyrightText(new Date(2027, 0, 1, 0, 0)), '© 2027 Port Shop')
})
