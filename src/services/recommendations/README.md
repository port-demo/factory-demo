# recommendations-service

Suggests products for the cart: catalog products in the same categories as the cart's items.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart works without it) |
| Public API | `recommendForCart(cart)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products and their categories) |
| Consumed by | `shop-web` |
| Data | Only the catalog (id, category) and the cart lines `{ productId, qty }` passed in. No user data, order or browsing history; nothing is stored or sent anywhere. |

Rules: rule-based, no external service or model. For every category in the cart it takes the catalog
products of that category that are not in the cart, in catalog order, and returns at most 3. An empty
cart, or no qualifying product, returns `[]` and the UI hides the section.
