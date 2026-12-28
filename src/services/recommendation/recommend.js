import { listProducts as defaultListProducts } from '../catalog/index.js'
import { getCurrentUser } from '../profile/index.js'

export const MAX_SUGGESTIONS = 3

// Category -> categories whose products go well with it. Nothing here is learned or stored.
export const RELATED_CATEGORIES = {
  Bags: ['Apparel', 'Accessories', 'Drinkware', 'Stationery'],
  Drinkware: ['Home', 'Bags', 'Stationery', 'Fitness'],
  Audio: ['Tech', 'Accessories', 'Fitness'],
  Home: ['Drinkware', 'Stationery', 'Tech'],
  Stationery: ['Drinkware', 'Tech', 'Bags'],
  Apparel: ['Accessories', 'Fitness', 'Bags'],
  Fitness: ['Apparel', 'Drinkware', 'Audio'],
  Tech: ['Audio', 'Stationery', 'Home'],
  Accessories: ['Apparel', 'Bags', 'Audio'],
}

// Shown when nothing related can be suggested. Product ids, best first.
export const POPULAR_IDS = [3, 2, 14, 1, 6, 11]

// Stable per-user order for products that are equally related: the same user always sees the same list.
const tieBreak = (userId, productId) => {
  let h = 0
  for (const ch of `${userId}:${productId}`) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

// Popular products that are not already in the cart.
export function popularProducts(cart, listProducts = defaultListProducts) {
  const inCart = new Set(cart.map((l) => l.productId))
  const byId = new Map(listProducts().map((p) => [p.id, p]))
  return POPULAR_IDS.map((id) => byId.get(id)).filter((p) => p && !inCart.has(p.id)).slice(0, MAX_SUGGESTIONS)
}

// Up to 3 products related to the categories in the cart, none already in it.
// Only the user id is used (to keep the order stable per user). Falls back to popular products.
export function recommend(cart, userId, listProducts = defaultListProducts) {
  const products = listProducts()
  const inCart = new Set(cart.map((l) => l.productId))
  const cartCategories = new Set(products.filter((p) => inCart.has(p.id)).map((p) => p.category))
  const score = (p) => [...cartCategories].filter((c) => RELATED_CATEGORIES[c]?.includes(p.category)).length

  const related = products
    .filter((p) => !inCart.has(p.id) && score(p) > 0)
    .sort((a, b) => score(b) - score(a) || tieBreak(userId, a.id) - tieBreak(userId, b.id))
    .slice(0, MAX_SUGGESTIONS)

  return related.length > 0 ? related : popularProducts(cart, listProducts)
}

// What the cart panel shows. Never throws: if recommending fails, popular products are shown instead.
export function suggestionsFor(cart, { recommender = recommend, listProducts = defaultListProducts } = {}) {
  try {
    return recommender(cart, getCurrentUser().id, listProducts)
  } catch {
    try {
      return popularProducts(cart, listProducts)
    } catch {
      return []
    }
  }
}
