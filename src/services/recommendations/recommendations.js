// Pure ranking logic for recommendations. No imports: the service's index.js feeds it data.
export const MAX_RECOMMENDATIONS = 4

// How much one past or present signal adds to every product in the same category.
export const WEIGHT = { cart: 3, added: 2, viewed: 1 }

// products: the catalog. cart: lines of { productId, qty }. history: { viewed, added } product ids.
// popularity: (productId) => score, used to break ties and to fill the list when there are no signals.
export function recommend({ products, cart, history, popularity, limit = MAX_RECOMMENDATIONS }) {
  const byId = new Map(products.map((p) => [p.id, p]))
  const inCart = new Set(cart.map((l) => l.productId))

  const categoryScore = new Map()
  const signal = (ids, weight) => {
    for (const id of new Set(ids)) {
      const category = byId.get(id)?.category
      if (category) categoryScore.set(category, (categoryScore.get(category) ?? 0) + weight)
    }
  }
  signal(cart.map((l) => l.productId), WEIGHT.cart)
  signal(history.added, WEIGHT.added)
  signal(history.viewed, WEIGHT.viewed)

  return products
    .filter((p) => !inCart.has(p.id))
    .map((p) => ({ product: p, score: categoryScore.get(p.category) ?? 0 }))
    .sort((a, b) => b.score - a.score || popularity(b.product.id) - popularity(a.product.id) || a.product.id - b.product.id)
    .slice(0, limit)
    .map((r) => r.product)
}
