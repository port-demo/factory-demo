# recommendation-service

Picks up to 4 products to suggest next to the cart.

| | |
|---|---|
| Team | Commerce |
| Tier | Customer facing, low criticality. If it fails, `shop-web` hides the section and the cart still works. |
| Public API | `recommend(cart, options?)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products, category, stock, popularity), `profile-service` (preferred categories) |
| Consumed by | `shop-web` (cart panel only) |

## Rules, in order
1. Products in the same category as a product in the cart.
2. Products in one of the user's preferred categories.
3. The most popular remaining products.

Within each rule, more popular products come first. Products already in the cart and out-of-stock products are never returned. An empty cart or a user with no preferred categories (a guest) gets popular in-stock products.

## Data used and privacy limits
Used: cart product ids, product category, stock and popularity, and the profile's `preferredCategories`.
Not used: name, email, address or any other personal data. Nothing is logged, stored or sent anywhere, and there is no click or conversion tracking.
