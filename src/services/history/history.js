import { getCurrentUser } from '../profile/index.js'

// Product ids the current user has added to their cart, oldest first, each id once.
// Kept in the browser (localStorage), keyed by user id. Nothing else about the user is stored
// and nothing is sent anywhere. Without localStorage (tests, private mode) it falls back to memory.
const KEY_PREFIX = 'shop-history:'
const memory = new Map()

const memoryStorage = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => memory.set(key, value),
}

function defaultStorage() {
  try {
    return globalThis.localStorage ?? memoryStorage
  } catch {
    return memoryStorage
  }
}

const keyFor = () => KEY_PREFIX + getCurrentUser().id

export function loadHistory(storage = defaultStorage()) {
  try {
    const ids = JSON.parse(storage.getItem(keyFor()) ?? '[]')
    return Array.isArray(ids) ? ids.filter(Number.isInteger) : []
  } catch {
    return []
  }
}

// Records one add-to-cart. Returns the history after the call.
export function recordAdd(productId, storage = defaultStorage()) {
  const history = loadHistory(storage)
  if (!Number.isInteger(productId) || history.includes(productId)) return history
  const next = [...history, productId]
  try {
    storage.setItem(keyFor(), JSON.stringify(next))
  } catch {
    // Storage full or blocked: recommendations just stop learning, the cart still works.
  }
  return next
}
