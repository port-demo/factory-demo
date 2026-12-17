// catalog-service public API. Other code imports from here only, never from ./products.js.
import { products } from './products.js'

// Shown when a product has no photo, or its photo fails to load. Path is relative to the site root.
export const PLACEHOLDER_IMAGE = 'images/products/placeholder.svg'

export const listProducts = () => products
export const getProduct = (id) => products.find((p) => p.id === id)
export const listCategories = () => [...new Set(products.map((p) => p.category))]

// Products from any of the given categories, skipping excluded product ids, in catalog order.
export const MAX_RECOMMENDATIONS = 3
export const listRecommendations = (categories, excludeIds = [], limit = MAX_RECOMMENDATIONS) =>
  products.filter((p) => categories.includes(p.category) && !excludeIds.includes(p.id)).slice(0, limit)
export const productImage = (product) => product?.image || PLACEHOLDER_IMAGE
export const productImageAlt = (product) => (product?.image && product.imageAlt) || ''
