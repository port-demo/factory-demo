import { listProducts } from '../catalog/index.js'

export const DEFAULT_LIMIT = 6

// Fixed popularity ranking (product ids, most popular first). Used to fill the list and for an empty cart.
const POPULAR_IDS = [3, 1, 11, 2, 14, 8, 6, 5, 4, 10, 16, 12, 9, 13, 7, 15]

// Up to `limit` products to suggest for a cart of { productId, qty } lines. Reads the cart and the catalog only.
// 1. Products that share a category with the cart, categories with more cart lines first, catalog order within one.
// 2. Popular products fill the rest. Products already in the cart are never returned.
export function recommendFor(cart, limit = DEFAULT_LIMIT) {
  const products = listProducts()
  const inCart = new Set(cart.map((l) => l.productId))
  const byId = new Map(products.map((p) => [p.id, p]))

  // Cart lines per category, in order of first appearance in the cart (this breaks ties).
  const lines = new Map()
  for (const l of cart) {
    const category = byId.get(l.productId)?.category
    if (category) lines.set(category, (lines.get(category) ?? 0) + 1)
  }
  const categories = [...lines.keys()].sort((a, b) => lines.get(b) - lines.get(a))

  const candidates = products.filter((p) => !inCart.has(p.id))
  const related = categories.flatMap((c) => candidates.filter((p) => p.category === c))
  const popular = POPULAR_IDS.map((id) => byId.get(id)).filter((p) => p && !inCart.has(p.id))
  const rest = candidates.filter((p) => !POPULAR_IDS.includes(p.id))

  return [...new Set([...related, ...popular, ...rest])].slice(0, Math.max(0, limit))
}
