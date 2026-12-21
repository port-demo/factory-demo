// recommendations-service public API. Other code imports from here only, never from ./rules.js.
import { candidates, DEFAULT_LIMIT } from './rules.js'

// Up to `limit` products to suggest for a cart (lines of { productId, qty }). Reads the cart only.
// An empty cart, or a cart whose categories are all fully in the cart, gives [].
export const recommend = (cart, limit = DEFAULT_LIMIT) => candidates(cart).slice(0, Math.max(0, limit))

export { DEFAULT_LIMIT }
