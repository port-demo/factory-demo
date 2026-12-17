import { listProducts } from '../catalog/index.js'

export const DEFAULT_LIMIT = 3

// "You might also like": rule-based picks from the cart alone.
// Each category in the cart weighs its total quantity. Candidates are in-stock products not in the cart,
// ranked by category weight, then catalog order. Products from categories not in the cart weigh 0,
// so they fill any remaining slots in catalog order (also the result for an empty cart).
// Lines are { productId, qty }. Returns product objects, at most `limit`.
export function recommend(cart, limit = DEFAULT_LIMIT) {
  const products = listProducts()
  const byId = new Map(products.map((p) => [p.id, p]))
  const inCart = new Set()
  const weight = new Map()
  for (const { productId, qty } of cart) {
    const product = byId.get(productId)
    if (!product) continue
    inCart.add(productId)
    weight.set(product.category, (weight.get(product.category) ?? 0) + qty)
  }
  return products
    .filter((p) => p.inStock && !inCart.has(p.id))
    .map((p, order) => ({ p, order, w: weight.get(p.category) ?? 0 }))
    .sort((a, b) => b.w - a.w || a.order - b.order)
    .slice(0, Math.max(0, limit))
    .map(({ p }) => p)
}
