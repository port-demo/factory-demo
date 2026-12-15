# recommendations-service

"Recommended for you": suggests products from the cart and the shopper's history, with simple rules (no model).

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (if it fails the recommendation sections are hidden; cart and grid are unaffected) |
| Public API | `getRecommendations(cart, userId?, limit = 4, viewed?)`, `tryGetRecommendations(...)` (returns `[]` instead of throwing), `recordView(productId)`, `getViewedIds()` from `index.js` |
| Depends on | `catalog-service` (products, stock), `profile-service` (default user id) |
| Consumed by | `shop-web` |
| Data | Seeded past orders by user id (lists of product ids) and a seeded popularity ranking, standing in for an orders database and sales data. Viewed product ids are kept in the browser (`localStorage`, last 10). |

Rules: a product scores for a category match with cart items (highest weight), past orders (medium) and
viewed products (low), plus a boost for each past order that holds it together with a cart item. Ties fall
back to popularity, so a new user with an empty cart gets popular products. Items already in the cart and
out-of-stock items (`inStock: false` in the catalog) are never returned.

The cart is passed in as an argument, so there is no dependency on `cart-service`.

Personal data: only product ids are stored or used. No name, email or address, and nothing is logged.
