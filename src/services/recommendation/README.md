# recommendation-service

"Recommended for you" picks for the cart, from the user's favorite categories and the cart contents.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the section hides itself on failure; cart, totals and checkout are unaffected) |
| Public API | `recommend(cart, user)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (`listProducts()`) |
| Consumed by | `shop-web` |
| Data | None stored. Reads the cart lines and `user.favoriteCategories` (category names, not PII). It never reads, logs or copies name, email or address. |

Rules: up to 3 products, none already in the cart. Products in a favorite category come first, then
products in the same category as a cart item, then the rest, each in catalog order. An empty cart with no favorite
categories gives no recommendations. Any error gives `[]`.
