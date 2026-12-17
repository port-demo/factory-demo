import test from 'node:test'
import assert from 'node:assert/strict'
import { FAQS, toggleOpen, nextFocusIndex } from './faq.js'

test('there are 3-5 FAQs, each with a question and an answer', () => {
  assert.equal(FAQS.length, 4)
  for (const f of FAQS) {
    assert.ok(f.question.trim())
    assert.ok(f.answer.trim())
  }
})

test('accordion starts collapsed and opens one answer at a time', () => {
  let open = null
  open = toggleOpen(open, 0)
  assert.equal(open, 0)
  open = toggleOpen(open, 2)
  assert.equal(open, 2)
})

test('clicking the open question collapses it', () => {
  assert.equal(toggleOpen(1, 1), null)
})

test('focus trap wraps forwards and backwards', () => {
  assert.equal(nextFocusIndex(0, 3, false), 1)
  assert.equal(nextFocusIndex(2, 3, false), 0)
  assert.equal(nextFocusIndex(0, 3, true), 2)
  assert.equal(nextFocusIndex(2, 3, true), 1)
})

test('focus trap pulls focus in from outside the modal', () => {
  assert.equal(nextFocusIndex(-1, 3, false), 0)
  assert.equal(nextFocusIndex(-1, 3, true), 2)
  assert.equal(nextFocusIndex(-1, 0, false), -1)
})
