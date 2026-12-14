# recommendation-service

Recommended products for the signed-in user, from their saved favorite categories.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, medium criticality (the shop works without it) |
| Public API | `getRecommendations(user, cart)` from `index.js` |
| Depends on | `catalog-service` (the products). It is handed the user from `profile-service` by the caller and imports nothing from it. |
| Consumed by | `shop-web` |
| Data | Reads only `user.favoriteCategories` and the product ids in the cart. No orders, email or address are read, logged or copied. |

Rules, no machine learning:

1. Products whose category is in the favorites, in catalog order, up to 4.
2. If the favorites are empty or match no product, popular products: a fixed ranked list of product ids
   (`POPULAR_PRODUCT_IDS`), because the shop has no sales data.
3. Products already in the cart are never returned.
