// Fixed FAQ content and the small pure helpers behind the FAQ modal.
export const FAQS = [
  {
    question: 'How long does shipping take?',
    answer: 'Standard delivery takes 3-5 business days. Orders over the free-shipping threshold ship free.',
  },
  {
    question: 'What is your return policy?',
    answer: 'Unused items can be returned within 30 days for a full refund.',
  },
  {
    question: 'Which payment methods do you accept?',
    answer: 'Major credit and debit cards.',
  },
  {
    question: 'How can I track my order?',
    answer: 'A tracking link is emailed once your order ships.',
  },
]

// Accordion: only one answer is open at a time. Clicking the open one collapses it.
export function toggleOpen(openIndex, index) {
  return openIndex === index ? null : index
}

// Focus trap: where Tab / Shift+Tab goes among `count` focusable elements, wrapping at both ends.
// `current` is -1 when focus is outside the list.
export function nextFocusIndex(current, count, backwards) {
  if (count <= 0) return -1
  if (current < 0) return backwards ? count - 1 : 0
  return (current + (backwards ? count - 1 : 1)) % count
}
