# cart-service

The signed-in user's cart: load it, add a product, change a quantity, save it and follow changes made in other tabs.

| | |
|---|---|
| Team | Commerce |
| Tier | Customer facing, high criticality (no cart, no purchase) |
| Public API | `loadCart()`, `saveCart(cart)`, `subscribeCart(onChange)`, `addToCart(cart, productId)`, `setQty(cart, productId, qty)`, `itemCount(cart)` from `index.js` |
| Depends on | `profile-service` (whose cart), `catalog-service` (does the product exist) |
| Consumed by | `shop-web` |
| Data | The cart is saved per user in the browser's `localStorage` (shared by all tabs); the seed carts keyed by user id, standing in for a cart database, are the starting point. Lines are `{ productId, qty }`; the cart never stores a price. |
