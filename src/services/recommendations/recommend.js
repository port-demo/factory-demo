import { listProducts, getProduct } from '../catalog/index.js'

// Most suggestions shown at once. Defined here once, used by the cart.
export const MAX_SUGGESTIONS = 3

// Suggest products from the categories of the items in the cart and from the preferred categories.
// - cart: lines of { productId, qty }
// - preferredCategories: saved category names (preferences only, no other profile data)
// Products already in the cart are never suggested. A product in both a cart category and a
// preferred category ranks first; ties go to the lower product id. An empty cart with no
// preferences gets no suggestions.
export function suggestProducts(cart, preferredCategories = [], limit = MAX_SUGGESTIONS) {
  const inCart = new Set(cart.map((l) => l.productId))
  const cartCategories = new Set(cart.map((l) => getProduct(l.productId)?.category).filter(Boolean))
  const preferred = new Set(preferredCategories)

  return listProducts()
    .filter((p) => !inCart.has(p.id))
    .map((p) => ({ product: p, score: Number(cartCategories.has(p.category)) + Number(preferred.has(p.category)) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.product.id - b.product.id)
    .slice(0, limit)
    .map(({ product }) => product)
}
