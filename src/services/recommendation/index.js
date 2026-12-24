// recommendation-service public API. Other code imports from here only, never from ./recommend.js.
import { listProducts } from '../catalog/index.js'
import { getCurrentUser } from '../profile/index.js'
import { recommend } from './recommend.js'

// Suggested products for a cart, for the signed-in user. Reads only the user id from the profile.
export const recommendForCart = (cart, userId = getCurrentUser().id) => recommend(cart, userId, listProducts())
