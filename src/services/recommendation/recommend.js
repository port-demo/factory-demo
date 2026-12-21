import { listProducts, getProduct, isAvailable } from '../catalog/index.js'

export const DEFAULT_LIMIT = 4
// Same category as something in the cart counts more than same category as something viewed.
const CART_WEIGHT = 2
const VIEWED_WEIGHT = 1

const categoriesOf = (ids) => new Set(ids.map((id) => getProduct(id)?.category).filter(Boolean))

// Rule-based recommendations from the cart lines ({ productId, qty }) and the viewed product ids.
// Rules: only products in a category of a cart item or a viewed product, never one already in the cart,
// never an unavailable one. Higher score first, ties by product id. Nothing to go on gives [].
export function recommend({ cartItems = [], viewedIds = [], limit = DEFAULT_LIMIT, products = listProducts() } = {}) {
  if (!(limit > 0)) return []
  const inCart = new Set(cartItems.map((l) => l.productId))
  const cartCategories = categoriesOf([...inCart])
  const viewedCategories = categoriesOf(viewedIds)

  return products
    .filter((p) => !inCart.has(p.id) && isAvailable(p))
    .map((p) => ({
      product: p,
      score: (cartCategories.has(p.category) ? CART_WEIGHT : 0) + (viewedCategories.has(p.category) ? VIEWED_WEIGHT : 0),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.product.id - b.product.id)
    .slice(0, limit)
    .map(({ product }) => product)
}
