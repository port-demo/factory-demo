// recommendations-service public API. Other code imports from here only, never from ./recommendations.js.
import { listProducts } from '../catalog/index.js'
import { getCurrentUser } from '../profile/index.js'
import { ordersByUser } from './orders.js'
import { rankRecommendations, MAX_RECOMMENDATIONS } from './recommendations.js'

export { MAX_RECOMMENDATIONS }

// Up to MAX_RECOMMENDATIONS products for the signed-in user's cart (lines are { productId, qty }).
// Reads only the user id from the profile.
export function recommend(cart) {
  const { id } = getCurrentUser()
  return rankRecommendations({
    products: listProducts(),
    cartIds: cart.map((l) => l.productId),
    purchasedIds: (ordersByUser[id] ?? []).flat(),
    allOrders: Object.values(ordersByUser).flat(),
  })
}
