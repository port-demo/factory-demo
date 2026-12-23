import { listProducts, getProduct } from '../catalog/index.js'
import { getCurrentUser } from '../profile/index.js'
import { seedOrders } from './orders.js'

// How many products are suggested at most.
export const MAX_RECOMMENDATIONS = 3
// Score a category gets per cart line, and per product in a past order of the user.
export const CART_WEIGHT = 3
export const ORDER_WEIGHT = 1

const byScoreThenId = (a, b) => b.score - a.score || a.product.id - b.product.id

// Category score: what is in the cart counts most, the user's past orders count less.
function categoryScores(cart, userOrders) {
  const scores = {}
  const add = (productId, weight) => {
    const product = getProduct(productId)
    if (product) scores[product.category] = (scores[product.category] ?? 0) + weight
  }
  for (const line of cart) add(line.productId, CART_WEIGHT)
  for (const order of userOrders) for (const id of order.productIds) add(id, ORDER_WEIGHT)
  return scores
}

// Number of times each product was ordered, over all stored orders.
function popularity(orders) {
  const counts = {}
  for (const userOrders of Object.values(orders)) {
    for (const order of userOrders) for (const id of order.productIds) counts[id] = (counts[id] ?? 0) + 1
  }
  return counts
}

// Up to MAX_RECOMMENDATIONS products, never one already in the cart:
// best category score first, then padded with the most ordered products. Ties go to the lower id.
export function recommend(cart, userId, orders = seedOrders) {
  const inCart = new Set(cart.map((l) => l.productId))
  const candidates = listProducts().filter((p) => !inCart.has(p.id))

  const scores = categoryScores(cart, orders[userId] ?? [])
  const matched = candidates
    .map((product) => ({ product, score: scores[product.category] ?? 0 }))
    .filter((c) => c.score > 0)
    .sort(byScoreThenId)
    .map((c) => c.product)
    .slice(0, MAX_RECOMMENDATIONS)

  const counts = popularity(orders)
  const popular = candidates
    .filter((p) => !matched.includes(p))
    .map((product) => ({ product, score: counts[product.id] ?? 0 }))
    .sort(byScoreThenId)
    .map((c) => c.product)

  return [...matched, ...popular].slice(0, MAX_RECOMMENDATIONS)
}

// Recommendations for the signed-in user's current cart.
export const recommendFor = (cart) => recommend(cart, getCurrentUser().id)
