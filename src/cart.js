import { products } from './data/products.js'
import pairings from './data/pairings.json' with { type: 'json' }

export const SHIPPING_FLAT = 7.99
export const FREE_SHIPPING_THRESHOLD = 75
export const MAX_PAIRED = 3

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

// "Frequently bought together": up to MAX_PAIRED curated pairings for a product,
// skipping unknown ids, the product itself and anything already in the cart.
export function pairedProducts(productId, cart) {
  const inCart = new Set(cart.map((l) => l.productId))
  return (pairings[productId] ?? [])
    .filter((id) => id !== productId && !inCart.has(id))
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean)
    .slice(0, MAX_PAIRED)
}

export const money = (n) => `$${n.toFixed(2)}`
