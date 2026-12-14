// Viewed product ids for the signed-in user, kept in the browser only (localStorage), keyed by user id.
// Only product ids are stored: never PII, never logged, never sent to a server.
export const MAX_VIEWED = 20
const keyFor = (userId) => `shop.viewed.${userId}`

// Falls back to memory where there is no localStorage (tests, private mode).
const memory = new Map()
const storage = () => {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

// Most recent first, no duplicates, capped at MAX_VIEWED.
export const viewedIds = (userId) => {
  let raw = null
  try {
    raw = storage()?.getItem(keyFor(userId)) ?? null
  } catch {
    raw = null
  }
  if (raw === null) return memory.get(userId) ?? []
  try {
    const ids = JSON.parse(raw)
    return Array.isArray(ids) ? ids.filter(Number.isInteger) : []
  } catch {
    return []
  }
}

const write = (userId, ids) => {
  memory.set(userId, ids)
  try {
    storage()?.setItem(keyFor(userId), JSON.stringify(ids))
  } catch {
    // Storage full or blocked: keep the in-memory copy.
  }
}

export function recordViewFor(userId, productId) {
  const ids = viewedIds(userId)
  if (!Number.isInteger(productId) || ids[0] === productId) return ids
  const next = [productId, ...ids.filter((id) => id !== productId)].slice(0, MAX_VIEWED)
  write(userId, next)
  return next
}

export const resetViewedFor = (userId) => {
  memory.delete(userId)
  try {
    storage()?.removeItem(keyFor(userId))
  } catch {
    // ignore
  }
}
