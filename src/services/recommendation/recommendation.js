import { listProducts, getProduct } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 3

// A category seen in past purchases counts more than one that is only in the cart right now.
const HISTORY_WEIGHT = 2
const CART_WEIGHT = 1

const categoriesOf = (productIds) =>
  new Set(productIds.map((id) => getProduct(id)?.category).filter(Boolean))

// Returns up to MAX_RECOMMENDATIONS catalog product ids, best first.
// cart: lines of { productId, qty }. purchaseHistory: product ids the shopper bought before.
// Products already in the cart are never returned, and a product that shares no category
// with the cart or the history is never eligible (no popular-items fallback).
// Ties keep catalog order. It throws on malformed input; callers decide how to degrade.
export function recommend(cart, purchaseHistory) {
  const inCart = new Set(cart.map((l) => l.productId))
  const historyCategories = categoriesOf(purchaseHistory)
  const cartCategories = categoriesOf([...inCart])

  return listProducts()
    .filter((p) => !inCart.has(p.id))
    .map((p, index) => ({
      id: p.id,
      index,
      score: (historyCategories.has(p.category) ? HISTORY_WEIGHT : 0) + (cartCategories.has(p.category) ? CART_WEIGHT : 0),
    }))
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, MAX_RECOMMENDATIONS)
    .map((c) => c.id)
}
