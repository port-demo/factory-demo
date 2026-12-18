import { listProducts, getProduct } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 3

// Products to suggest for a cart (lines are { productId, qty }). Uses cart contents and catalog data only.
// Score = number of cart lines in the product's category. Ties break by popularity rank (1 is best), then id.
// Products already in the cart are never returned. An empty cart gets the most popular products.
// `products` defaults to the catalog; it is a parameter so the rules can be tested with fixed data.
export function recommend(cart, limit = MAX_RECOMMENDATIONS, products = listProducts()) {
  const inCart = new Set(cart.map((l) => l.productId))
  const categoryScore = {}
  for (const { productId } of cart) {
    const category = getProduct(productId)?.category
    if (category) categoryScore[category] = (categoryScore[category] ?? 0) + 1
  }
  const score = (p) => categoryScore[p.category] ?? 0
  return products
    .filter((p) => !inCart.has(p.id))
    .sort((a, b) => score(b) - score(a) || a.popularity - b.popularity || a.id - b.id)
    .slice(0, Math.max(limit, 0))
}
