// profile-service public API. Other code imports from here only, never from ./user.js.
import { user } from './user.js'

// The shop has one permanent signed-in user. When sign-in exists, this is where it goes.
export const getCurrentUser = () => user

// Product categories the user prefers; [] when there is no profile (guest). The only profile field used for personalization.
export const getPreferredCategories = () => user?.preferredCategories ?? []
