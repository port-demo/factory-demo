# recommendations-service

"You might also like" products for the cart panel, from the cart contents and the signed-in
user's past orders. Rules only, no external ML service.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (an extra: if it fails the cart panel renders without the list) |
| Public API | `getRecommendations(cart)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `profile-service` (user id only), `catalog-service` (the products to pick from) |
| Consumed by | `shop-web` |
| Data | Seeded past orders keyed by user id in `orders.js`, standing in for an order database. Product ids and quantities only. |

Ranking, best first (ties fall through to the next rule):

1. Co-purchase: in how many of the user's past orders the product appeared with an item now in the cart.
2. Category affinity: how often the user ordered from the product's category.
3. Popularity: units sold across all seeded orders. This is the fallback for an empty cart with no history.
4. Product id, so the result is deterministic.

Items already in the cart are never recommended. At most `MAX_RECOMMENDATIONS` (3) are returned.
The shop has no stock data, so every catalog product is eligible.

Privacy: only the user id and seeded orders are used. No email, address or other PII is read,
logged or copied. No viewed-item or click tracking.
