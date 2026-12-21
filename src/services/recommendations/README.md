# recommendations-service

Rule-based "You might also like" suggestions for the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart and checkout work without it) |
| Public API | `recommend(cart, limit)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products and categories) |
| Consumed by | `shop-web` |
| Data | None stored. Uses only the cart contents and product categories; no user data, history or personalization. |

Rules: products in the same category as any cart item, never ones already in the cart, in catalog order, at most 3.
