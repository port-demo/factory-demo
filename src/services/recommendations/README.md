# recommendations-service

"You may also like" suggestions for the cart panel. Rule based and cart only: no profile data is read, logged or stored.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart, pricing and checkout work without it) |
| Public API | `recommend(cart, limit = 3)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products, categories, popularity ranking) |
| Consumed by | `shop-web` |
| Rules | 1. Products from the categories of the cart lines that are not in the cart, most popular first. 2. Filled up with the most popular products not in the cart. 3. At most 3, never a product already in the cart. An empty cart gets the most popular products. Cart lines with an unknown product id are ignored. |
| Data | None of its own. Cart lines (`{ productId, qty }`) in, catalog products out. Popularity is a fixed ranking in catalog-service (there is no sales data). |
