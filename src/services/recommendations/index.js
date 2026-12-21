// recommendations-service public API. Other code imports from here only.
import { listProducts } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 3

// "You might also like": catalog products in the same category as anything in the cart, minus what is already
// in the cart, in catalog order. The same for everyone: only cart contents and product categories are used.
// cart lines are { productId, qty }.
export function recommend(cart, limit = MAX_RECOMMENDATIONS) {
  const products = listProducts()
  const inCart = new Set(cart.map((l) => l.productId))
  const categories = new Set(products.filter((p) => inCart.has(p.id)).map((p) => p.category))
  return products.filter((p) => categories.has(p.category) && !inCart.has(p.id)).slice(0, limit)
}
