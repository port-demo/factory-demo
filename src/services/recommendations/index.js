// recommendations-service public API. Other code imports from here only, never from ./rules.js or ./history.js.
import { listProducts, getProduct } from '../catalog/index.js'
import { getCurrentUser } from '../profile/index.js'
import { rank } from './rules.js'
import { readHistory, appendEvent, clearHistory as clearUserHistory } from './history.js'

// Up to 3 products to suggest for this cart and the signed-in user's history. The cart is never blocked:
// if the history cannot be read, the cart alone (or the popular items) decides.
export function recommend(cart) {
  let history = []
  try {
    history = readHistory(getCurrentUser().id)
  } catch {
    history = []
  }
  return rank(listProducts(), cart, history)
}

// type is 'viewed' or 'bought'. An unknown product or type is ignored.
export function recordEvent(type, productId) {
  if (!getProduct(productId)) return
  appendEvent(getCurrentUser().id, type, productId)
}

export const clearHistory = () => clearUserHistory(getCurrentUser().id)
