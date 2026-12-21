# recommendations-service

Product recommendations for the cart: other products the shopper may want, chosen from what is already in the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart, pricing and checkout work without it) |
| Public API | `recommend(cart)`, `FEATURED_IDS`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products and categories) |
| Consumed by | `shop-web` |
| Data | Reads only the cart lines (`{ productId, qty }`) it is given and the product catalog. **It uses no user data**: no profile fields, past orders or preferences. Nothing is stored or sent anywhere. |

`recommend(cart)` returns at most 3 products, without duplicates and never a product already in the cart:

1. Products in the same category as a cart item, ordered by the number of cart items in that category (most first), then by product id.
2. If fewer than 3 match, the rest comes from the featured set (`FEATURED_IDS`), skipping products already in the cart or already chosen.
3. An empty cart returns the featured set.

It is a pure function of the cart: call it again after every cart change.
