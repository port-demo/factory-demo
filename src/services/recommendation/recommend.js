import { listProducts, getProduct } from '../catalog/index.js'
import { getPreferredCategories } from '../profile/index.js'

export const MAX_RECOMMENDATIONS = 4

const byPopularity = (a, b) => b.popularity - a.popularity || a.id - b.id

// Up to MAX_RECOMMENDATIONS in-stock products that are not in the cart, in this order:
// 1. same category as a cart item, 2. in one of the user's preferred categories, 3. most popular.
// Within each rule, more popular products come first. Uses only product category, stock, popularity,
// cart product ids and preferred categories: no personal data.
export function recommend(cart = [], { limit = MAX_RECOMMENDATIONS, preferredCategories = getPreferredCategories() } = {}) {
  const inCart = new Set(cart.map((l) => l.productId))
  const cartCategories = new Set(cart.map((l) => getProduct(l.productId)?.category).filter(Boolean))
  const preferred = new Set(preferredCategories)

  const candidates = listProducts().filter((p) => p.inStock && !inCart.has(p.id)).sort(byPopularity)
  const tier = (p) => (cartCategories.has(p.category) ? 0 : preferred.has(p.category) ? 1 : 2)

  return candidates
    .map((p) => ({ p, t: tier(p) }))
    .sort((a, b) => a.t - b.t) // stable: keeps popularity order inside a tier
    .slice(0, limit)
    .map(({ p }) => p)
}
