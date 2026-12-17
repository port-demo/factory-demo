// catalog-service public API. Other code imports from here only, never from ./products.js.
import { products } from './products.js'

// Shown when a product has no photo, or its photo fails to load. Path is relative to the site root.
export const PLACEHOLDER_IMAGE = 'images/products/placeholder.svg'

export const listProducts = () => products
export const getProduct = (id) => products.find((p) => p.id === id)
export const listCategories = () => [...new Set(products.map((p) => p.category))]
export const productImage = (product) => product?.image || PLACEHOLDER_IMAGE
export const productImageAlt = (product) => (product?.image && product.imageAlt) || ''


// Case-insensitive match on name and category. Min/max are inclusive and optional; min above max matches nothing.
export const searchProducts = ({ query = '', category = '', minPrice = null, maxPrice = null } = {}) => {
  const q = query.trim().toLowerCase()
  return products.filter(
    (p) =>
      (!q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) &&
      (!category || p.category === category) &&
      (minPrice == null || p.price >= minPrice) &&
      (maxPrice == null || p.price <= maxPrice),
  )
}

// Catalog filters <-> URL query string (?q=mug&category=Drinkware&min=10&max=20). Invalid values are ignored.
export const EMPTY_FILTERS = { query: '', category: '', minPrice: '', maxPrice: '' }

const toPrice = (value) => {
  if (value == null || String(value).trim() === '') return null
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : null
}

export const parseFilters = (search = '') => {
  const params = new URLSearchParams(search)
  const category = params.get('category') ?? ''
  const price = (key) => (toPrice(params.get(key)) == null ? '' : params.get(key).trim())
  return {
    query: params.get('q') ?? '',
    category: listCategories().includes(category) ? category : '',
    minPrice: price('min'),
    maxPrice: price('max'),
  }
}

export const filtersToSearch = ({ query, category, minPrice, maxPrice }) => {
  const params = new URLSearchParams()
  if (query.trim()) params.set('q', query)
  if (category) params.set('category', category)
  if (toPrice(minPrice) != null) params.set('min', String(minPrice).trim())
  if (toPrice(maxPrice) != null) params.set('max', String(maxPrice).trim())
  const s = params.toString()
  return s ? '?' + s : ''
}

export const applyFilters = (filters) =>
  searchProducts({
    query: filters.query,
    category: filters.category,
    minPrice: toPrice(filters.minPrice),
    maxPrice: toPrice(filters.maxPrice),
  })
