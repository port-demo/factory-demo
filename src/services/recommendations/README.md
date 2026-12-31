# recommendations-service

"Recommended for you": a short list of products shown in the cart panel.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart and checkout work without it) |
| Public API | `getRecommendations(cart)` from `index.js`. `cart` is the list of `{ productId, qty }` lines from `cart-service`. |
| Depends on | `catalog-service` (products, popularity), `profile-service` (the shopper's history) |
| Consumed by | `shop-web` |
| Data | Only product ids: the shopper's own viewed and added-to-cart ids (kept in the browser), the current cart and the public catalog. No orders, no personal details; nothing is sent anywhere. |

## Signals

Each product is scored by its category. A category earns points for every distinct product that is
in the cart now (3), was added to the cart before (2) or was viewed before (1). Products in the
cart are never recommended.

## Order, limit and fallback

Highest score first; ties go to the more popular product (`popularityOf` in catalog-service), then
the lower id. At most 4 products are returned. With an empty cart and no history every score is 0,
so the list is simply the 4 most popular products.

The ranking is pure and lives in `recommendations.js`; `index.js` only gathers the data.
