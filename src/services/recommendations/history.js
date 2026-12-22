// Browser-side history of what the signed-in user viewed and added. Only product ids and the event type
// are stored, under the user's id. No email, name or address. Clear it with clearHistory().

const MAX_EVENTS = 50
const TYPES = ['viewed', 'bought']
const keyFor = (userId) => `port-shop.history.${userId}`

// Where the data lives. Without a browser (tests, SSR) it lives in memory.
const memory = new Map()
const storage = () => globalThis.localStorage ?? {
  getItem: (k) => memory.get(k) ?? null,
  setItem: (k, v) => memory.set(k, v),
  removeItem: (k) => memory.delete(k),
}

// Throws when the stored value cannot be read: callers decide the fallback.
export function readHistory(userId) {
  const raw = storage().getItem(keyFor(userId))
  if (!raw) return []
  const events = JSON.parse(raw)
  if (!Array.isArray(events)) throw new Error('unreadable history')
  return events.filter((e) => e && TYPES.includes(e.type) && Number.isInteger(e.productId))
}

// Keeps the most recent MAX_EVENTS. A storage that refuses the write loses the event, nothing else.
export function appendEvent(userId, type, productId) {
  if (!TYPES.includes(type) || !Number.isInteger(productId)) return
  let events = []
  try {
    events = readHistory(userId)
  } catch {
    // start again from an unreadable history
  }
  events.push({ type, productId })
  try {
    storage().setItem(keyFor(userId), JSON.stringify(events.slice(-MAX_EVENTS)))
  } catch {
    // storage full or blocked
  }
}

export function clearHistory(userId) {
  try {
    storage().removeItem(keyFor(userId))
  } catch {
    // nothing to clear
  }
}
