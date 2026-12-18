// recommendations-service public API. Other code imports from here only.
import { listProducts, getProduct } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 3
export const CART_CATEGORY_SCORE = 2
export const HISTORY_CATEGORY_SCORE = 1

// Sample past orders keyed by user id. Product ids only: no name, email or address.
// They stand in for an order database.
const pastOrders = {
  u_1: [
    [3, 2], // Wireless Earbuds, Steel Water Bottle
    [8], // Yoga Mat
  ],
}

const categoriesOf = (productIds) =>
  new Set(productIds.map((id) => getProduct(id)?.category).filter(Boolean))

// Up to 3 in-stock products that are not in the cart, best first.
// Score: +2 for a category in the cart, +1 for a category in the user's past orders;
// popularity breaks ties. With no cart and no history, the most popular products.
export function getRecommendations(cart, userId) {
  const inCart = new Set(cart.map((l) => l.productId))
  const cartCategories = categoriesOf([...inCart])
  const historyCategories = categoriesOf((pastOrders[userId] ?? []).flat())
  const hasSignal = cartCategories.size > 0 || historyCategories.size > 0

  return listProducts()
    .filter((p) => p.inStock && !inCart.has(p.id))
    .map((product) => ({
      product,
      score:
        (cartCategories.has(product.category) ? CART_CATEGORY_SCORE : 0) +
        (historyCategories.has(product.category) ? HISTORY_CATEGORY_SCORE : 0),
    }))
    .filter(({ score }) => !hasSignal || score > 0)
    .sort((a, b) => b.score - a.score || b.product.popularity - a.product.popularity || a.product.id - b.product.id)
    .slice(0, MAX_RECOMMENDATIONS)
    .map(({ product }) => product)
}
