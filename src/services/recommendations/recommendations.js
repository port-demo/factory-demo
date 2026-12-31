import { listProducts } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 4

// Best sellers, most popular first. Used when no category rule matches.
export const POPULAR_PRODUCT_IDS = [3, 6, 2, 14, 1, 8, 11, 5]

const categoriesOf = (products, ids) => new Set(products.filter((p) => ids.has(p.id)).map((p) => p.category))

// cart: lines of { productId, qty }. purchasedIds: ids of products bought before.
// Rules: recommend products from the categories of cart items and of past purchases, never an item
// already in the cart or already bought. Cart categories rank above purchase-history categories;
// ties are broken by product id. If nothing qualifies, fall back to popular products.
export function recommend(cart, purchasedIds, limit = MAX_RECOMMENDATIONS) {
  const products = listProducts()
  const inCart = new Set(cart.map((l) => l.productId))
  const purchased = new Set(purchasedIds)
  const cartCategories = categoriesOf(products, inCart)
  const historyCategories = categoriesOf(products, purchased)

  const rank = (p) => (cartCategories.has(p.category) ? 0 : historyCategories.has(p.category) ? 1 : null)
  const candidates = products.filter((p) => !inCart.has(p.id) && !purchased.has(p.id))

  const matches = candidates
    .filter((p) => rank(p) !== null)
    .sort((a, b) => rank(a) - rank(b) || a.id - b.id)
  if (matches.length > 0) return matches.slice(0, limit)

  return POPULAR_PRODUCT_IDS.map((id) => candidates.find((p) => p.id === id))
    .filter(Boolean)
    .slice(0, limit)
}
