import { listProducts, getProduct } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 3

// Products in the same category as anything in the cart, in catalog order.
// Cart items are never recommended. Cart lines with an unknown product id are ignored.
// Reads only product ids and catalog data: no user or profile data.
export function getRecommendations(cart, limit = MAX_RECOMMENDATIONS) {
  const inCart = new Set(cart.map((l) => l.productId))
  const categories = new Set(cart.map((l) => getProduct(l.productId)?.category).filter(Boolean))
  return listProducts()
    .filter((p) => categories.has(p.category) && !inCart.has(p.id))
    .slice(0, limit)
}
