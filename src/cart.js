import { products } from './data/products.js'

export const SHIPPING_FLAT = 7.99
export const FREE_SHIPPING_THRESHOLD = 75
export const MAX_RECOMMENDATIONS = 4

// Scale shared by cents-per-dollar and percent-of-full.
const SCALE = 100
const toCents = (n) => Math.round(n * SCALE)

export function lineItems(cart) {
  return cart.map(({ productId, qty }) => {
    const product = products.find((p) => p.id === productId)
    return { product, qty, total: product.price * qty }
  })
}

export function subtotal(cart) {
  return lineItems(cart).reduce((sum, l) => sum + l.total, 0)
}

// Cents-safe progress towards free shipping. Percent is clamped to 0-100.
export function freeShippingProgress(cart) {
  const thresholdCents = toCents(FREE_SHIPPING_THRESHOLD)
  const subtotalCents = toCents(subtotal(cart))
  const unlocked = subtotalCents >= thresholdCents
  return {
    remaining: Math.max(thresholdCents - subtotalCents, 0) / SCALE,
    percent: Math.min((subtotalCents / thresholdCents) * SCALE, SCALE),
    unlocked,
  }
}

export function shipping(cart) {
  return cart.length === 0 || freeShippingProgress(cart).unlocked ? 0 : SHIPPING_FLAT
}

export function total(cart) {
  return subtotal(cart) + shipping(cart)
}

export function addToCart(cart, productId) {
  const found = cart.find((l) => l.productId === productId)
  if (found) return cart.map((l) => (l.productId === productId ? { ...l, qty: l.qty + 1 } : l))
  return [...cart, { productId, qty: 1 }]
}

export function setQty(cart, productId, qty) {
  if (qty <= 0) return cart.filter((l) => l.productId !== productId)
  return cart.map((l) => (l.productId === productId ? { ...l, qty } : l))
}

// Products to suggest for a cart: same-category matches first (weighted by quantity,
// ties by id), topped up with featured products. Never includes items already in the cart.
export function recommendations(cart, limit = MAX_RECOMMENDATIONS) {
  const inCart = new Set(cart.map((l) => l.productId))
  const weight = {}
  for (const { product, qty } of lineItems(cart)) {
    weight[product.category] = (weight[product.category] ?? 0) + qty
  }
  const candidates = products.filter((p) => !inCart.has(p.id))
  const matches = candidates
    .filter((p) => weight[p.category] > 0)
    .sort((a, b) => weight[b.category] - weight[a.category] || a.id - b.id)
  const featured = candidates.filter((p) => p.featured && !matches.includes(p))
  return [...matches, ...featured].slice(0, limit)
}

export const money = (n) => `$${n.toFixed(2)}`
