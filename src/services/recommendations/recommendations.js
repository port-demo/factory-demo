// Pure ranking rules. No service imports here: index.js feeds this with catalog, profile and order data.

export const MAX_RECOMMENDATIONS = 3

// How often each product id appears across the given orders (a list of product-id lists).
export function popularity(orders) {
  const counts = new Map()
  for (const order of orders) for (const id of order) counts.set(id, (counts.get(id) ?? 0) + 1)
  return counts
}

// Best-selling first. Ties break by product id so the result is stable.
const byPopularity = (counts) => (a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0) || a.id - b.id

// products: catalog products. cartIds / purchasedIds: product ids the user has in the cart / bought before.
// allOrders: every mock order, for popularity.
// A product scores 1 for a category the user bought from before, plus 1 for a category in the cart.
// Products in the cart are never returned. Free slots are filled with popular products.
export function rankRecommendations({ products, cartIds, purchasedIds, allOrders, limit = MAX_RECOMMENDATIONS }) {
  const byId = new Map(products.map((p) => [p.id, p]))
  const categoriesOf = (ids) => new Set(ids.map((id) => byId.get(id)?.category).filter(Boolean))
  const inCart = new Set(cartIds)
  const boughtCategories = categoriesOf(purchasedIds)
  const cartCategories = categoriesOf(cartIds)
  const counts = popularity(allOrders)
  const byPop = byPopularity(counts)

  const candidates = products.filter((p) => !inCart.has(p.id))
  const score = (p) => Number(boughtCategories.has(p.category)) + Number(cartCategories.has(p.category))

  const scored = candidates
    .filter((p) => score(p) > 0)
    .sort((a, b) => score(b) - score(a) || byPop(a, b))
    .slice(0, limit)
  const chosen = new Set(scored.map((p) => p.id))
  const topUp = candidates
    .filter((p) => !chosen.has(p.id))
    .sort(byPop)
    .slice(0, limit - scored.length)
  return [...scored, ...topUp]
}
