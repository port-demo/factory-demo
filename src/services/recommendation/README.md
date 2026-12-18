# recommendation-service

Suggests products for the cart page from the cart contents and the signed-in user's viewed items.

| | |
|---|---|
| Team | Commerce |
| Tier | Customer facing, low criticality (the list is optional; if it fails the cart still works and the list is hidden) |
| Public API | `recommend(cart, limit = 4)`, `recordView(productId)` from `index.js` |
| Depends on | `catalog-service` (products, category, popularity), `profile-service` (current user `id` only) |
| Consumed by | `shop-web` (`Cart.jsx`, `ProductGrid.jsx`) |
| Data | Viewed product ids per user id, held in memory (a stand-in for a database). **Personalization data**: it links a user id to the products they looked at. No email, address or name is read, stored or logged, and nothing is sent to a third party. |

Rules (`recommend.js`, pure): a product not in the cart scores +2 when its category matches a cart item and
+1 when it matches a viewed item. Highest score first, ties by popularity rank (1 is most popular). Short
lists are filled with the most popular items not in the cart. Items in the cart are never returned.
