import { listProducts, getProduct } from '../catalog/index.js'
import { getCurrentUser } from '../profile/index.js'

export const MAX_RECOMMENDATIONS = 4

// Same category scores higher than a complementary one.
const SAME_CATEGORY = 2
const COMPLEMENTARY = 1

// What goes with what. Static rules: no model, no purchase history.
const COMPLEMENTS = {
  Bags: ['Apparel', 'Accessories', 'Tech'],
  Drinkware: ['Stationery', 'Home', 'Fitness'],
  Audio: ['Tech', 'Fitness', 'Accessories'],
  Home: ['Stationery', 'Drinkware', 'Tech'],
  Stationery: ['Drinkware', 'Tech', 'Home'],
  Apparel: ['Accessories', 'Fitness', 'Bags'],
  Fitness: ['Apparel', 'Drinkware', 'Audio'],
  Tech: ['Audio', 'Stationery', 'Home'],
  Accessories: ['Apparel', 'Bags', 'Audio'],
}

// Shown when there is nothing to personalise on. The shop keeps no sales data, so this is a fixed list.
const POPULAR_IDS = [3, 2, 6, 14, 1, 11, 8, 5]

// FNV-1a. Turns profile text into a number, in memory only. The text is never kept or logged.
function hash(text) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

// Profile info (name, address, email) breaks ties between equally relevant products,
// so different shoppers see different picks. It never adds or removes a product.
const profileSeed = (user) => [user?.name, user?.address, user?.email].filter(Boolean).join('|')

const cartProductIds = (cart) => new Set(cart.map((l) => l.productId))

function popular(cart) {
  const inCart = cartProductIds(cart)
  const ordered = [...POPULAR_IDS.map(getProduct), ...listProducts()]
  const seen = new Set()
  return ordered.filter((p) => {
    if (!p || inCart.has(p.id) || seen.has(p.id)) return false
    seen.add(p.id)
    return true
  }).slice(0, MAX_RECOMMENDATIONS)
}

function personalised(cart, user) {
  const inCart = cartProductIds(cart)
  const weight = {}
  for (const line of cart) {
    const product = getProduct(line.productId)
    if (product) weight[product.category] = (weight[product.category] ?? 0) + 1
  }
  const seed = profileSeed(user)
  return listProducts()
    .filter((p) => !inCart.has(p.id))
    .map((p) => {
      let score = (weight[p.category] ?? 0) * SAME_CATEGORY
      for (const [category, w] of Object.entries(weight)) {
        if (COMPLEMENTS[category]?.includes(p.category)) score += w * COMPLEMENTARY
      }
      return { product: p, score, tie: hash(`${seed}|${p.id}`) }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.tie - b.tie || a.product.id - b.product.id)
    .slice(0, MAX_RECOMMENDATIONS)
    .map((x) => x.product)
}

// Up to 4 products to suggest for a cart (lines of { productId, qty }), never one already in it.
// Returns { products, popular }: popular is true when it fell back to popular items
// (empty cart, nothing relevant, or an error).
export function recommend(cart, user = getCurrentUser()) {
  try {
    const products = Array.isArray(cart) && cart.length > 0 ? personalised(cart, user) : []
    if (products.length > 0) return { products, popular: false }
  } catch {
    // fall through to popular items; the error can carry profile data, so it is not logged
  }
  return { products: popular(Array.isArray(cart) ? cart : []), popular: true }
}
