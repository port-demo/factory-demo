// Pure ranking rules. No storage, no UI: everything comes in as arguments.

export const MAX_RECOMMENDATIONS = 3

// Fixed popularity order (product ids, most popular first). Breaks ties and fills the empty-state block.
export const POPULAR_IDS = [3, 6, 2, 1, 14, 11, 8, 4, 12, 5, 10, 13, 16, 9, 7, 15]

// How much one signal in a category adds to the score of that category's products.
export const WEIGHTS = { cart: 3, bought: 2, viewed: 1 }

const popularity = (id) => {
  const i = POPULAR_IDS.indexOf(id)
  return i === -1 ? POPULAR_IDS.length : i
}

// products: [{ id, category }]. cart: [{ productId, qty }]. history: [{ type: 'viewed' | 'bought', productId }].
// Returns up to MAX_RECOMMENDATIONS products: never one already in the cart, highest category score first,
// ties broken by popularity. With no signals the score is 0 for all, so the result is the popular items.
export function rank(products, cart, history) {
  const inCart = new Set(cart.map((l) => l.productId))
  const categoryOf = new Map(products.map((p) => [p.id, p.category]))
  const score = new Map()
  const bump = (productId, weight) => {
    const category = categoryOf.get(productId)
    if (category) score.set(category, (score.get(category) ?? 0) + weight)
  }
  for (const line of cart) bump(line.productId, WEIGHTS.cart)
  for (const event of history) bump(event.productId, WEIGHTS[event.type] ?? 0)

  return products
    .filter((p) => !inCart.has(p.id))
    .sort((a, b) => (score.get(b.category) ?? 0) - (score.get(a.category) ?? 0) || popularity(a.id) - popularity(b.id) || a.id - b.id)
    .slice(0, MAX_RECOMMENDATIONS)
}
