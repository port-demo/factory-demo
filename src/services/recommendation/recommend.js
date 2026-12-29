import { listProducts, getProduct } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 4

// Popular products, best first. A fixed ranking: there is no sales data yet.
// Ids are catalog product ids; unknown ids are skipped.
export const POPULAR_PRODUCT_IDS = [6, 1, 3, 2, 5, 11, 8, 14]

const popularRank = (id) => {
  const i = POPULAR_PRODUCT_IDS.indexOf(id)
  return i === -1 ? POPULAR_PRODUCT_IDS.length : i
}

// Popular products first, then the rest in catalog order.
const byPopularity = (a, b) => popularRank(a.id) - popularRank(b.id) || a.id - b.id

// Popular products that are not in the cart.
export function popularProducts(cart = [], limit = MAX_RECOMMENDATIONS) {
  const inCart = new Set(cart.map((l) => l.productId))
  return POPULAR_PRODUCT_IDS.map(getProduct)
    .filter((p) => p && !inCart.has(p.id))
    .slice(0, limit)
}

// Suggests products to add to a cart (lines of { productId, qty }), from the cart alone.
// Picks products from the categories already in the cart, never one that is in the cart.
// With no such product (empty cart, or the categories are exhausted) it falls back to popular products.
export function recommend(cart = [], limit = MAX_RECOMMENDATIONS) {
  const inCart = new Set(cart.map((l) => l.productId))
  const categories = new Set(cart.map((l) => getProduct(l.productId)?.category).filter(Boolean))
  const matches = listProducts()
    .filter((p) => categories.has(p.category) && !inCart.has(p.id))
    .sort(byPopularity)
    .slice(0, limit)
  return matches.length > 0 ? matches : popularProducts(cart, limit)
}
