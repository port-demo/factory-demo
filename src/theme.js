// The shopper's Channukah mode choice, remembered in this browser.
// Storage can be missing or blocked (private mode, disabled cookies), so every access is guarded:
// the shop then loads with the mode off and the toggle still works for the visit.
export const THEME_KEY = 'port-shop:theme'
export const CHANNUKAH_THEME = 'channukah'

// Reading window.localStorage can itself throw, so it is looked up inside the try blocks.
const browserStorage = () => globalThis.localStorage

export function loadChannukahMode(getStorage = browserStorage) {
  try {
    return getStorage().getItem(THEME_KEY) === CHANNUKAH_THEME
  } catch {
    return false
  }
}

export function saveChannukahMode(on, getStorage = browserStorage) {
  try {
    if (on) getStorage().setItem(THEME_KEY, CHANNUKAH_THEME)
    else getStorage().removeItem(THEME_KEY)
  } catch {
    // Not remembered; the choice still applies until the page is closed.
  }
}
