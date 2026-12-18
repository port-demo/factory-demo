import { listProducts, getProduct } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 3
export const CART_CATEGORY_SCORE = 2
export const HISTORY_CATEGORY_SCORE = 1

const categoriesOf = (productIds) =>
  new Set(productIds.map((id) => getProduct(id)?.category).filter(Boolean))

// cart: lines { productId, qty }. history: product ids the user added before.
// Returns products, best first. Never includes a product already in the cart.
export function recommend(cart, history, limit = MAX_RECOMMENDATIONS) {
  const inCart = new Set(cart.map((l) => l.productId))
  const cartCategories = categoriesOf([...inCart])
  const historyCategories = categoriesOf(history)

  return listProducts()
    .filter((p) => !inCart.has(p.id))
    .map((product) => ({
      product,
      score:
        (cartCategories.has(product.category) ? CART_CATEGORY_SCORE : 0) +
        (historyCategories.has(product.category) ? HISTORY_CATEGORY_SCORE : 0),
    }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.product.id - b.product.id)
    .slice(0, Math.max(0, limit))
    .map((r) => r.product)
}
