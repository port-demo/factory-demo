# recommendation-service

Suggests up to 4 products to add, based on what is in the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart page works without it) |
| Public API | `recommend(cart)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products, stock, popularity) |
| Consumed by | `shop-web` |
| Data | Cart contents (product ids and categories) and catalog product data only. No user or profile data is read, stored or logged: the same cart gives the same list for any user. |
| Rules | Same category as a cart item first, then complementary categories from a fixed pairing table, then popular products to fill up. Items already in the cart and out-of-stock products are never returned. An empty cart gets the most popular in-stock products. |

Stock and popularity are hardcoded seed values in `catalog-service`, not real stock levels or sales analytics.
