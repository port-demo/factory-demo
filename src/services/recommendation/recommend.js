// Pure recommendation rules. Knows nothing about profiles or the catalog service: callers pass the data in.

export const MAX_SUGGESTIONS = 3

// Cart-based pairings: a category in the cart -> categories that go well with it.
export const PAIRINGS = {
  Bags: ['Drinkware', 'Accessories', 'Apparel'],
  Drinkware: ['Home', 'Stationery', 'Bags'],
  Audio: ['Tech', 'Accessories'],
  Home: ['Stationery', 'Drinkware'],
  Stationery: ['Drinkware', 'Tech'],
  Apparel: ['Accessories', 'Fitness'],
  Fitness: ['Drinkware', 'Apparel', 'Audio'],
  Tech: ['Audio', 'Stationery', 'Home'],
  Accessories: ['Apparel', 'Bags'],
}

// Preferred categories per user id, most preferred first. Stands in for a preferences database.
// Keyed by user id only: no personal data is used.
export const PREFERENCES = {
  u_1: ['Audio', 'Tech', 'Home'],
  u_2: ['Fitness', 'Apparel', 'Accessories'],
}

const PAIRING_WEIGHT = 10

// Up to MAX_SUGGESTIONS products that pair with the cart, never one already in it.
// Pairings select and rank by how many cart categories point at a category; the user's preferred
// categories break ties and reorder. Remaining ties fall back to product id.
export function recommend(cart, userId, products) {
  if (!cart || cart.length === 0) return []
  const byId = new Map(products.map((p) => [p.id, p]))
  const inCart = new Set(cart.map((l) => l.productId))
  const pairScore = {}
  for (const id of inCart) {
    for (const category of PAIRINGS[byId.get(id)?.category] ?? []) {
      pairScore[category] = (pairScore[category] ?? 0) + PAIRING_WEIGHT
    }
  }
  const prefs = PREFERENCES[userId] ?? []
  const score = (p) => {
    const rank = prefs.indexOf(p.category)
    return pairScore[p.category] + (rank === -1 ? 0 : prefs.length - rank)
  }
  return products
    .filter((p) => !inCart.has(p.id) && pairScore[p.category])
    .sort((a, b) => score(b) - score(a) || a.id - b.id)
    .slice(0, MAX_SUGGESTIONS)
}
