import { listProducts, listPopularProducts } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 3

// Rule based, cart only (no user data): products in the categories of the cart lines first,
// then popular products to fill up. Never returns a product that is in the cart or more than `limit`.
// Cart lines are { productId, qty }; lines with an unknown product id are ignored.
export function recommend(cart, limit = MAX_RECOMMENDATIONS) {
  const known = new Map(listProducts().map((p) => [p.id, p]))
  const inCart = new Set(cart.map((l) => l.productId))
  const categories = new Set(cart.map((l) => known.get(l.productId)?.category).filter(Boolean))

  const popular = listPopularProducts().filter((p) => !inCart.has(p.id))
  const sameCategory = popular.filter((p) => categories.has(p.category))
  const rest = popular.filter((p) => !categories.has(p.category))
  return [...sameCategory, ...rest].slice(0, Math.max(0, limit))
}
