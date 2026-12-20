// profile-service public API. Other code imports from here only, never from ./user.js or ./history.js.
import { user } from './user.js'
import { readViewed, recordViewed } from './history.js'

// The shop has one permanent signed-in user. When sign-in exists, this is where it goes.
export const getCurrentUser = () => user

// Product ids the current user viewed, most recent first (at most 20). [] if storage is unavailable.
export const getViewedProductIds = () => readViewed(user.id)

// Remember that the current user viewed a product. Returns the updated list.
export const recordProductView = (productId) => recordViewed(user.id, productId)
