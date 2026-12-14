import { listProducts } from '../catalog/index.js'
import { subtotal, FREE_SHIPPING_THRESHOLD } from '../pricing/index.js'

export const MAX_RECOMMENDATIONS = 3

// Product ids to suggest for a cart. Signals: categories of the cart items and the cart subtotal.
// Same-category products rank first; below the free shipping threshold, products that bring the
// cart over it come next; ties go to the lower price. Products already in the cart are skipped.
export function recommend(cart) {
  if (cart.length === 0) return []
  const products = listProducts()
  const inCart = new Set(cart.map((l) => l.productId))
  const categories = new Set(products.filter((p) => inCart.has(p.id)).map((p) => p.category))
  const gap = FREE_SHIPPING_THRESHOLD - subtotal(cart)
  const bridges = (p) => gap > 0 && p.price >= gap
  const rank = (p) => [categories.has(p.category) ? 0 : 1, bridges(p) ? 0 : 1, p.price, p.id]

  return products
    .filter((p) => !inCart.has(p.id))
    .sort((a, b) => {
      const ra = rank(a)
      const rb = rank(b)
      const i = ra.findIndex((v, k) => v !== rb[k])
      return i === -1 ? 0 : ra[i] - rb[i]
    })
    .slice(0, MAX_RECOMMENDATIONS)
    .map((p) => p.id)
}

// Only the first name is used. No signed-in user gives the plain heading.
export function recommendationHeading(firstName) {
  return firstName ? 'Picked for you, ' + firstName : 'Picked for you'
}
