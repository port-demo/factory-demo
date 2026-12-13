// Recommendations are non-personalized: a curated popular list, minus items already in the cart.
export const MIN_RECOMMENDATIONS = 4
export const MAX_RECOMMENDATIONS = 6

// Returns up to `limit` popular products (in list order) that are not in the cart.
// Returns [] when fewer than MIN_RECOMMENDATIONS remain, so the section can be hidden.
export function getRecommendations(products, popularIds, cart, limit = MAX_RECOMMENDATIONS) {
  const inCart = new Set(cart.map((l) => l.productId))
  const byId = new Map(products.map((p) => [p.id, p]))
  const picks = popularIds
    .filter((id) => !inCart.has(id) && byId.has(id))
    .slice(0, limit)
    .map((id) => byId.get(id))
  return picks.length < MIN_RECOMMENDATIONS ? [] : picks
}
