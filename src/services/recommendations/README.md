# recommendations-service

Suggests products for the cart panel ("You may also like"). Rule-based: no ML, no external service.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (if it fails the section is hidden and the cart works as before) |
| Public API | `recommend(cart, limit?)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products and categories) |
| Consumed by | `shop-web` |
| Data | Product category from the catalog, and a static popularity score per product id in `popularity.js`. The cart's product ids are an input and nothing is stored. No user data, purchase history or personalization. |

`recommend(cart)` takes cart lines (`{ productId, qty }`) and returns up to 3 products:

1. Products already in the cart are never returned.
2. Products in the same category as an item in the cart rank first.
3. Ties are ordered by popularity (high first), then by product id, so the same cart always gives the same list.
4. Remaining slots are filled by the most popular other products.

An empty cart returns `[]`. Prices are never copied: show them with `money()` from `pricing-service`.
