// catalog-service public API. Other code imports from here only, never from ./products.js.
import { products } from './products.js'

// Shown when a product has no photo, or its photo fails to load. Path is relative to the site root.
export const PLACEHOLDER_IMAGE = 'images/products/placeholder.svg'

export const listProducts = () => products
export const getProduct = (id) => products.find((p) => p.id === id)
// Products to suggest on a product's page: same category first, then the rest of the catalog in list order,
// until there are at least `min`. Never includes the product itself. Unknown id gives [].
export const getRecommendations = (id, min = 3) => {
  const current = getProduct(id)
  if (!current) return []
  const others = products.filter((p) => p.id !== id)
  const same = others.filter((p) => p.category === current.category)
  const rest = others.filter((p) => p.category !== current.category)
  return [...same, ...rest.slice(0, Math.max(0, min - same.length))]
}
export const listCategories = () => [...new Set(products.map((p) => p.category))]
export const productImage = (product) => product?.image || PLACEHOLDER_IMAGE
export const productImageAlt = (product) => (product?.image && product.imageAlt) || ''
