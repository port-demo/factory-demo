import { listProducts, getProduct } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 3

// Fixed popularity order (product ids, most popular first). Products not listed come after, in catalog order.
const POPULAR_IDS = [3, 6, 14, 2, 11, 5]

const popularityRank = (product) => {
  const i = POPULAR_IDS.indexOf(product.id)
  return i === -1 ? POPULAR_IDS.length : i
}

// Rule-based: products in the same categories as the cart items first, then popular items.
// Reads only cart lines and catalog data. Never returns a product already in the cart.
export function recommend(cart, limit = MAX_RECOMMENDATIONS) {
  const inCart = cart.map((l) => getProduct(l.productId)).filter(Boolean)
  const inCartIds = new Set(inCart.map((p) => p.id))
  const categories = new Set(inCart.map((p) => p.category))

  const candidates = listProducts()
    .filter((p) => !inCartIds.has(p.id))
    .map((product, index) => ({ product, index, sameCategory: categories.has(product.category) }))
    .sort(
      (a, b) =>
        Number(b.sameCategory) - Number(a.sameCategory) ||
        popularityRank(a.product) - popularityRank(b.product) ||
        a.index - b.index,
    )

  return candidates.slice(0, Math.max(limit, 0)).map((c) => c.product)
}
