import { listProducts, getProduct } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 4

// Up to MAX_RECOMMENDATIONS in-stock products in the same category as a cart item, in catalog order,
// never a product already in the cart. Uses only cart product ids, categories and stock: no personal data.
export function recommend(cart = [], limit = MAX_RECOMMENDATIONS) {
  const inCart = new Set(cart.map((line) => line.productId))
  const categories = new Set(cart.map((line) => getProduct(line.productId)?.category).filter(Boolean))
  return listProducts()
    .filter((p) => categories.has(p.category) && !inCart.has(p.id) && p.inStock !== false)
    .slice(0, limit)
}
