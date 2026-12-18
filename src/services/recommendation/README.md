# recommendation-service

"Recommended for you": up to 3 products for the cart panel, based on the cart and the user's past orders.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart and checkout work without it) |
| Public API | `recommend(cart, limit = 3)` from `index.js`. Returns catalog products. |
| Depends on | `profile-service` (user id only), `catalog-service` (products) |
| Consumed by | `shop-web` |
| Data | Seed past orders keyed by user id in `orders.js`, standing in for an order database. Lines are `{ productId, qty }`. No PII: email and address are never read, logged or stored. No viewed-item tracking. |

Rules (rule-based, no ML):

- A product scores +2 if its category matches a category in the cart, and +1 if it is a past-order item or matches a past-order category.
- Ties break by popularity (total quantity ordered per product in the seed orders), then by product id, so results are deterministic.
- Items already in the cart are never returned.
- If fewer than the limit score, the list is filled with the most popular products not in the cart. An empty cart and empty history gives the most popular products.
- The shop has no stock data, so out-of-stock filtering does not apply.

Prices are never copied: read them from `catalog-service`.
