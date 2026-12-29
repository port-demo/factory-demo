import { listProducts, getProduct } from '../catalog/index.js'

// At most this many recommendations are shown.
export const MAX_RECOMMENDATIONS = 3

// Rule-based "you might also like" for a cart: catalog products in the same categories as the
// cart's items, not already in the cart, in catalog order. Lines are { productId, qty }.
// An empty cart, or nothing left to recommend, gives [].
export function recommendForCart(cart) {
  const inCart = new Set(cart.map((l) => l.productId))
  const categories = new Set(cart.map((l) => getProduct(l.productId)?.category).filter(Boolean))
  return listProducts()
    .filter((p) => categories.has(p.category) && !inCart.has(p.id))
    .slice(0, MAX_RECOMMENDATIONS)
}
