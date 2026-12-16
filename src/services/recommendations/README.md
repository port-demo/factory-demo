# recommendations-service

Suggests up to 3 products for the cart panel, from what is in the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart and checkout work without it) |
| Public API | `recommend(cart)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products, categories, popularity rank) |
| Consumed by | `shop-web` |
| Data | Cart lines passed in by the caller, and the catalog. No user data is read, stored or sent. |

Rules: products in a category already in the cart come first, then the most popular of the rest; both
groups ordered by the catalog's `popularity` rank (1 = most popular, a fixed ranking as the shop has no
sales data). Products in the cart are never recommended. An empty cart gets the most popular products.
At most `MAX_RECOMMENDATIONS` (3) are returned.
