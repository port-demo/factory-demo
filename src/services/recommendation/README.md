# recommendation-service

Personalised product suggestions for the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, medium criticality (the section hides when it has nothing to show; cart and checkout are unaffected) |
| Public API | `recommend(cart)`, `recommendationHeading(firstName)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products, categories), `pricing-service` (subtotal, free shipping threshold) |
| Consumed by | `shop-web` |
| Data | Cart contents, product categories and cart value. From the profile only the first name, passed in by the caller for the heading. Email and address are never read, logged or sent. Nothing is stored. |

Ranking: same category as a cart item first, then products that bring the cart over the free
shipping threshold, then lower price. At most 3 products, never one already in the cart.
