// Pure ranking logic. index.js feeds it the catalog, the mock orders and the signed-in user.

export const DEFAULT_LIMIT = 4

// Weights of the two signals. A cart item says more about what the shopper wants now than an old purchase.
const PURCHASE_CATEGORY_WEIGHT = 1
const CART_CATEGORY_WEIGHT = 2
const BOUGHT_TOGETHER_WEIGHT = 3

// How many times each product appears across all orders.
function popularity(orders) {
  const counts = new Map()
  for (const order of orders) for (const id of order.items) counts.set(id, (counts.get(id) ?? 0) + 1)
  return counts
}

// Most popular first. Ties go to the lower product id so the result is stable.
function byPopularity(products, counts) {
  return [...products].sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0) || a.id - b.id)
}

// Up to `limit` products that are not in the cart.
// - No order history for the user, or an empty cart: the most popular products.
// - Otherwise: products ranked by category match with past purchases and cart items, plus how often
//   they were bought in the same order as a cart item. Popular products fill any gap.
export function recommend({ products, orders, userId, cart, limit = DEFAULT_LIMIT }) {
  const inCart = new Set(cart.map((l) => l.productId))
  const candidates = products.filter((p) => !inCart.has(p.id))
  const counts = popularity(orders)
  const popular = byPopularity(candidates, counts)
  const history = orders.filter((o) => o.userId === userId)
  if (history.length === 0 || cart.length === 0) return popular.slice(0, limit)

  const categoryOf = new Map(products.map((p) => [p.id, p.category]))
  const affinity = new Map()
  const bump = (id, weight) => {
    const category = categoryOf.get(id)
    if (category) affinity.set(category, (affinity.get(category) ?? 0) + weight)
  }
  for (const order of history) for (const id of order.items) bump(id, PURCHASE_CATEGORY_WEIGHT)
  for (const line of cart) bump(line.productId, CART_CATEGORY_WEIGHT)

  const boughtTogether = (id) =>
    orders.filter((o) => o.items.includes(id) && o.items.some((other) => inCart.has(other))).length

  const scored = candidates
    .map((p) => ({ p, score: (affinity.get(p.category) ?? 0) + BOUGHT_TOGETHER_WEIGHT * boughtTogether(p.id) }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || (counts.get(b.p.id) ?? 0) - (counts.get(a.p.id) ?? 0) || a.p.id - b.p.id)
    .map((s) => s.p)

  const ranked = new Set(scored.map((p) => p.id))
  return [...scored, ...popular.filter((p) => !ranked.has(p.id))].slice(0, limit)
}
