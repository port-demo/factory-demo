// catalog-service public API. Other code imports from here only, never from ./products.js.
import { products } from './products.js'

// Shown when a product has no photo, or its photo fails to load. Path is relative to the site root.
export const PLACEHOLDER_IMAGE = 'images/products/placeholder.svg'

export const listProducts = () => products
export const getProduct = (id) => products.find((p) => p.id === id)
export const listCategories = () => [...new Set(products.map((p) => p.category))]

// Ids of the top `count` products by demo sales (sold), highest first. Ties go to the lowest id,
// so exactly `count` (or all, if fewer) are returned and the result is stable.
export const popularIds = (list = products, count = 3) =>
  [...list]
    .sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0) || a.id - b.id)
    .slice(0, count)
    .map((p) => p.id)
export const isPopular = (product) => popularIds().includes(product?.id)
export const productImage = (product) => product?.image || PLACEHOLDER_IMAGE
export const productImageAlt = (product) => (product?.image && product.imageAlt) || ''
