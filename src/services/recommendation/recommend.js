import { listProducts, getProduct } from '../catalog/index.js'

export const DEFAULT_LIMIT = 4

// Rule-based "you might also like" list. Uses the cart's product ids and categories and the catalog only.
// Same-category products come first, then the rest to fill up; each group is ordered by popularity
// (rank 1 = most popular). Products already in the cart are never returned.
export function recommend(cartLines, limit = DEFAULT_LIMIT) {
  const inCart = new Set(cartLines.map((l) => l.productId))
  const categories = new Set(cartLines.map((l) => getProduct(l.productId)?.category).filter(Boolean))
  const candidates = listProducts()
    .filter((p) => !inCart.has(p.id))
    .sort((a, b) => a.popularity - b.popularity)
  const sameCategory = candidates.filter((p) => categories.has(p.category))
  const others = candidates.filter((p) => !categories.has(p.category))
  return [...sameCategory, ...others].slice(0, limit)
}
