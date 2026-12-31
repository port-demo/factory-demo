// The shopper's own browsing history: product ids only, never personal details.
// Kept in the browser (localStorage), keyed by user id. Falls back to memory where there is no storage.
const MAX_IDS = 50
const KEY = (userId) => `shop.history.${userId}`

const memory = new Map()
const memoryStorage = {
  getItem: (k) => memory.get(k) ?? null,
  setItem: (k, v) => void memory.set(k, v),
  removeItem: (k) => void memory.delete(k),
}

export const defaultStorage = () => {
  try {
    if (globalThis.localStorage) return globalThis.localStorage
  } catch {
    // storage blocked: use memory
  }
  return memoryStorage
}

const cleanIds = (v) => (Array.isArray(v) ? v.filter((x) => Number.isInteger(x)) : [])

export function createHistory(userId, storage = defaultStorage()) {
  const read = () => {
    try {
      const raw = JSON.parse(storage.getItem(KEY(userId)) ?? '{}')
      return { viewed: cleanIds(raw.viewed), added: cleanIds(raw.added) }
    } catch {
      return { viewed: [], added: [] }
    }
  }
  const write = (h) => {
    try {
      storage.setItem(KEY(userId), JSON.stringify(h))
    } catch {
      // storage full or blocked: history is best effort
    }
  }
  // Most recent first, no duplicates.
  const record = (field, productId) => {
    if (!Number.isInteger(productId)) return
    const h = read()
    h[field] = [productId, ...h[field].filter((id) => id !== productId)].slice(0, MAX_IDS)
    write(h)
  }
  return {
    getHistory: read,
    recordViewed: (productId) => record('viewed', productId),
    recordAdded: (productId) => record('added', productId),
    clearHistory: () => {
      try {
        storage.removeItem(KEY(userId))
      } catch {
        // nothing to clear
      }
    },
  }
}
