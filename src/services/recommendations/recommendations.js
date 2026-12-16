import { listProducts } from '../catalog/index.js'

// Most recommendations shown at once.
export const MAX_RECOMMENDATIONS = 3

const byPopularity = (a, b) => a.popularity - b.popularity

// Rule-based recommendations from the cart lines ({ productId, qty }) and the catalog only.
// 1. products in a category that is already in the cart, most popular first
// 2. then the most popular of the rest, to fill up to MAX_RECOMMENDATIONS
// Products in the cart are never recommended. An empty cart gets the most popular products.
export function recommend(cart) {
  const inCart = new Set(cart.map((l) => l.productId))
  const products = listProducts()
  const categories = new Set(products.filter((p) => inCart.has(p.id)).map((p) => p.category))
  const candidates = products.filter((p) => !inCart.has(p.id)).sort(byPopularity)
  const sameCategory = candidates.filter((p) => categories.has(p.category))
  const others = candidates.filter((p) => !categories.has(p.category))
  return [...sameCategory, ...others].slice(0, MAX_RECOMMENDATIONS)
}
