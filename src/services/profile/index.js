// profile-service public API. Other code imports from here only, never from ./user.js or ./views.js.
import { user } from './user.js'
import { viewedIds, recordViewFor, resetViewedFor, MAX_VIEWED } from './views.js'

// The shop has one permanent signed-in user. When sign-in exists, this is where it goes.
export const getCurrentUser = () => user

export { MAX_VIEWED }

// Product ids the signed-in user has viewed, most recent first (at most MAX_VIEWED). Ids only, no PII.
export const getViewedIds = () => viewedIds(user.id)

// Records a product view and returns the updated list.
export const recordView = (productId) => recordViewFor(user.id, productId)

export const clearViewed = () => resetViewedFor(user.id)
