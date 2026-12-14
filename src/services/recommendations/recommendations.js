import { getProduct, listProducts } from '../catalog/index.js'

export const DEFAULT_LIMIT = 3

// Price differences in whole cents, so ties are exact and not at the mercy of floating point.
const cents = (dollars) => Math.round(dollars * 100)

// From `candidates`, the `limit` products most similar to `product`, never `product` itself.
// Products in the same category come first; if there are fewer than `limit` of them, the rest are filled
// from other categories. Within each group: closest price first, lower id on a tie.
export function pickSimilar(product, candidates, limit = DEFAULT_LIMIT) {
  const distance = (p) => Math.abs(cents(p.price) - cents(product.price))
  const sameCategory = (p) => (p.category === product.category ? 0 : 1)
  return candidates
    .filter((p) => p.id !== product.id)
    .sort((a, b) => sameCategory(a) - sameCategory(b) || distance(a) - distance(b) || a.id - b.id)
    .slice(0, Math.max(0, limit))
}

// Up to `limit` similar products for `productId`, computed from the catalog.
// Unknown id: an empty list.
export function listSimilarProducts(productId, limit = DEFAULT_LIMIT) {
  const product = getProduct(productId)
  return product ? pickSimilar(product, listProducts(), limit) : []
}
