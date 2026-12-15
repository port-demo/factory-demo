# recommendations-service

"You might also like": up to 4 products for a cart, from the cart contents alone.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the panel is optional; the cart and checkout never depend on it) |
| Public API | `recommend(cart, limit?)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (categories and the popularity rank) |
| Consumed by | `shop-web` |
| Data | Cart lines (only their `productId`) and the catalog. No user data: it does not call `profile-service`, and stores, logs and sends nothing. |

Rules: products in a category that is in the cart come first, then the rest; each group is ordered by the
catalog's popularity rank. Products already in the cart are never returned. An empty cart gets the most popular
products. Fewer than 4 qualifying products returns what exists (possibly nothing). It is computed in the
browser, synchronously, with no network call.
