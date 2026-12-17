# recommendation-service

Suggests up to 3 products for the cart panel, from what is in the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart panel renders without suggestions; cart, pricing and checkout are unaffected) |
| Public API | `recommend(cart)`, `MAX_RECOMMENDATIONS`, `POPULAR_PRODUCT_IDS` from `index.js` |
| Depends on | `catalog-service` (products and categories) |
| Consumed by | `shop-web` |
| Data | Cart lines (`{ productId, qty }`) and the catalog product category only. No user data: it does not read `profile-service`, and nothing is stored or logged. |
| Rules | Products in the cart's categories first, then popular products; never a product already in the cart; at most 3. An empty cart gets the most popular products. "Popular" is the fixed ranking `POPULAR_PRODUCT_IDS`, because the shop has no order history. |
