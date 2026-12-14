import { listProducts } from '../catalog/index.js'
import { getOrderHistory, getProductOrderCounts } from '../profile/index.js'

export const MAX_RECOMMENDATIONS = 4
const CART_CATEGORY_WEIGHT = 2
const ORDERED_CATEGORY_WEIGHT = 1

// Products to suggest for a user and their cart (lines are { productId, qty }).
// Products in a category that is in the cart (weight 2) or was ordered before (weight 1) rank first.
// The rest is filled with bestsellers. Products already in the cart are never returned.
export function recommend(userId, cart, limit = MAX_RECOMMENDATIONS) {
  const products = listProducts()
  const byId = new Map(products.map((p) => [p.id, p]))
  const inCart = new Set(cart.map((l) => l.productId))
  const cartCategories = new Set(cart.map((l) => byId.get(l.productId)?.category).filter(Boolean))
  const orderedCategories = new Set(
    getOrderHistory(userId).flatMap((o) => o.lines.map((l) => byId.get(l.productId)?.category)).filter(Boolean),
  )
  const sold = getProductOrderCounts()

  const score = (p) =>
    (cartCategories.has(p.category) ? CART_CATEGORY_WEIGHT : 0) +
    (orderedCategories.has(p.category) ? ORDERED_CATEGORY_WEIGHT : 0)
  const bestsellerOrder = (a, b) => (sold[b.id] ?? 0) - (sold[a.id] ?? 0) || a.id - b.id

  // Every product counts as available: the shop has no stock data yet.
  const candidates = products.filter((p) => !inCart.has(p.id)).sort(bestsellerOrder)
  const matched = candidates.filter((p) => score(p) > 0).sort((a, b) => score(b) - score(a))
  const rest = candidates.filter((p) => score(p) === 0)
  return [...matched, ...rest].slice(0, limit)
}
