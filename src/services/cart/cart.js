import { getCurrentUser } from '../profile/index.js'
import { getProduct, productColors } from '../catalog/index.js'

// Carts are per user. The seed carts stand in for a cart database.
// Lines are { productId, color?, qty }. color is only set for products that offer colors.
const seedCarts = {
  u_1: [
    { productId: 6, qty: 1 }, // Ceramic Mug
    { productId: 5, qty: 2 }, // Notebook 3-Pack
  ],
}

// The signed-in user's cart.
export function loadCart() {
  return structuredClone(seedCarts[getCurrentUser().id] ?? [])
}

// A line is one product in one color, so both must match.
const isLine = (l, productId, color) => l.productId === productId && l.color === color

// An unknown product, or a color the product does not offer, leaves the cart unchanged.
// A product with colors but no color given gets its first color.
export function addToCart(cart, productId, color) {
  const product = getProduct(productId)
  if (!product) return cart
  const colors = productColors(product)
  const chosen = colors.length > 0 ? (color ?? colors[0]) : undefined
  if (chosen !== undefined && !colors.includes(chosen)) return cart
  if (chosen === undefined && color !== undefined) return cart
  if (cart.some((l) => isLine(l, productId, chosen))) {
    return cart.map((l) => (isLine(l, productId, chosen) ? { ...l, qty: l.qty + 1 } : l))
  }
  return [...cart, chosen === undefined ? { productId, qty: 1 } : { productId, color: chosen, qty: 1 }]
}

export function setQty(cart, productId, color, qty) {
  if (qty <= 0) return cart.filter((l) => !isLine(l, productId, color))
  return cart.map((l) => (isLine(l, productId, color) ? { ...l, qty } : l))
}

export const itemCount = (cart) => cart.reduce((n, l) => n + l.qty, 0)
