// catalog-service public API. Other code imports from here only, never from ./products.js.
import { products } from './products.js'

// Shown when a product has no photo, or its photo fails to load. Path is relative to the site root.
export const PLACEHOLDER_IMAGE = 'images/products/placeholder.svg'

export const listProducts = () => products
export const getProduct = (id) => products.find((p) => p.id === id)
export const listCategories = () => [...new Set(products.map((p) => p.category))]
// Colors a shopper can choose for a product. Empty when the product has no color options.
export const productColors = (product) => product?.colors ?? []
export const productImage = (product) => product?.image || PLACEHOLDER_IMAGE
export const productImageAlt = (product) => (product?.image && product.imageAlt) || ''
