// Rule-based recommendations. No ML, no external calls. Pure: callers pass in the cart and viewed ids.
export const MAX_RECOMMENDATIONS = 4
const CART_WEIGHT = 3 // a category of a cart item
const VIEWED_WEIGHT = 1 // a category of a viewed item

// products: the catalog. cart: lines of { productId, qty }. viewedIds: product ids, any order.
// Returns up to `limit` products that are not in the cart, best first.
export function recommend(products, cart, viewedIds, limit = MAX_RECOMMENDATIONS) {
  const byId = new Map(products.map((p) => [p.id, p]))
  const inCart = new Set(cart.map((l) => l.productId))

  const weights = new Map()
  const addWeight = (id, weight) => {
    const category = byId.get(id)?.category
    if (category) weights.set(category, (weights.get(category) ?? 0) + weight)
  }
  for (const id of inCart) addWeight(id, CART_WEIGHT)
  for (const id of new Set(viewedIds)) addWeight(id, VIEWED_WEIGHT)

  // With no signal every score is 0, so the order is the popularity rank: the popular fallback.
  return products
    .filter((p) => !inCart.has(p.id))
    .map((p) => ({ p, score: weights.get(p.category) ?? 0 }))
    .sort((a, b) => b.score - a.score || a.p.popularity - b.p.popularity || a.p.id - b.p.id)
    .slice(0, limit)
    .map(({ p }) => p)
}
