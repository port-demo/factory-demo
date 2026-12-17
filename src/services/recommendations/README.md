# recommendations-service

Suggests products for the cart panel from the signed-in user's past purchases and the cart contents.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart and checkout work without it) |
| Public API | `recommend(cart)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `profile-service` (the user id only), `catalog-service` (the products) |
| Consumed by | `shop-web` |
| Data | Mock past purchases by user id in `orders.js` (product ids only, no browsing history). Reads the user id and nothing else from the profile: no email, no address, nothing is logged, copied or sent to a server. |

Rules: a product scores 1 for a category the user bought from before, plus 1 for a category in the cart.
Ties break by popularity (how often the product appears in the mock orders). Products already in the cart
are never returned. Up to 3 products are returned; free slots (and an empty cart with no history)
are filled with popular products. The catalog has no stock data, so stock is not considered.
