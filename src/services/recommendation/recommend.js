// Pure recommendation rules. No imports: callers pass in the data.
export const DEFAULT_LIMIT = 4
export const CART_CATEGORY_SCORE = 2
export const VIEWED_CATEGORY_SCORE = 1

const categoriesOf = (ids, byId) => new Set(ids.map((id) => byId.get(id)?.category).filter(Boolean))

// cart: lines { productId, qty }. viewedIds: product ids the user viewed.
// Score per product not in the cart: +2 category matches a cart item, +1 category matches a viewed item.
// Highest score first, ties by popularity rank (1 is most popular). Short lists are filled with the
// most popular items that are not in the cart.
export function recommend({ cart, viewedIds, products, limit = DEFAULT_LIMIT }) {
  const byId = new Map(products.map((p) => [p.id, p]))
  const inCart = new Set(cart.map((l) => l.productId))
  const cartCats = categoriesOf([...inCart], byId)
  const viewedCats = categoriesOf(viewedIds, byId)

  const candidates = products
    .filter((p) => !inCart.has(p.id))
    .map((p) => ({
      p,
      score: (cartCats.has(p.category) ? CART_CATEGORY_SCORE : 0) + (viewedCats.has(p.category) ? VIEWED_CATEGORY_SCORE : 0),
    }))
    .sort((a, b) => b.score - a.score || a.p.popularity - b.p.popularity)

  // Sorting by score then popularity already puts the popular fallback after the scored items.
  return candidates.slice(0, limit).map((c) => c.p)
}
