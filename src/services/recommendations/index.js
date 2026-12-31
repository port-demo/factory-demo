// recommendations-service public API. Other code imports from here only, never from ./recommendations.js.
import { getCurrentUser } from '../profile/index.js'
import { recommend } from './recommendations.js'
import { sampleHistory } from './sample-history.js'

export { MAX_RECOMMENDATIONS } from './recommendations.js'

// Ids of the products the signed-in user bought before.
export const getPurchaseHistory = () => [...(sampleHistory[getCurrentUser().id] ?? [])]

// Up to 4 products for the signed-in user and their current cart.
export const recommendForCart = (cart) => recommend(cart, getPurchaseHistory())

export { recommend }
