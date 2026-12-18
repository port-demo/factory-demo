import { getCurrentUser } from '../profile/index.js'
import { getProduct, listProducts } from '../catalog/index.js'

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

// "Frequently Bought Together": a simple rule, not purchase data. The cheapest products priced
// strictly under UPSELL_PRICE_CAP that are not already in the cart. An empty cart gets none.
export const UPSELL_PRICE_CAP = 20
export const UPSELL_LIMIT = 3

export function upsellSuggestions(cart, limit = UPSELL_LIMIT) {
  if (cart.length === 0) return []
  const inCart = new Set(cart.map((l) => l.productId))
  return listProducts()
    .filter((p) => p.price < UPSELL_PRICE_CAP && !inCart.has(p.id))
    .sort((a, b) => a.price - b.price || a.id - b.id)
    .slice(0, limit)
}

export const itemCount = (cart) => cart.reduce((n, l) => n + l.qty, 0)
