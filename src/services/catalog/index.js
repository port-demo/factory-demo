// catalog-service public API. Other code imports from here only, never from ./products.js.
import { products } from './products.js'

// Shown when a product has no photo, or its photo fails to load. Path is relative to the site root.
export const PLACEHOLDER_IMAGE = 'images/products/placeholder.svg'

export const listProducts = () => products
export const getProduct = (id) => products.find((p) => p.id === id)
export const listCategories = () => [...new Set(products.map((p) => p.category))]
export const listCategoryCounts = () =>
  listCategories().map((category) => ({ category, count: products.filter((p) => p.category === category).length }))
// No types selected means no filter: every product.
export const filterProducts = (types = []) =>
  types.length === 0 ? products : products.filter((p) => types.includes(p.category))
// Turns a "Bags,Drinkware" link value into known categories, in catalog order. Unknown names are dropped.
export const parseCategories = (value = '') => {
  const wanted = String(value ?? '').split(',').map((s) => s.trim())
  return listCategories().filter((c) => wanted.includes(c))
}
export const productImage = (product) => product?.image || PLACEHOLDER_IMAGE
export const productImageAlt = (product) => (product?.image && product.imageAlt) || ''
