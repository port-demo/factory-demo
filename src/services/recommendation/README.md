# recommendation-service

Suggests up to 3 other products to buy, from the contents of the cart and the signed-in user's id.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (suggestions are optional; the cart and checkout work without them) |
| Public API | `recommendForCart(cart, userId?)` from `index.js` |
| Depends on | `catalog-service` (products and categories), `profile-service` (the user id only) |
| Consumed by | `shop-web` |
| Data | The user id, and the product ids and categories in the cart. Never reads name, email or address (PII), never logs or copies profile data. No order history, no external or AI service. |
| Rules | A fixed table pairs a category in the cart with complementary categories. A per-user-id table of preferred categories (standing in for a database) breaks ties and orders the results. Never suggests a product already in the cart; an empty cart gets no suggestions. |

The service computes no prices: adding a suggestion uses `cart-service`, and prices come from `pricing-service`.
