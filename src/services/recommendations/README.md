# recommendations-service

"You might also like": suggests products for the cart page from the cart and from products the user viewed.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the block is optional; the cart and checkout work without it) |
| Public API | `recommend(cart, viewedIds, limit)`, `getViewedIds()`, `recordView(productId)`, `MAX_RECOMMENDATIONS`, `MAX_VIEWED`, `POPULAR_PRODUCT_IDS` from `index.js` |
| Depends on | `catalog-service` (products and categories), `profile-service` (user id only, to key the history) |
| Consumed by | `shop-web` |
| Data | Viewed product ids (last 20, most recent first) in the user's own browser `localStorage`, key `shop.recommendations.viewed.<user id>`. A fixed ranked list of popular product ids lives in `recommendations.js`. No PII: no email or address is read, logged or stored, and nothing leaves the browser. |

Rules (no model): each product not in the cart scores 3 per cart product and 1 per viewed product of the
same category. Highest score first, ties by lowest id, at most 4. Popular products fill any gap, so an
empty cart with no history still gets suggestions. Missing, broken or unavailable storage is ignored.
The cart is passed in as an argument; this service never imports `cart-service`.
