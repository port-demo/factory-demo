import { getProduct, listProducts } from '../catalog/index.js'

export const DEFAULT_LIMIT = 3

// Price differences in whole cents, so ties are exact and not at the mercy of floating point.
const cents = (dollars) => Math.round(dollars * 100)

// From `candidates`, the `limit` products in the same category as `product`, other than `product` itself,
// closest price first, lower id on a tie.
export function pickSimilar(product, candidates, limit = DEFAULT_LIMIT) {
  const distance = (p) => Math.abs(cents(p.price) - cents(product.price))
  return candidates
    .filter((p) => p.id !== product.id && p.category === product.category)
    .sort((a, b) => distance(a) - distance(b) || a.id - b.id)
    .slice(0, Math.max(0, limit))
}

// Up to `limit` similar products for `productId`, computed from the catalog.
// Unknown id, or no other product in the category: an empty list.
export function listSimilarProducts(productId, limit = DEFAULT_LIMIT) {
  const product = getProduct(productId)
  return product ? pickSimilar(product, listProducts(), limit) : []
}
