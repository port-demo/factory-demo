# recommendation-service

Suggests products to add, based on what is in the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the panel is optional; cart and checkout work without it) |
| Public API | `recommend(cart, limit = 4)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products and categories) |
| Consumed by | `shop-web` |
| Rules | Products in the same categories as cart items first, then popular products. Items already in the cart are never returned. At most 4, no duplicates. Empty cart gives the 4 most popular items. |
| Data | Reads the cart's product ids and the catalog only. Popularity is a fixed ranked list of product ids in `recommendation.js` (no sales data exists yet). No profile, order or viewing data is read, stored or logged. Nothing is persisted. |

Stock is not modelled in the catalog, so there is no stock filtering.
