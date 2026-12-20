// recommendation-service public API. Other code imports from here only, never from ./recommendation.js.
import { listProducts } from '../catalog/index.js'
import { getViewedProductIds } from '../profile/index.js'
import { recommend, MAX_RECOMMENDATIONS } from './recommendation.js'

export { MAX_RECOMMENDATIONS }

// Products to suggest for this cart and the signed-in user's viewed items. Pass viewedIds to use a
// list you already hold (so the UI can re-render when it changes); otherwise it is read from the profile.
export const getRecommendations = (cart, viewedIds = getViewedProductIds()) =>
  recommend(listProducts(), cart, viewedIds)
