// profile-service public API. Other code imports from here only, never from ./user.js.
import { user, purchaseHistory } from './user.js'

// The shop has one permanent signed-in user. When sign-in exists, this is where it goes.
export const getCurrentUser = () => user

// Product ids the signed-in user has bought before. Ids only, no contact details.
export const getPurchasedProductIds = () => [...(purchaseHistory[user.id] ?? [])]
