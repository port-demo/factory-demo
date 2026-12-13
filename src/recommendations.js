import { products } from './data/products.js'

export const RECOMMENDATION_LIMIT = 4

const byBestSeller = (a, b) => a.bestSellerRank - b.bestSellerRank

// Products to suggest for a cart, never including items already in it.
// Same-category products come first (ranked by matching cart categories, then
// best-seller rank); the rest is filled with best sellers. Empty cart: best sellers.
export function recommend(cart, limit = RECOMMENDATION_LIMIT, catalog = products) {
  const inCart = new Set(cart.map((l) => l.productId))
  const cartCategories = new Set(catalog.filter((p) => inCart.has(p.id)).map((p) => p.category))
  const candidates = catalog.filter((p) => !inCart.has(p.id))
  const matches = (p) => [...cartCategories].filter((c) => c === p.category).length

  const matched = candidates
    .filter((p) => matches(p) > 0)
    .sort((a, b) => matches(b) - matches(a) || byBestSeller(a, b))
  const rest = candidates.filter((p) => matches(p) === 0).sort(byBestSeller)
  return [...matched, ...rest].slice(0, limit)
}
