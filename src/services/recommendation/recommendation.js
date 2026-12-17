import { listProducts, getProduct } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 3

// The shop has no order history, so "popular" is a fixed ranking, most popular first.
// Products missing from this list rank after it, in catalog order.
export const POPULAR_PRODUCT_IDS = [3, 1, 2, 14, 11, 6, 8, 4, 16, 13, 10, 5, 9, 12, 7, 15]

const rank = (id) => {
  const i = POPULAR_PRODUCT_IDS.indexOf(id)
  return i === -1 ? POPULAR_PRODUCT_IDS.length : i
}

// Up to MAX_RECOMMENDATIONS products to suggest for a cart of { productId, qty } lines.
// Uses cart contents only: products in the cart's categories first, then popular products.
// Never suggests a product that is already in the cart.
export function recommend(cart) {
  const inCart = new Set(cart.map((l) => l.productId))
  const categories = new Set(cart.map((l) => getProduct(l.productId)?.category).filter(Boolean))
  const candidates = listProducts()
    .filter((p) => !inCart.has(p.id))
    .sort((a, b) => rank(a.id) - rank(b.id))
  const sameCategory = candidates.filter((p) => categories.has(p.category))
  const fill = candidates.filter((p) => !categories.has(p.category))
  return [...sameCategory, ...fill].slice(0, MAX_RECOMMENDATIONS)
}
