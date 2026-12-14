# recommendation-service

Suggests products from the categories of the items in the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (suggestions are optional; the cart and checkout are unaffected) |
| Public API | `suggestions(cart, limit?)`, `MAX_SUGGESTIONS` from `index.js` |
| Depends on | `catalog-service` (products and categories) |
| Consumed by | `shop-web` |
| Rules | Products in the same categories as the cart items, never a product already in the cart. Categories with more items in the cart come first, then product id. At most 3. Empty cart gives no suggestions. |
| Data | Cart lines (product ids and quantities) passed in by the caller, and the catalog. No profile or other user data is read, stored or sent. |
