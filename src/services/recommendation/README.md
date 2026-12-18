# recommendation-service

"You might also like": products related to what is in the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart and checkout work without it) |
| Public API | `getRecommendations(cart, limit = 3)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products and categories) |
| Consumed by | `shop-web` |
| Data | Reads cart lines (product ids) and catalog categories only. No profile or user data is read, stored, logged or sent. |

Rule: a product is recommended when it is in the same category as any product in the cart and is not
already in the cart. At most 3, in catalog order, so results are stable. An empty cart, or a cart with
only unknown product ids, returns `[]`. The catalog has no stock data, so there is no out-of-stock filter.
