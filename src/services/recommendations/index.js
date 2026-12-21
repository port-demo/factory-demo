// recommendations-service public API. Other code imports from here only, never from ./recommendations.js.
import { listProducts, getProduct } from '../catalog/index.js'
import { getCurrentUser } from '../profile/index.js'
import { rank, parseViews, DEFAULT_LIMIT } from './recommendations.js'

export { DEFAULT_LIMIT }

// Viewed product ids and counts live in the browser, keyed by user id. Only ids are stored, no PII.
const storageKey = () => `recommendations:views:${getCurrentUser().id}`
const storage = () => {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

function readViews() {
  try {
    const raw = storage()?.getItem(storageKey())
    return raw ? parseViews(raw) : {}
  } catch {
    return {}
  }
}

// Records one view of a product (a click on its card). An unknown product or unavailable storage is ignored.
export function recordView(productId) {
  if (!getProduct(productId)) return
  try {
    const views = readViews()
    views[productId] = (views[productId] ?? 0) + 1
    storage()?.setItem(storageKey(), JSON.stringify(views))
  } catch {
    // Storage full or blocked: recommendations just work without history.
  }
}

// Up to `limit` products for this cart and the signed-in user's viewed products.
export const recommend = (cart, limit = DEFAULT_LIMIT) => rank(listProducts(), cart, readViews(), limit)
