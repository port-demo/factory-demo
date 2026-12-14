import { getProduct, listProducts } from '../catalog/index.js'

export const MAX_SUGGESTIONS = 3

// Suggests catalog products from the categories already in the cart, never a product that is
// already in it. Categories with more items in the cart come first, then product id.
// The cart is a list of { productId, qty } lines; no user data is read.
export const suggestions = (cart, limit = MAX_SUGGESTIONS) => {
  const inCart = new Set(cart.map((l) => l.productId))
  const weight = {}
  for (const { productId, qty } of cart) {
    const product = getProduct(productId)
    if (product) weight[product.category] = (weight[product.category] ?? 0) + qty
  }
  return listProducts()
    .filter((p) => !inCart.has(p.id) && weight[p.category])
    .sort((a, b) => weight[b.category] - weight[a.category] || a.id - b.id)
    .slice(0, limit)
}
