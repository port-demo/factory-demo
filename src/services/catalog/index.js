// catalog-service public API. Other code imports from here only, never from ./products.js.
import { products } from './products.js'
import { popularity } from './popularity.js'

// Shown when a product has no photo, or its photo fails to load. Path is relative to the site root.
export const PLACEHOLDER_IMAGE = 'images/products/placeholder.svg'

export const listProducts = () => products
export const getProduct = (id) => products.find((p) => p.id === id)
export const popularityOf = (id) => popularity[id] ?? 0
export const listPopularProducts = () => [...products].sort((a, b) => popularityOf(b.id) - popularityOf(a.id) || a.id - b.id)
export const listCategories = () => [...new Set(products.map((p) => p.category))]
export const productImage = (product) => product?.image || PLACEHOLDER_IMAGE
export const productImageAlt = (product) => (product?.image && product.imageAlt) || ''
