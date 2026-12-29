# recommendations-service

Suggests up to 3 products for the cart, from the items in it and the signed-in user's order history.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart works without it; any failure falls back to popular products) |
| Public API | `recommend(cart, orderHistory)`, `recommendWithFallback(cart, orderHistory)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products, categories, popular list) |
| Consumed by | `shop-web`, which passes in the cart and the order history |
| Data | Product ids and categories only. It never reads or stores name, email or address, logs nothing, and does not import `profile-service`. |

Ranking: a product in the same category as a cart item scores highest, then one in a category the user bought
before, then the rest in popularity order. Products already in the cart are never suggested. An empty cart, an
empty order history, or any error gives the popular products instead (`recommendWithFallback` catches errors).
