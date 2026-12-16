import { getCurrentUser } from '../profile/index.js'
import { listProducts, getProduct } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 4
export const PURCHASE_POINTS = 2
export const BROWSE_POINTS = 1
const MAX_BROWSING_ENTRIES = 50

// Shown to shoppers with no usable history. Fixed order, product ids.
export const POPULAR_IDS = [3, 1, 6, 14, 2, 8, 11, 4]

// Past purchases are seeded per user, like carts, because the shop has no checkout yet.
// Entries are { productId, ts }.
const seedPurchases = {
  u_1: [
    { productId: 3, ts: 1760000000000 }, // Wireless Earbuds
    { productId: 4, ts: 1761000000000 }, // Desk Lamp
  ],
}

const EMPTY = Object.freeze({ purchases: [], browsing: [] })
const storageKey = (userId) => `port-shop:history:${userId}`

// The browser's localStorage, or null when it is blocked.
function defaultStorage() {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

const isEntry = (e) => e && typeof e === 'object' && Number.isInteger(e.productId) && Number.isFinite(e.ts)
const isEntryList = (list) => Array.isArray(list) && list.every(isEntry)

// The signed-in user's history. Anything unreadable (no storage, bad JSON, wrong shape) is an empty history.
export function getHistory(storage = defaultStorage()) {
  try {
    const userId = getCurrentUser().id
    const raw = storage?.getItem(storageKey(userId))
    if (storage == null) return EMPTY
    if (raw == null) return { purchases: structuredClone(seedPurchases[userId] ?? []), browsing: [] }
    const data = JSON.parse(raw)
    if (!isEntryList(data?.purchases) || !isEntryList(data?.browsing)) return EMPTY
    return data
  } catch {
    return EMPTY
  }
}

function writeHistory(history, storage) {
  try {
    storage.setItem(storageKey(getCurrentUser().id), JSON.stringify(history))
    return true
  } catch {
    return false
  }
}

export function hasHistory(storage = defaultStorage()) {
  const { purchases, browsing } = getHistory(storage)
  return purchases.length + browsing.length > 0
}

// Remember that the user looked at (added) a product. Unknown products and storage failures are ignored.
export function recordBrowse(productId, storage = defaultStorage(), now = Date.now()) {
  if (!storage || !getProduct(productId)) return false
  const history = getHistory(storage)
  const browsing = [...history.browsing, { productId, ts: now }].slice(-MAX_BROWSING_ENTRIES)
  return writeHistory({ purchases: history.purchases, browsing }, storage)
}

// Remove every browsing and purchase signal for the signed-in user.
export function clearHistory(storage = defaultStorage()) {
  if (!storage) return false
  return writeHistory({ purchases: [], browsing: [] }, storage)
}

const popular = (excludeIds) =>
  POPULAR_IDS.map(getProduct)
    .filter((p) => p && !excludeIds.has(p.id))
    .slice(0, MAX_RECOMMENDATIONS)

const categoriesOf = (entries) => new Set(entries.map((e) => getProduct(e.productId)?.category).filter(Boolean))

// Up to 4 products not in the cart: +2 for a purchased category, +1 for a browsed one, ties by id.
// With no usable history (or nothing that scores), the popular items. Never throws.
// Returns { products, personalized }.
export function recommend(cart, storage = defaultStorage()) {
  const inCart = new Set(cart.map((l) => l.productId))
  const { purchases, browsing } = getHistory(storage)
  const purchased = categoriesOf(purchases)
  const browsed = categoriesOf(browsing)
  const scored = listProducts()
    .filter((p) => !inCart.has(p.id))
    .map((p) => ({ p, score: (purchased.has(p.category) ? PURCHASE_POINTS : 0) + (browsed.has(p.category) ? BROWSE_POINTS : 0) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.p.id - b.p.id)
    .slice(0, MAX_RECOMMENDATIONS)
    .map(({ p }) => p)
  if (scored.length > 0) return { products: scored, personalized: true }
  return { products: popular(inCart), personalized: false }
}
