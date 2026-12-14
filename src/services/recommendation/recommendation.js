import { listProducts, getProduct } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 4

// Product ids, most popular first. A fixed list stands in for sales data, which does not exist yet.
export const POPULAR_IDS = [3, 1, 2, 8, 6, 11, 14, 4, 10, 12, 5, 16, 13, 9, 7, 15]

const rank = (id) => {
  const i = POPULAR_IDS.indexOf(id)
  return i === -1 ? POPULAR_IDS.length : i
}

// Catalog products not in the cart, most popular first. Products missing from POPULAR_IDS go last.
const byPopularity = (excluded) =>
  listProducts()
    .filter((p) => !excluded.has(p.id))
    .sort((a, b) => rank(a.id) - rank(b.id) || a.id - b.id)

// Recommends up to `limit` products for a cart of { productId, qty } lines.
// Same-category products come first, then popular products fill the rest. Never returns a cart item.
export function recommend(cart, limit = MAX_RECOMMENDATIONS) {
  const inCart = new Set(cart.map((l) => l.productId))
  const categories = new Set(cart.map((l) => getProduct(l.productId)?.category).filter(Boolean))
  const candidates = byPopularity(inCart)
  const sameCategory = candidates.filter((p) => categories.has(p.category))
  const rest = candidates.filter((p) => !categories.has(p.category))
  return [...sameCategory, ...rest].slice(0, Math.max(0, limit))
}
