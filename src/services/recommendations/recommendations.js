// Pure ranking rules. No storage, no user lookup: callers pass everything in.

export const DEFAULT_LIMIT = 3

// products: the catalog in display order. cart: lines of { productId, qty }.
// views: { [productId]: number of views }. Returns up to `limit` products.
//
// Rank: a category in the cart beats a category only viewed, which beats everything else (the fallback).
// Ties go to the most viewed product, then catalog order. Products already in the cart are never returned.
export function rank(products, cart, views, limit = DEFAULT_LIMIT) {
  const inCart = new Set(cart.map((l) => l.productId))
  const byId = new Map(products.map((p) => [p.id, p]))
  const cartCategories = new Set(cart.map((l) => byId.get(l.productId)?.category).filter(Boolean))
  const viewedCategories = new Set(
    Object.keys(views)
      .filter((id) => views[id] > 0)
      .map((id) => byId.get(Number(id))?.category)
      .filter(Boolean),
  )
  const viewCount = (p) => views[p.id] ?? 0
  const tier = (p) => (cartCategories.has(p.category) ? 2 : viewedCategories.has(p.category) ? 1 : 0)

  return products
    .map((product, order) => ({ product, order }))
    .filter(({ product }) => !inCart.has(product.id))
    .sort((a, b) => tier(b.product) - tier(a.product) || viewCount(b.product) - viewCount(a.product) || a.order - b.order)
    .slice(0, Math.max(0, limit))
    .map(({ product }) => product)
}

// Reads a stored views value. Anything that is not a plain { productId: positive integer } object is dropped.
export function parseViews(raw) {
  try {
    const data = JSON.parse(raw)
    if (data === null || typeof data !== 'object' || Array.isArray(data)) return {}
    return Object.fromEntries(
      Object.entries(data).filter(([id, n]) => /^\d+$/.test(id) && Number.isInteger(n) && n > 0),
    )
  } catch {
    return {}
  }
}
