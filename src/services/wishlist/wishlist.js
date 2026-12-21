import { getCurrentUser } from '../profile/index.js'
import { getProduct } from '../catalog/index.js'

// Wishlists are per browser and per user: a list of product ids in local storage. Prices are never stored.
const keyFor = () => `wishlist:${getCurrentUser().id}`

// Local storage can be missing or blocked (private mode); the wishlist then lives for the page only.
const storage = () => {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

const read = () => {
  try {
    const raw = JSON.parse(storage()?.getItem(keyFor()) ?? '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

const write = (list) => {
  try {
    storage()?.setItem(keyFor(), JSON.stringify(list))
  } catch {
    // Storage full or blocked: keep the in-memory list.
  }
}

// The signed-in user's saved product ids. Ids that are duplicated or not in the catalog are dropped
// from the list and from storage.
export function loadWishlist() {
  const stored = read()
  const list = [...new Set(stored)].filter((id) => getProduct(id))
  if (list.length !== stored.length) write(list)
  return list
}

// Saves the product, or removes it when it is already saved. An unknown product leaves the list unchanged.
export function toggleWishlist(list, productId) {
  if (list.includes(productId)) return removeFromWishlist(list, productId)
  if (!getProduct(productId)) return list
  const next = [...list, productId]
  write(next)
  return next
}

export function removeFromWishlist(list, productId) {
  if (!list.includes(productId)) return list
  const next = list.filter((id) => id !== productId)
  write(next)
  return next
}

export const wishlistCount = (list) => list.length
