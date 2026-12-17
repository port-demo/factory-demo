import { listProducts } from '../catalog/index.js'

// Max products in the "Recommended for you" section.
export const MAX_RECOMMENDATIONS = 3
// Score for a product in the same category as an item in the cart.
export const CART_CATEGORY_SCORE = 2
// Score for a product in one of the user's saved preferred categories.
export const PREFERENCE_SCORE = 1

// Rule-based recommendations, computed from the cart and the user's saved preferredCategories only.
// Pure: no I/O, no logging, nothing leaves the caller. A guest or a user without preferences is fine (user may be undefined).
// Excludes products already in the cart and out-of-stock products. Highest score first; ties go to the most
// popular product (lowest popularity rank). A score of 0 still qualifies, so popular in-stock items are the fallback.
export function recommend(cart, user) {
  const products = listProducts()
  const inCart = new Set(cart.map((l) => l.productId))
  const cartCategories = new Set(products.filter((p) => inCart.has(p.id)).map((p) => p.category))
  const preferred = new Set(user?.preferredCategories ?? [])

  const score = (p) => (cartCategories.has(p.category) ? CART_CATEGORY_SCORE : 0) + (preferred.has(p.category) ? PREFERENCE_SCORE : 0)

  return products
    .filter((p) => p.inStock && !inCart.has(p.id))
    .map((p) => ({ product: p, score: score(p) }))
    .sort((a, b) => b.score - a.score || a.product.popularity - b.product.popularity)
    .slice(0, MAX_RECOMMENDATIONS)
    .map(({ product }) => product)
}
