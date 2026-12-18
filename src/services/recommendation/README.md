# recommendation-service

Suggests products to add to the cart, based only on what is in the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart panel hides the section if it fails; cart and checkout are unaffected) |
| Public API | `recommend(cart, limit)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (category, popularity) |
| Consumed by | `shop-web` |
| Rules | Score = number of cart lines in the product's category. Ties break by popularity rank, then product id. Products in the cart are never returned. An empty cart gets the most popular products. At most 3 by default. |
| Data | Cart lines and catalog data only. No profile, order history or other user data is read, stored or logged. |

The shop has no stock data, so out-of-stock products are not excluded. Prices are not handled here:
the UI formats them through `pricing-service`.
