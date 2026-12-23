# recommendation-service

Suggests products for the cart page, from the signed-in user's past orders and the cart contents.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart and checkout work without it; the list is just left out) |
| Public API | `recommendFor(cart)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products and categories), `profile-service` (the user's id only) |
| Consumed by | `shop-web` |
| Data | Seed past orders keyed by user id in `orders.js`, standing in for an order database. An order holds a date and product ids only. No email, address or other PII is stored, logged or copied. Browsing history is not used. |

How it works: each product is scored by its category. A cart line adds `CART_WEIGHT` to its category and
each product in the user's past orders adds `ORDER_WEIGHT`. Products already in the cart are never
suggested. The best `MAX_RECOMMENDATIONS` (3) win, ties go to the lower product id. If fewer match (a new
user, an empty cart), the list is padded with the most ordered products over all stored orders.

Prices are not handled here: the UI shows them through `pricing-service`.
