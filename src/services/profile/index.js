// profile-service public API. Other code imports from here only, never from ./user.js.
import { user, preferences } from './user.js'

// The shop has one permanent signed-in user. When sign-in exists, this is where it goes.
export const getCurrentUser = () => user

// Saved preferences only (never email or address). Returns a copy.
export const getPreferredCategories = () => [...preferences.categories]

// Replaces the saved preferred categories. Ignores anything that is not a non-empty string
// and removes duplicates. Returns the saved list.
export function setPreferredCategories(categories) {
  preferences.categories = [...new Set((categories ?? []).filter((c) => typeof c === 'string' && c))]
  return getPreferredCategories()
}
