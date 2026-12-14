import { listProducts } from '../catalog/index.js'
import { seedOrders } from './orders.js'

export const MAX_RECOMMENDATIONS = 3

const bump = (map, key, by = 1) => map.set(key, (map.get(key) ?? 0) + by)

// Up to `limit` products to suggest for a cart and a user id. Rules only, deterministic:
//   1. co-purchase: in how many of the user's past orders the product appeared with a cart item
//   2. category affinity: how often the user ordered from the product's category
//   3. popularity across all orders, so an empty cart with no history gets the popular items
//   4. product id, so equal scores always come out in the same order
// Products already in the cart are never returned. Only product ids and quantities are read.
export function recommend(cart, userId, { orders = seedOrders, products = listProducts(), limit = MAX_RECOMMENDATIONS } = {}) {
  const inCart = new Set(cart.map((l) => l.productId))
  const categoryOf = new Map(products.map((p) => [p.id, p.category]))
  const history = orders[userId] ?? []

  const coPurchase = new Map()
  const affinity = new Map()
  for (const order of history) {
    const ids = order.lines.map((l) => l.productId)
    const withCartItem = ids.some((id) => inCart.has(id))
    for (const id of ids) {
      bump(affinity, categoryOf.get(id))
      if (withCartItem && !inCart.has(id)) bump(coPurchase, id)
    }
  }

  const popularity = new Map()
  for (const userOrders of Object.values(orders)) {
    for (const order of userOrders) for (const l of order.lines) bump(popularity, l.productId, l.qty)
  }

  const score = (map, key) => map.get(key) ?? 0
  return products
    .filter((p) => !inCart.has(p.id))
    .sort(
      (a, b) =>
        score(coPurchase, b.id) - score(coPurchase, a.id) ||
        score(affinity, b.category) - score(affinity, a.category) ||
        score(popularity, b.id) - score(popularity, a.id) ||
        a.id - b.id,
    )
    .slice(0, limit)
}
