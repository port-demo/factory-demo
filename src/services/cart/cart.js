import { getCurrentUser } from '../profile/index.js'
import { getProduct } from '../catalog/index.js'

// Carts are per user. The seed carts stand in for a cart database.
// Lines are { productId, qty }.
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

// An unknown product leaves the cart unchanged.
export function addToCart(cart, productId) {
  if (!getProduct(productId)) return cart
  const found = cart.find((l) => l.productId === productId)
  if (found) return cart.map((l) => (l.productId === productId ? { ...l, qty: l.qty + 1 } : l))
  return [...cart, { productId, qty: 1 }]
}

export function setQty(cart, productId, qty) {
  if (qty <= 0) return cart.filter((l) => l.productId !== productId)
  return cart.map((l) => (l.productId === productId ? { ...l, qty } : l))
}

// Empties the signed-in user's cart, including the stored one, and returns the empty cart.
export function clearCart() {
  seedCarts[getCurrentUser().id] = []
  return []
}

export const itemCount = (cart) => cart.reduce((n, l) => n + l.qty, 0)
