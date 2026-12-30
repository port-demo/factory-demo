// recommendations-service public API. Other code imports from here only, never from ./recommendations.js.
import { listProducts } from '../catalog/index.js'
import { getCurrentUser } from '../profile/index.js'
import { orders } from './orders.js'
import { recommend, DEFAULT_LIMIT } from './recommendations.js'

// Products to suggest for a cart: never one already in the cart, at most `limit`.
// userId defaults to the signed-in user. Only the id is used, never other profile fields.
export const getRecommendations = (userId, cart, limit = DEFAULT_LIMIT) =>
  recommend({ products: listProducts(), orders, userId: userId ?? getCurrentUser().id, cart, limit })
