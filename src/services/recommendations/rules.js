import { listProducts, getProduct } from '../catalog/index.js'

export const DEFAULT_LIMIT = 3

// Categories present in the cart, most-represented first (total quantity).
// Ties go to the category that comes first in the catalog.
export function rankCategories(cart) {
  const qtyByCategory = new Map()
  for (const { productId, qty } of cart) {
    const product = getProduct(productId)
    if (!product) continue
    qtyByCategory.set(product.category, (qtyByCategory.get(product.category) ?? 0) + qty)
  }
  const catalogOrder = [...new Set(listProducts().map((p) => p.category))]
  return [...qtyByCategory.keys()].sort(
    (a, b) => qtyByCategory.get(b) - qtyByCategory.get(a) || catalogOrder.indexOf(a) - catalogOrder.indexOf(b),
  )
}

// Products from the ranked categories that are not in the cart: highest-ranked category first, then catalog order.
export function candidates(cart) {
  const inCart = new Set(cart.map((l) => l.productId))
  const products = listProducts()
  return rankCategories(cart).flatMap((category) =>
    products.filter((p) => p.category === category && !inCart.has(p.id)),
  )
}
