import { listProducts, getProduct } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 3

// Related products for a cart: products from the same category as an item in the cart, never one
// already in the cart. Categories are taken in the order they first appear in the cart, products in
// catalog order. Unknown ids are ignored. Returns at most MAX_RECOMMENDATIONS products, possibly none.
export function relatedProducts(productIds) {
  const inCart = new Set(productIds)
  const categories = []
  for (const id of productIds) {
    const category = getProduct(id)?.category
    if (category && !categories.includes(category)) categories.push(category)
  }
  const candidates = listProducts().filter((p) => !inCart.has(p.id))
  return categories
    .flatMap((category) => candidates.filter((p) => p.category === category))
    .slice(0, MAX_RECOMMENDATIONS)
}
