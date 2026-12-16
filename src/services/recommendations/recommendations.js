import { listProducts } from '../catalog/index.js'
import { getPreferences } from '../profile/index.js'

export const DEFAULT_LIMIT = 4
export const CART_CATEGORY_SCORE = 2
export const PREFERRED_CATEGORY_SCORE = 1

const byNewest = (a, b) => b.addedAt.localeCompare(a.addedAt) || b.id - a.id

// Up to `limit` products the shopper has not added yet, best first.
// A product scores +2 for a category in the cart and +1 for a saved preferred category.
// Ties go to the newest product. An empty cart ignores preferences and shows the newest products.
// cart lines are { productId, qty }; preferences is { categories: string[] }.
export function recommend(cart, preferences = getPreferences(), limit = DEFAULT_LIMIT) {
  const products = listProducts()
  const inCart = new Set(cart.map((l) => l.productId))
  const candidates = products.filter((p) => !inCart.has(p.id))
  if (cart.length === 0) return [...candidates].sort(byNewest).slice(0, limit)

  const cartCategories = new Set(products.filter((p) => inCart.has(p.id)).map((p) => p.category))
  const preferred = new Set(preferences?.categories ?? [])
  const score = (p) =>
    (cartCategories.has(p.category) ? CART_CATEGORY_SCORE : 0) + (preferred.has(p.category) ? PREFERRED_CATEGORY_SCORE : 0)
  return [...candidates].sort((a, b) => score(b) - score(a) || byNewest(a, b)).slice(0, limit)
}
