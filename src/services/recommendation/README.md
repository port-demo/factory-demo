# recommendation-service

Suggests up to 4 products next to the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (if it fails, `shop-web` hides the section and the cart still works) |
| Public API | `recommend(cart, limit?)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (category and stock) |
| Consumed by | `shop-web` (cart panel only) |

## Rule
Products in the same category as any cart item, in catalog order. Products already in the cart and products with `inStock: false` are never returned. An empty cart returns nothing. Guests and signed-in users get the same result.

## Data used
Cart product ids, product category and product stock. No profile data is read: no name, email, address or preferences. Nothing is stored, logged or sent anywhere, and there is no click or conversion tracking.
