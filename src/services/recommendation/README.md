# recommendation-service

Suggests products to add to the cart, based on what is already in it.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (if it fails the suggestions are hidden and the cart is unaffected) |
| Public API | `recommendForCart(cart)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products and categories) |
| Consumed by | `shop-web` |
| Data | Product categories from the catalog only. No user data, purchase history, views or personalization. Nothing is stored or sent anywhere. |

Rules:

- Recommends products from the same categories as the cart lines.
- Never recommends a product that is already in the cart.
- At most `MAX_RECOMMENDATIONS` (3), in catalog order. Fewer if fewer match.
- An empty cart, or any failure, returns `[]`.

`cart` is the cart-service shape: lines of `{ productId, qty }`. The result is a list of catalog products.
