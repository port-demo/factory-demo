import { isInStock } from '../catalog/index.js'

export const DEFAULT_LIMIT = 3

// Pure and deterministic: the same cart and products always give the same result.
// Candidates are in-stock products that are not in the cart. Products sharing a category with a
// cart item come first, then the rest; each group is ordered by product id.
export function rank(cart, products, limit = DEFAULT_LIMIT) {
  if (!cart.length || limit <= 0) return []
  const inCart = new Set(cart.map((l) => l.productId))
  const cartCategories = new Set(products.filter((p) => inCart.has(p.id)).map((p) => p.category))
  const matches = (p) => (cartCategories.has(p.category) ? 0 : 1)
  return products
    .filter((p) => !inCart.has(p.id) && isInStock(p))
    .sort((a, b) => matches(a) - matches(b) || a.id - b.id)
    .slice(0, limit)
}
