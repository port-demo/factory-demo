import { listProducts, getProduct } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 3

// Related products for a cart: same category as something in the cart, not already in the cart.
// Categories of the items with the highest quantity come first, then product id, so the order is stable.
// Unknown product ids in the cart are ignored. Returns [] when there is nothing to suggest.
export function recommend(cart) {
  const inCart = new Set()
  const weight = new Map() // category -> units in the cart
  for (const { productId, qty } of cart) {
    const product = getProduct(productId)
    if (!product) continue
    inCart.add(product.id)
    weight.set(product.category, (weight.get(product.category) ?? 0) + qty)
  }
  return listProducts()
    .filter((p) => weight.has(p.category) && !inCart.has(p.id))
    .sort((a, b) => weight.get(b.category) - weight.get(a.category) || a.id - b.id)
    .slice(0, MAX_RECOMMENDATIONS)
}
