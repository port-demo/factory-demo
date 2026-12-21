# recommendation-service

"You might also like" suggestions for the cart, based only on what is in the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the section is hidden if it fails to find anything; cart and checkout are unaffected) |
| Public API | `recommendForCart(cart, limit = 4)`, `DEFAULT_LIMIT` from `index.js` |
| Depends on | `catalog-service` (products and categories) |
| Consumed by | `shop-web` |
| Rules | Same category as any product in the cart, excluding products already in the cart. Categories with the most cart units first, then lowest product id. At most 4. Empty cart or no match returns an empty list. |
| Data | Cart lines and catalog categories only. It never reads the profile (no PII, guests and signed-in users behave the same), past orders or any external service. |
