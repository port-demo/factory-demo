// Viewed-product history. Stored only in the user's own browser, keyed by user id. Holds product ids
// only: no name, email or address is ever written. Any storage problem is treated as "no history".
export const MAX_VIEWED = 20
const keyFor = (userId) => `shop.viewed.${userId}`

const browserStorage = () => {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

const isProductId = (v) => Number.isInteger(v) && v > 0

// Most recent first. Bad, missing or blocked storage gives [].
export function readViewed(userId, storage = browserStorage()) {
  try {
    const parsed = JSON.parse(storage?.getItem(keyFor(userId)) ?? '[]')
    if (!Array.isArray(parsed)) return []
    return [...new Set(parsed.filter(isProductId))].slice(0, MAX_VIEWED)
  } catch {
    return []
  }
}

// Puts the product first, drops older duplicates, keeps the MAX_VIEWED most recent.
// Returns the updated list even when it cannot be saved.
export function recordViewed(userId, productId, storage = browserStorage()) {
  if (!isProductId(productId)) return readViewed(userId, storage)
  const next = [productId, ...readViewed(userId, storage).filter((id) => id !== productId)].slice(0, MAX_VIEWED)
  try {
    storage?.setItem(keyFor(userId), JSON.stringify(next))
  } catch {
    // Storage is full or blocked: keep working with the in-memory result.
  }
  return next
}
