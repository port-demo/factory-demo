# recommendation-service

Suggests products to add, based on what is in the cart. It reads no user data.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the shop works without suggestions) |
| Public API | `recommendFor(cart, limit = 6)`, `DEFAULT_LIMIT` from `index.js` |
| Depends on | `catalog-service` (products and categories) |
| Consumed by | `shop-web` |
| Rules | Products sharing a category with the cart come first (categories with more cart lines first, catalog order within one). A fixed popularity ranking fills the rest and serves an empty cart. Products already in the cart are never returned. No profile, purchase history or tracking is used. |
