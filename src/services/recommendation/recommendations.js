import { listProducts } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 3

// Products from the same categories as the cart lines, never ones already in the cart,
// in catalog order and capped at MAX_RECOMMENDATIONS. Cart lines are { productId, qty }.
// Returns [] for an empty cart, and on any failure, so the cart works as before.
export function recommendForCart(cart) {
  try {
    const products = listProducts()
    const inCart = new Set(cart.map((l) => l.productId))
    const categories = new Set(products.filter((p) => inCart.has(p.id)).map((p) => p.category))
    return products
      .filter((p) => categories.has(p.category) && !inCart.has(p.id))
      .slice(0, MAX_RECOMMENDATIONS)
  } catch {
    return []
  }
}
