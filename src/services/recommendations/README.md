# recommendations-service

Up to 3 "You might also like" products for the cart, from what is in it and from the signed-in user's recorded history.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the block is optional; the cart and checkout never depend on it) |
| Public API | `recommend(cart)`, `recordEvent(type, productId)`, `clearHistory()` from `index.js` |
| Depends on | `catalog-service` (products, categories), `profile-service` (the user id only) |
| Consumed by | `shop-web` |
| Data | Browser `localStorage`, key `port-shop.history.<user id>`: the last 50 events as `{ type: 'viewed' | 'bought', productId }`. No email, name or address is read, stored or logged. `clearHistory()` removes it. |

Rules (`rules.js`, no machine learning): every product not in the cart is scored by its category. Each cart line adds 3,
each `bought` event 2, each `viewed` event 1. Highest score first, ties broken by the fixed popularity list. With an empty
cart and no history every score is 0, so the popular items show. Products in the cart are never recommended.

Events: `viewed` when a product card is clicked, `bought` when a product is added to the cart (the shop has no checkout yet).

If the history cannot be read, `recommend` falls back to the cart-only or popular rules. Out-of-stock products are not
handled: the shop has no stock data.
