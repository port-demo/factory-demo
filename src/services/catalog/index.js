// catalog-service public API. Other code imports from here only, never from ./products.js.
import { products } from './products.js'

// Shown when a product has no photo, or its photo fails to load. Path is relative to the site root.
export const PLACEHOLDER_IMAGE = 'images/products/placeholder.svg'

export const listProducts = () => products
export const getProduct = (id) => products.find((p) => p.id === id)
export const listCategories = () => [...new Set(products.map((p) => p.category))]
// Case-insensitive substring match on name and category. Surrounding spaces in the query are ignored; an empty query matches everything.
export const filterProducts = (items, query) => {
  const q = (query ?? '').trim().toLowerCase()
  if (!q) return items
  return items.filter((p) => `${p.name} ${p.category}`.toLowerCase().includes(q))
}
export const productImage = (product) => product?.image || PLACEHOLDER_IMAGE
export const productImageAlt = (product) => (product?.image && product.imageAlt) || ''
