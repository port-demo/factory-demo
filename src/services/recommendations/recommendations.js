import { listProducts } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 4

// Recommend products for a cart. `cart` is a list of lines with a `productId`.
// Order: products in a category that is in the cart first, then the rest; each group by popularity (rank 1 first).
// Products already in the cart are never recommended. An empty cart gets the most popular products.
export function recommend(cart, limit = MAX_RECOMMENDATIONS) {
  const products = listProducts()
  const inCart = new Set(cart.map((line) => line.productId))
  const cartCategories = new Set(products.filter((p) => inCart.has(p.id)).map((p) => p.category))
  const sameCategory = (p) => (cartCategories.has(p.category) ? 0 : 1)
  return products
    .filter((p) => !inCart.has(p.id))
    .sort((a, b) => sameCategory(a) - sameCategory(b) || a.popularity - b.popularity)
    .slice(0, limit)
}
