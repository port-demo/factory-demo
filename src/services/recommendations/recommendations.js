import { getCurrentUser } from '../profile/index.js'
import { listProducts, getProduct } from '../catalog/index.js'

// Simple rules, no model. A candidate product scores:
//   + WEIGHT_CART     if its category matches a category in the cart
//   + WEIGHT_ORDERED  if its category matches a category the user ordered before
//   + WEIGHT_VIEWED   if its category matches a category the user viewed
//   + WEIGHT_TOGETHER for each past order that holds both it and a cart item
// Ties (and products with no signal at all) fall back to popularity.
export const WEIGHT_CART = 10
export const WEIGHT_ORDERED = 4
export const WEIGHT_VIEWED = 2
export const WEIGHT_TOGETHER = 6
export const DEFAULT_LIMIT = 4
export const MAX_VIEWED = 10
export const VIEWED_STORAGE_KEY = 'shop.viewedProductIds'

// Seeded history, standing in for an orders database. Orders are lists of product ids, keyed by user id.
const seedOrders = {
  u_1: [
    [6, 13], // Ceramic Mug, Plant Pot
    [9, 14, 5], // Phone Stand, Mechanical Keyboard, Notebook 3-Pack
    [2, 8], // Steel Water Bottle, Yoga Mat
  ],
}

// Seeded popularity ranking (most popular first), standing in for sales data.
const popularity = [6, 3, 5, 2, 12, 15, 9, 1, 4, 11, 13, 14, 8, 7, 10, 16]

const rank = (id) => {
  const i = popularity.indexOf(id)
  return i === -1 ? popularity.length : i
}

export const listOrders = (userId) => structuredClone(seedOrders[userId] ?? [])

const categoriesOf = (ids) => new Set(ids.map((id) => getProduct(id)?.category).filter(Boolean))

// Viewed product ids, most recent first. Only ids are stored, in the browser.
export function getViewedIds(storage = globalThis.localStorage) {
  try {
    const ids = JSON.parse(storage?.getItem(VIEWED_STORAGE_KEY) ?? '[]')
    return Array.isArray(ids) ? ids.filter(Number.isInteger) : []
  } catch {
    return []
  }
}

// Returns the new list of viewed ids. A storage failure never throws.
export function recordView(productId, storage = globalThis.localStorage) {
  if (!getProduct(productId)) return getViewedIds(storage)
  const ids = [productId, ...getViewedIds(storage).filter((id) => id !== productId)].slice(0, MAX_VIEWED)
  try {
    storage?.setItem(VIEWED_STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // Storage unavailable (private mode, quota): recommendations still work without history.
  }
  return ids
}

// Up to `limit` in-stock products that are not in the cart, best first.
// cart: lines of { productId, qty }. viewed: product ids the user looked at.
export function getRecommendations(cart, userId = getCurrentUser().id, limit = DEFAULT_LIMIT, viewed = getViewedIds()) {
  const inCart = new Set(cart.map((l) => l.productId))
  const orders = listOrders(userId)
  const cartCategories = categoriesOf([...inCart])
  const orderedCategories = categoriesOf(orders.flat())
  const viewedCategories = categoriesOf(viewed)
  const bought = (id) => orders.filter((o) => o.includes(id) && [...inCart].some((c) => o.includes(c))).length

  return listProducts()
    .filter((p) => p.inStock && !inCart.has(p.id))
    .map((p) => ({
      product: p,
      score:
        (cartCategories.has(p.category) ? WEIGHT_CART : 0) +
        (orderedCategories.has(p.category) ? WEIGHT_ORDERED : 0) +
        (viewedCategories.has(p.category) ? WEIGHT_VIEWED : 0) +
        bought(p.id) * WEIGHT_TOGETHER,
    }))
    .sort((a, b) => b.score - a.score || rank(a.product.id) - rank(b.product.id))
    .slice(0, limit)
    .map((r) => r.product)
}

// For the UI: a failing service means no recommendations, never a broken page.
export function tryGetRecommendations(...args) {
  try {
    return getRecommendations(...args)
  } catch {
    return []
  }
}
