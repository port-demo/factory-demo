import { getProduct, isAvailable } from '../catalog/index.js'

// The wishlist is a list of starred product ids, kept in this browser only. Ids are stored, never prices.
export const STORAGE_KEY = 'port-shop:wishlist'

const isProductId = (id) => Number.isInteger(id) && id > 0

// Turns stored text into a clean list of unique product ids. Anything unreadable or invalid gives [].
export function parseWishlist(raw) {
  if (typeof raw !== 'string') return []
  let data
  try {
    data = JSON.parse(raw)
  } catch {
    return []
  }
  if (!Array.isArray(data)) return []
  return [...new Set(data.filter(isProductId))]
}

const browserStorage = () => {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null // access can throw, for example when storage is blocked
  }
}

export function loadWishlist(storage = browserStorage()) {
  try {
    return parseWishlist(storage?.getItem(STORAGE_KEY))
  } catch {
    return []
  }
}

// Returns true when the list was saved. A full or blocked storage never breaks the shop.
export function saveWishlist(ids, storage = browserStorage()) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(ids))
    return true
  } catch {
    return false
  }
}

export const isWishlisted = (ids, productId) => ids.includes(productId)

// Stars a product, or unstars it when it is already starred. An invalid id leaves the list unchanged.
export function toggleWishlist(ids, productId) {
  if (!isProductId(productId)) return ids
  return ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId]
}

export const removeFromWishlist = (ids, productId) => ids.filter((id) => id !== productId)

// The wishlist as rows for display. `product` is undefined when it left the catalog; `available`
// is false then, and when the product is out of stock.
export const wishlistItems = (ids) =>
  ids.map((productId) => ({ productId, product: getProduct(productId), available: isAvailable(productId) }))
