# recommendation-service

Suggests products for the cart panel from what is in the cart and what the user added before.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the shop works without suggestions) |
| Public API | `recommend(cart, history, limit = 3)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products and categories, read only) |
| Consumed by | `shop-web` |
| Rules | Each product not in the cart scores +2 if its category is in the cart and +1 if it is in the history. Sorted by score, then product id. Score 0 is dropped, so there can be fewer than 3. Empty cart and no history gives nothing. Stock is ignored. |
| Data | Takes the cart and a list of product ids. Reads no user data itself, so no PII. |
