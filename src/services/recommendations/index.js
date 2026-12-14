// recommendations-service public API. Other code imports from here only, never from ./recommendations.js.
import { getCurrentUser } from '../profile/index.js'
import { recommend, MAX_RECOMMENDATIONS } from './recommendations.js'

export { MAX_RECOMMENDATIONS }

// Recommendations for the signed-in user's cart. Only the user id is read from the profile.
// Recommendations are an extra: if anything goes wrong the caller gets no list, never an error.
export function getRecommendations(cart) {
  try {
    return recommend(cart, getCurrentUser().id)
  } catch {
    return []
  }
}
