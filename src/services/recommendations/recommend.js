import { listProducts } from '../catalog/index.js'
import { popularity } from './popularity.js'

export const MAX_RECOMMENDATIONS = 3

// Up to MAX_RECOMMENDATIONS products the cart does not hold yet.
// Rank: same category as something in the cart first, then popularity, then id (so the result is deterministic).
// An empty cart gets no recommendations. The cart is { productId, qty } lines and is never modified.
export function recommend(cart, limit = MAX_RECOMMENDATIONS) {
  if (!cart || cart.length === 0) return []
  const inCart = new Set(cart.map((l) => l.productId))
  const products = listProducts()
  const cartCategories = new Set(products.filter((p) => inCart.has(p.id)).map((p) => p.category))

  return products
    .filter((p) => !inCart.has(p.id))
    .map((p) => ({ product: p, sameCategory: cartCategories.has(p.category) ? 1 : 0, score: popularity(p.id) }))
    .sort((a, b) => b.sameCategory - a.sameCategory || b.score - a.score || a.product.id - b.product.id)
    .slice(0, limit)
    .map((c) => c.product)
}
