# recommendation-service

Suggests related products for a cart: same category as something in the cart, not already in it.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the shop works without suggestions) |
| Public API | `recommend(cart)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (categories) |
| Consumed by | `shop-web` |
| Rules | At most 3 products. Categories of the items with the highest quantity first, then product id. Unknown product ids are ignored. An empty cart returns an empty list. |
| Data | Only the catalog and the cart it is given. No order history, browsing, profile or personalization. Nothing is stored or sent. |
