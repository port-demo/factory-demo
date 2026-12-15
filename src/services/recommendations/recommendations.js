import { getCurrentUser } from '../profile/index.js'
import { listProducts, getProduct } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 4
export const MAX_VIEWED = 20
// Score added per cart product / viewed product that shares a category with the candidate.
export const CART_WEIGHT = 3
export const VIEW_WEIGHT = 1
// Fixed popularity ranking (product ids, most popular first). Used when there is too little history.
export const POPULAR_PRODUCT_IDS = [3, 1, 8, 14, 11, 4, 10, 16]

const storageKey = () => `shop.recommendations.viewed.${getCurrentUser().id}`
const defaultStorage = () => {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

// Keeps only known product ids, once each, most recent first, at most MAX_VIEWED.
const cleanIds = (value) => {
  if (!Array.isArray(value)) return []
  const ids = []
  for (const id of value) if (getProduct(id) && !ids.includes(id)) ids.push(id)
  return ids.slice(0, MAX_VIEWED)
}

// Product ids the signed-in user viewed in this browser, most recent first.
// Missing, broken or unreadable storage gives [].
export function getViewedIds(storage = defaultStorage()) {
  try {
    return cleanIds(JSON.parse(storage.getItem(storageKey())))
  } catch {
    return []
  }
}

// A product counts as viewed when its card is clicked. Returns the new list; never throws.
export function recordView(productId, storage = defaultStorage()) {
  const current = getViewedIds(storage)
  if (!getProduct(productId)) return current
  const next = [productId, ...current.filter((id) => id !== productId)].slice(0, MAX_VIEWED)
  try {
    storage.setItem(storageKey(), JSON.stringify(next))
  } catch {
    // Storage unavailable or full: keep the in-memory result, history is only a hint.
  }
  return next
}

// Up to `limit` products the cart does not hold. Pure: cart lines are { productId, qty }.
// Score = CART_WEIGHT per cart product plus VIEW_WEIGHT per viewed product in the candidate's category.
// Highest score first, ties by lowest id; popular products fill the rest.
export function recommend(cart, viewedIds = [], limit = MAX_RECOMMENDATIONS) {
  const inCart = new Set((Array.isArray(cart) ? cart : []).map((l) => l.productId))
  const categoryScore = new Map()
  const bump = (id, weight) => {
    const product = getProduct(id)
    if (product) categoryScore.set(product.category, (categoryScore.get(product.category) ?? 0) + weight)
  }
  for (const id of inCart) bump(id, CART_WEIGHT)
  for (const id of cleanIds(viewedIds)) bump(id, VIEW_WEIGHT)

  const picked = listProducts()
    .filter((p) => !inCart.has(p.id) && categoryScore.has(p.category))
    .sort((a, b) => categoryScore.get(b.category) - categoryScore.get(a.category) || a.id - b.id)
    .slice(0, limit)

  for (const id of POPULAR_PRODUCT_IDS) {
    if (picked.length >= limit) break
    const product = getProduct(id)
    if (product && !inCart.has(id) && !picked.includes(product)) picked.push(product)
  }
  return picked
}
