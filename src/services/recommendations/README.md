# recommendations-service

Products suggested under the cart, based on what the shopper bought before and what is in the cart now.

| | |
|---|---|
| Team | Commerce |
| Tier | Customer facing, low criticality (without it the shop works, the suggestions just do not show) |
| Public API | `recommendForCart(cart)`, `recommend(cart, purchasedIds, limit)`, `getPurchaseHistory()`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `profile-service` (whose history), `catalog-service` (products and categories) |
| Consumed by | `shop-web` |
| Data | A fixed fake purchase history for the demo user in `sample-history.js`, standing in for an order database. Nothing is read from or written to a real order system, stored in the browser or sent anywhere. |

## Rules

1. Take the categories of the products in the cart and of the past purchases.
2. Recommend products in those categories that are not in the cart and not already purchased.
3. Cart categories rank above purchase-history categories. Ties are broken by product id.
4. Return at most 4 products.
5. If no product qualifies, or the cart and history are empty, return popular products (`POPULAR_PRODUCT_IDS`, most popular first), still excluding items in the cart or already purchased.
