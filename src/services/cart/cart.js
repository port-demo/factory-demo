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

const seedCart = () => structuredClone(seedCarts[getCurrentUser().id] ?? [])

// The cart is kept in localStorage so every tab of the shop shares it.
// Storage can be missing or blocked (private mode, tests), so every access is guarded.
const storageKey = () => `port-shop:cart:${getCurrentUser().id}`
const getStorage = () => {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

const isLine = (l) => l && Number.isInteger(l.productId) && Number.isInteger(l.qty) && l.qty > 0 && getProduct(l.productId)

// The signed-in user's cart: what the shop last saved, else their seed cart.
export function loadCart() {
  try {
    const raw = getStorage()?.getItem(storageKey())
    if (raw != null) {
      const lines = JSON.parse(raw)
      if (Array.isArray(lines)) return lines.filter(isLine).map(({ productId, qty }) => ({ productId, qty }))
    }
  } catch {
    // unreadable stored cart: fall back to the seed cart
  }
  return seedCart()
}

// Saves the cart so other tabs see it. Does nothing when storage is unavailable.
export function saveCart(cart) {
  try {
    getStorage()?.setItem(storageKey(), JSON.stringify(cart))
  } catch {
    // storage full or blocked: the cart still works in this tab
  }
}

// Calls onChange(cart) when another tab changes the cart. Returns a function that stops listening.
// The browser fires 'storage' only in the other tabs, so a tab never hears its own saves.
export function subscribeCart(onChange) {
  if (typeof globalThis.addEventListener !== 'function') return () => {}
  const handler = (e) => {
    if (e.key === null || e.key === storageKey()) onChange(loadCart())
  }
  globalThis.addEventListener('storage', handler)
  return () => globalThis.removeEventListener('storage', handler)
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

export const itemCount = (cart) => cart.reduce((n, l) => n + l.qty, 0)
