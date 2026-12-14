import { listProducts, getProduct } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 4

// Fixed popularity ranking (product ids, most popular first). The shop has no sales data.
export const POPULAR_PRODUCT_IDS = [3, 1, 2, 14, 8, 11]

// Simple rules, no machine learning. Reads only user.favoriteCategories.
// Products in the favorite categories, in catalog order; popular products when there are none.
// Products already in the cart are never returned. Cart lines are { productId, qty }.
export function getRecommendations(user, cart = []) {
  const inCart = new Set(cart.map((l) => l.productId))
  const favorites = new Set(user?.favoriteCategories ?? [])

  const matches = listProducts().filter((p) => favorites.has(p.category) && !inCart.has(p.id))
  if (matches.length > 0) return matches.slice(0, MAX_RECOMMENDATIONS)

  return POPULAR_PRODUCT_IDS.filter((id) => !inCart.has(id))
    .map(getProduct)
    .filter(Boolean)
    .slice(0, MAX_RECOMMENDATIONS)
}
