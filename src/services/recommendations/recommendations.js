import { listProducts, getProduct } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 3

// Shown for an empty cart, and used to fill up when too few products match. Catalog product ids, in display order.
export const FEATURED_IDS = [1, 3, 4] // Canvas Backpack, Wireless Earbuds, Desk Lamp

// Rule-based, from the cart contents only (no user data). A cart is a list of { productId, qty }.
// 1. Products in the same categories as the cart items, not already in the cart,
//    ordered by how many cart items share the category (most first), then by product id.
// 2. Fill up from the featured set, skipping products already in the cart or already chosen.
export function recommend(cart = []) {
  const inCart = new Set(cart.map((l) => l.productId))
  const categoryWeight = new Map()
  for (const { productId, qty } of cart) {
    const product = getProduct(productId)
    if (product) categoryWeight.set(product.category, (categoryWeight.get(product.category) ?? 0) + qty)
  }

  const matches = listProducts()
    .filter((p) => !inCart.has(p.id) && categoryWeight.has(p.category))
    .sort((a, b) => categoryWeight.get(b.category) - categoryWeight.get(a.category) || a.id - b.id)

  const chosen = matches.slice(0, MAX_RECOMMENDATIONS)
  for (const id of FEATURED_IDS) {
    if (chosen.length >= MAX_RECOMMENDATIONS) break
    const product = getProduct(id)
    if (product && !inCart.has(id) && !chosen.includes(product)) chosen.push(product)
  }
  return chosen
}
