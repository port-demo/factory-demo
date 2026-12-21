// recommendation-service public API. Other code imports from here only.
import { getProduct, listProducts } from '../catalog/index.js'

export const DEFAULT_LIMIT = 4

// "You might also like" for a cart: products in the same category as any product in the cart,
// never a product already in the cart. Categories with the most cart units come first, then the
// lowest product id. Reads cart lines and catalog categories only; no user data.
export function recommendForCart(cart, limit = DEFAULT_LIMIT) {
  const unitsByCategory = new Map()
  const inCart = new Set()
  for (const { productId, qty } of cart ?? []) {
    const product = getProduct(productId)
    if (!product) continue
    inCart.add(productId)
    unitsByCategory.set(product.category, (unitsByCategory.get(product.category) ?? 0) + qty)
  }
  return listProducts()
    .filter((p) => unitsByCategory.has(p.category) && !inCart.has(p.id))
    .sort((a, b) => unitsByCategory.get(b.category) - unitsByCategory.get(a.category) || a.id - b.id)
    .slice(0, Math.max(0, limit))
}
