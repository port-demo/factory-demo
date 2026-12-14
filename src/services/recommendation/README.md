# recommendation-service

Suggests up to 4 products for the cart panel, from the user's past orders and the current cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart panel renders without it if it fails) |
| Public API | `recommend(userId, cart, limit?)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products), `profile-service` (order history, order counts) |
| Consumed by | `shop-web` |
| Data | Personalization. Reads the user id, past orders (product ids and quantities only), the cart and the catalog. No email, address or other PII is read, logged or copied, and nothing leaves the app. Viewed items are not tracked. |

Rules:
- Products in a category that is in the cart (weight 2) or was ordered before (weight 1) rank first; ties go to bestsellers.
- Products already in the cart are never returned.
- Fallback: bestsellers (most ordered across all orders, ties by lowest id). A user with no orders, or an empty cart, still gets a full list.
- The shop has no stock data, so every product counts as available.
