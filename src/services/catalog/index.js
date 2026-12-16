// catalog-service public API. Other code imports from here only, never from ./products.js.
import { products } from './products.js'

// Shown when a product has no photo, or its photo fails to load. Path is relative to the site root.
export const PLACEHOLDER_IMAGE = 'images/products/placeholder.svg'

export const listProducts = () => products
export const getProduct = (id) => products.find((p) => p.id === id)
export const listCategories = () => [...new Set(products.map((p) => p.category))]
export const RECOMMENDATION_LIMIT = 3

// Products from the same categories as the given cart products, in catalog order,
// excluding products already in the cart. Uses cart contents only, no profile data.
export const recommendProducts = (cartProductIds, limit = RECOMMENDATION_LIMIT) => {
  const inCart = new Set(cartProductIds)
  const categories = new Set(products.filter((p) => inCart.has(p.id)).map((p) => p.category))
  return products.filter((p) => categories.has(p.category) && !inCart.has(p.id)).slice(0, Math.max(0, limit))
}

export const productImage = (product) => product?.image || PLACEHOLDER_IMAGE
export const productImageAlt = (product) => (product?.image && product.imageAlt) || ''
