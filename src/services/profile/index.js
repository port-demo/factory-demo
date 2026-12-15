// profile-service public API. Other code imports from here only, never from ./user.js.
import { user } from './user.js'

// The shop has one permanent signed-in user. When sign-in exists, this is where it goes.
export const getCurrentUser = () => user
