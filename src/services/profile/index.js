// profile-service public API. Other code imports from here only, never from ./user.js or ./history.js.
import { user } from './user.js'
import { createHistory } from './history.js'

// The shop has one permanent signed-in user. When sign-in exists, this is where it goes.
export const getCurrentUser = () => user

// The signed-in shopper's viewed and added-to-cart product ids, most recent first: { viewed, added }.
const history = () => createHistory(getCurrentUser().id)
export const getHistory = () => history().getHistory()
export const recordViewed = (productId) => history().recordViewed(productId)
export const recordAdded = (productId) => history().recordAdded(productId)
export const clearHistory = () => history().clearHistory()
