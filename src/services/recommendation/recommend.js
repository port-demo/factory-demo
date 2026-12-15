import { listProducts, getProduct } from '../catalog/index.js'

export const DEFAULT_LIMIT = 4

// Product ids, best seller first. A static stand-in for real sales data.
export const TOP_SELLERS = [3, 6, 2, 14, 11, 1, 5, 16, 8, 4, 9, 12, 13, 10, 7, 15]

const rankOf = (id) => {
  const i = TOP_SELLERS.indexOf(id)
  return i === -1 ? TOP_SELLERS.length : i
}
const byRank = (a, b) => rankOf(a.id) - rankOf(b.id) || a.id - b.id

// Up to `limit` products to suggest for a cart (lines are { productId, qty }).
// Products in the cart's categories come first, then top sellers; cart items are never suggested.
// Only product ids and catalog categories are read: no user data.
export function recommend(cart, limit = DEFAULT_LIMIT) {
  const inCart = new Set(cart.map((l) => l.productId))
  const categories = new Set(cart.map((l) => getProduct(l.productId)?.category).filter(Boolean))
  const candidates = listProducts().filter((p) => !inCart.has(p.id)).sort(byRank)
  const related = candidates.filter((p) => categories.has(p.category))
  const others = candidates.filter((p) => !categories.has(p.category))
  return [...related, ...others].slice(0, Math.max(0, limit))
}
