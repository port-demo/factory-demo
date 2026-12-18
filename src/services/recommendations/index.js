// recommendations-service public API. Other code imports from here only, never from ./recommend.js.
import { listProducts } from '../catalog/index.js'
import { rank, DEFAULT_LIMIT } from './recommend.js'

// Up to `limit` products to suggest for this cart. Empty cart: none.
export const recommend = (cart, limit = DEFAULT_LIMIT) => rank(cart, listProducts(), limit)
