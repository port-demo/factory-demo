# recommendation-service

"You might also like" picks for the cart, chosen by simple rules from what is in the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart and checkout work without it) |
| Public API | `recommend(cart, limit = 3)`, `DEFAULT_LIMIT` from `index.js` |
| Depends on | `catalog-service` (products, categories, `inStock`) |
| Consumed by | `shop-web` |
| Data | None stored. Reads the cart passed in (product ids and quantities) and the catalog. No profile or user data, no PII. |

Rules: each category in the cart weighs its total quantity. Candidates are in-stock products not in the cart,
ranked by category weight, then catalog order. Slots left over are filled with other in-stock products in
catalog order, so an empty cart gets the first in-stock products. No candidates means an empty list.
Never copy a price here; the UI formats prices through `pricing-service`.
