// catalog-service public API. Other code imports from here only, never from ./products.js.
import { products } from './products.js'

// Shown when a product has no photo, or its photo fails to load. Path is relative to the site root.
export const PLACEHOLDER_IMAGE = 'images/products/placeholder.svg'

export const listProducts = () => products
export const getProduct = (id) => products.find((p) => p.id === id)
export const listCategories = () => [...new Set(products.map((p) => p.category))]
export const productImage = (product) => product?.image || PLACEHOLDER_IMAGE
export const productImageAlt = (product) => (product?.image && product.imageAlt) || ''

// Which categories go with a category in the cart.
const PAIRINGS = {
  Bags: ['Drinkware', 'Tech', 'Accessories'],
  Drinkware: ['Home', 'Bags', 'Fitness'],
  Audio: ['Tech', 'Fitness'],
  Home: ['Home', 'Drinkware', 'Stationery'],
  Stationery: ['Stationery', 'Tech', 'Home'],
  Apparel: ['Apparel', 'Fitness', 'Accessories'],
  Fitness: ['Drinkware', 'Apparel', 'Audio'],
  Tech: ['Audio', 'Stationery', 'Home'],
  Accessories: ['Apparel', 'Bags'],
}

// Up to `limit` products that go with the given ones, never one of them. A product scores 1 for each
// different given product whose category pairs with its own; ties go to the cheaper one, then the lower id.
// Products scoring 0 therefore fill any free slots, cheapest first. Unknown ids are ignored.
export function recommendProducts(productIds, limit = 3) {
  const owned = new Set(productIds.map(getProduct).filter(Boolean))
  if (owned.size === 0) return []
  const score = (candidate) => [...owned].filter((p) => PAIRINGS[p.category]?.includes(candidate.category)).length
  return products
    .filter((p) => !owned.has(p))
    .map((product) => ({ product, score: score(product) }))
    .sort((a, b) => b.score - a.score || a.product.price - b.product.price || a.product.id - b.product.id)
    .slice(0, limit)
    .map(({ product }) => product)
}
