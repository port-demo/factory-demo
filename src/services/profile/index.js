// profile-service public API. Other code imports from here only, never from ./user.js or ./orders.js.
import { user } from './user.js'
import { orders } from './orders.js'

// The shop has one permanent signed-in user. When sign-in exists, this is where it goes.
export const getCurrentUser = () => user

// Read-only order history of one user: [{ id, lines: [{ productId, qty }] }]. Unknown user: [].
export const getOrderHistory = (userId) => structuredClone(orders[userId] ?? [])

// How many of each product were ordered across all users: { [productId]: qty }. No user data.
export function getProductOrderCounts() {
  const counts = {}
  for (const userOrders of Object.values(orders))
    for (const order of userOrders)
      for (const { productId, qty } of order.lines) counts[productId] = (counts[productId] ?? 0) + qty
  return counts
}
