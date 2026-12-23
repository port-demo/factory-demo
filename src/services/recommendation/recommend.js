import { getProduct, listInStockProducts } from '../catalog/index.js'

export const MAX_RECOMMENDATIONS = 4

// Categories that go well together. Each pair works in both directions.
const COMPLEMENTARY_PAIRS = [
  ['Bags', 'Drinkware'],
  ['Bags', 'Stationery'],
  ['Audio', 'Tech'],
  ['Home', 'Stationery'],
  ['Apparel', 'Fitness'],
  ['Apparel', 'Accessories'],
  ['Drinkware', 'Stationery'],
]

const complementsOf = (category) =>
  COMPLEMENTARY_PAIRS.flatMap(([a, b]) => (a === category ? [b] : b === category ? [a] : []))

const byPopularity = (a, b) => b.popularity - a.popularity || a.id - b.id

// Up to 4 products to suggest for a cart (lines of { productId, qty }): same category as a cart item first,
// then complementary categories, then popular products to fill up. Uses cart contents and catalog data only.
// Products in the cart and out-of-stock products are never returned.
export function recommend(cart = []) {
  const inCart = new Set(cart.map((l) => l.productId))
  const candidates = listInStockProducts().filter((p) => !inCart.has(p.id))
  const cartCategories = [...new Set(cart.map((l) => getProduct(l.productId)?.category).filter(Boolean))]
  const complementary = new Set(cartCategories.flatMap(complementsOf))

  const picked = []
  const take = (list) => {
    for (const p of [...list].sort(byPopularity)) {
      if (picked.length >= MAX_RECOMMENDATIONS) return
      if (!picked.some((x) => x.id === p.id)) picked.push(p)
    }
  }
  take(candidates.filter((p) => cartCategories.includes(p.category)))
  take(candidates.filter((p) => !cartCategories.includes(p.category) && complementary.has(p.category)))
  take(candidates)
  return picked
}
