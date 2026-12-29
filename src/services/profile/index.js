// profile-service public API. Other code imports from here only, never from ./user.js or ./orders.js.
import { user } from './user.js'
import { ordersFor } from './orders.js'

// The shop has one permanent signed-in user. When sign-in exists, this is where it goes.
export const getCurrentUser = () => user

// The signed-in user's past orders: [{ id, lines: [{ productId, qty }] }]. Product ids only, no PII.
export const getOrderHistory = () => ordersFor(user.id)
