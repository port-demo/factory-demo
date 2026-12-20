// recommendation-service public API. Other code imports from here only.
import { listProducts } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 3

// Rule-based picks for the cart. Ranking: products in a favorite category, then products in the
// category of a cart item, then the rest. Each tier keeps catalog order.
// Products already in the cart are never returned. Reads only user.favoriteCategories: no
// contact details. Returns [] when there is nothing to recommend or when anything goes wrong,
// so the cart never breaks because of it.
export function recommend(cart, user) {
  try {
    const products = listProducts()
    const inCart = new Set(cart.map((l) => l.productId))
    const favorites = new Set(user?.favoriteCategories ?? [])
    const cartCategories = new Set(products.filter((p) => inCart.has(p.id)).map((p) => p.category))
    if (favorites.size === 0 && cartCategories.size === 0) return []

    const candidates = products.filter((p) => !inCart.has(p.id))
    const isFavorite = (p) => favorites.has(p.category)
    const isCartCategory = (p) => cartCategories.has(p.category)
    return [
      ...candidates.filter(isFavorite),
      ...candidates.filter((p) => !isFavorite(p) && isCartCategory(p)),
      ...candidates.filter((p) => !isFavorite(p) && !isCartCategory(p)),
    ].slice(0, MAX_RECOMMENDATIONS)
  } catch {
    return []
  }
}
