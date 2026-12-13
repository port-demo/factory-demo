import { products } from './data/products.js'

export const SHIPPING_FLAT = 7.99
export const FREE_SHIPPING_THRESHOLD = 75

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

export const RECOMMENDATION_LIMIT = 4

// Fixed complementary categories: what pairs well with a category in the cart.
export const COMPLEMENTARY_CATEGORIES = {
  travel: ['kitchen', 'outdoor', 'audio'],
  kitchen: ['home', 'desk', 'travel'],
  audio: ['desk', 'travel', 'fitness'],
  desk: ['audio', 'kitchen', 'home'],
  fitness: ['kitchen', 'audio', 'outdoor'],
  outdoor: ['travel', 'fitness'],
  home: ['kitchen', 'desk'],
}

// Pure: up to `limit` products not in the cart. Order: same category as a cart
// item, then complementary category, then featured products as a fill-up.
export function recommendations(cart, limit = RECOMMENDATION_LIMIT) {
  const inCart = new Set(cart.map((l) => l.productId))
  const cartCategories = new Set(lineItems(cart).map((l) => l.product.category))
  const complementary = new Set(
    [...cartCategories].flatMap((c) => COMPLEMENTARY_CATEGORIES[c] ?? []),
  )
  const available = products.filter((p) => !inCart.has(p.id))
  const same = available.filter((p) => cartCategories.has(p.category))
  const related = available.filter((p) => !cartCategories.has(p.category) && complementary.has(p.category))
  const featured = available.filter((p) => p.featured && !same.includes(p) && !related.includes(p))
  return [...same, ...related, ...featured].slice(0, limit)
}

export const money = (n) => `$${n.toFixed(2)}`
