// recommendation-service public API. Other code imports from here only, never from ./recommend.js.
import { listProducts } from '../catalog/index.js'
import { getCurrentUser } from '../profile/index.js'
import { recommend as rank, DEFAULT_LIMIT } from './recommend.js'

// Viewed product ids per user id, kept in memory like the seed carts. Only ids are stored.
const viewsByUser = {}

const viewedBy = (userId) => viewsByUser[userId] ?? []

// Remember that the signed-in user viewed a product. Unknown ids are ignored.
export function recordView(productId) {
  if (!listProducts().some((p) => p.id === productId)) return
  const userId = getCurrentUser().id
  viewsByUser[userId] = [productId, ...viewedBy(userId).filter((id) => id !== productId)]
}

// Up to `limit` products for this cart and the signed-in user's viewed items, never ones in the cart.
export function recommend(cart, limit = DEFAULT_LIMIT) {
  return rank({ cart, viewedIds: viewedBy(getCurrentUser().id), products: listProducts(), limit })
}

// Test helper: forget all recorded views.
export const resetViews = () => {
  for (const k of Object.keys(viewsByUser)) delete viewsByUser[k]
}
