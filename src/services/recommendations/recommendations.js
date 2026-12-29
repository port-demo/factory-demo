import { listProducts, listPopularProducts } from '../catalog/index.js'

// Most suggestions the shop shows at once.
export const MAX_RECOMMENDATIONS = 3

// A category in the cart outweighs a category bought before, which outweighs the rest.
const IN_CART_CATEGORY = 100
const BOUGHT_BEFORE_CATEGORY = 10

const productIds = (lines) => lines.map((l) => l.productId)

function popularOutsideCart(cart, limit) {
  const inCart = new Set(productIds(cart))
  return listPopularProducts().filter((p) => !inCart.has(p.id)).slice(0, limit)
}

// cart: [{ productId, qty }]. orderHistory: [{ id, lines: [{ productId, qty }] }].
// Reads product ids only: never a name, email or address. Throws on malformed input.
export function recommend(cart, orderHistory, limit = MAX_RECOMMENDATIONS) {
  if (!Array.isArray(cart) || !Array.isArray(orderHistory)) throw new TypeError('cart and orderHistory must be arrays')
  const bought = orderHistory.flatMap((order) => productIds(order.lines))
  if (cart.length === 0 || bought.length === 0) return popularOutsideCart(cart, limit)

  const all = listProducts()
  const categoryOf = new Map(all.map((p) => [p.id, p.category]))
  const inCart = new Set(productIds(cart))
  const cartCategories = new Set([...inCart].map((id) => categoryOf.get(id)))
  const boughtCategories = new Set(bought.map((id) => categoryOf.get(id)))

  const popular = listPopularProducts().map((p) => p.id)
  const popularRank = (id) => (popular.includes(id) ? popular.indexOf(id) : popular.length + id)
  const score = (p) =>
    (cartCategories.has(p.category) ? IN_CART_CATEGORY : 0) + (boughtCategories.has(p.category) ? BOUGHT_BEFORE_CATEGORY : 0)

  return all
    .filter((p) => !inCart.has(p.id))
    .sort((a, b) => score(b) - score(a) || popularRank(a.id) - popularRank(b.id))
    .slice(0, limit)
}

// What the UI calls: any failure falls back to popular products, so the cart keeps working.
export function recommendWithFallback(cart, orderHistory, limit = MAX_RECOMMENDATIONS) {
  try {
    return recommend(cart, orderHistory, limit)
  } catch {
    return popularOutsideCart(Array.isArray(cart) ? cart : [], limit)
  }
}
