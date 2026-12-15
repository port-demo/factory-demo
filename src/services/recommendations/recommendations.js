import { listProducts, getProduct } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 3

// Categories that go well together. Listed both ways so lookups are one step.
const PAIRS = [
  ['Audio', 'Tech'],
  ['Drinkware', 'Bags'],
  ['Home', 'Stationery'],
]
const COMPLEMENTS = {}
for (const [a, b] of PAIRS) {
  ;(COMPLEMENTS[a] ??= new Set()).add(b)
  ;(COMPLEMENTS[b] ??= new Set()).add(a)
}

// Suggests products for a cart (lines are { productId, qty }), from the cart's items only.
// Same category as a cart item first, then complementary categories, each in catalog order.
// Never returns a product that is already in the cart. At most `limit` products.
export function recommend(cart, limit = MAX_RECOMMENDATIONS) {
  const inCart = new Set(cart.map((l) => l.productId))
  const categories = new Set(cart.map((l) => getProduct(l.productId)?.category).filter(Boolean))
  if (categories.size === 0) return []

  const complementary = new Set([...categories].flatMap((c) => [...(COMPLEMENTS[c] ?? [])]))
  const candidates = listProducts().filter((p) => !inCart.has(p.id))
  const same = candidates.filter((p) => categories.has(p.category))
  const related = candidates.filter((p) => !categories.has(p.category) && complementary.has(p.category))
  return [...same, ...related].slice(0, Math.max(0, limit))
}
