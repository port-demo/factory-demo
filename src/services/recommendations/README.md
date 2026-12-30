# recommendations-service

Suggests products to buy next, from the customer's past orders and what is in the cart now.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, medium criticality (the panel disappears or shows popular items; cart and checkout are unaffected) |
| Public API | `getRecommendations(userId, cart, limit = 4)` from `index.js`. Returns catalog products. `userId` defaults to the signed-in user. |
| Depends on | `catalog-service` (the products), `profile-service` (the signed-in user's id) |
| Consumed by | `shop-web` |
| Data | **Mock** order history in `orders.js`, standing in for a real order system. Orders hold product ids only. The service reads the user id and nothing else from the profile (no email or address), and logs nothing. |

Rules:

- Never returns a product that is already in the cart. Returns at most `limit` products.
- Ranking: products in the same category as past purchases (weight 1) and cart items (weight 2) rank higher, and so do products ordered together with a cart item (weight 3 per order). Ties go to the more popular product, then the lower id.
- No order history for the user, or an empty cart: the most popular products, ranked by how often they appear in the mock orders.
- Fewer matches than `limit`: filled with popular products not in the cart.
- Recommendations are computed from the cart passed in, so they follow every cart change.
