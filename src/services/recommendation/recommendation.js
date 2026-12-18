import { listProducts } from '../catalog/index.js'
import { getCurrentUser } from '../profile/index.js'
import { orderLinesFor, allOrderLines } from './orders.js'

export const DEFAULT_LIMIT = 3

// Score added when a product shares a category with something in the cart.
export const CART_CATEGORY_SCORE = 2
// Score added when a product is a past-order item or shares a category with one.
export const HISTORY_SCORE = 1

// Total quantity ordered per product id.
export function popularityOf(orderLines) {
  const popularity = new Map()
  for (const { productId, qty } of orderLines) popularity.set(productId, (popularity.get(productId) ?? 0) + qty)
  return popularity
}

// Pure ranking. Everything it needs is passed in, so it is easy to test.
// products: catalog products. cart and history: lines of { productId, qty }. popularity: Map of productId -> qty.
// Products in the cart are never returned. Products with no score are only used to fill up to the limit.
export function rankProducts({ products, cart, history, popularity, limit = DEFAULT_LIMIT }) {
  const byId = new Map(products.map((p) => [p.id, p]))
  const inCart = new Set(cart.map((l) => l.productId))
  const categoriesOf = (lines) => new Set(lines.map((l) => byId.get(l.productId)?.category).filter(Boolean))
  const cartCategories = categoriesOf(cart)
  const pastCategories = categoriesOf(history)
  const pastItems = new Set(history.map((l) => l.productId))
  const pop = (p) => popularity.get(p.id) ?? 0

  const score = (p) =>
    (cartCategories.has(p.category) ? CART_CATEGORY_SCORE : 0) +
    (pastItems.has(p.id) || pastCategories.has(p.category) ? HISTORY_SCORE : 0)

  const ranked = products
    .filter((p) => !inCart.has(p.id))
    .map((p) => ({ p, score: score(p) }))
    .sort((a, b) => b.score - a.score || pop(b.p) - pop(a.p) || a.p.id - b.p.id)

  // Scored products come first. The rest are already ordered by popularity, so they fill the gap.
  return ranked.slice(0, Math.max(limit, 0)).map((r) => r.p)
}

// The signed-in user's recommendations for a cart. Only the user id is read from the profile.
export function recommend(cart, limit = DEFAULT_LIMIT) {
  return rankProducts({
    products: listProducts(),
    cart,
    history: orderLinesFor(getCurrentUser().id),
    popularity: popularityOf(allOrderLines()),
    limit,
  })
}
