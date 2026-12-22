# cart-service

The signed-in user's cart: load it, add a product, change a quantity.

| | |
|---|---|
| Team | Commerce |
| Tier | Customer facing, high criticality (no cart, no purchase) |
| Public API | `loadCart()`, `addToCart(cart, productId, color?)`, `setQty(cart, productId, color, qty)`, `itemCount(cart)` from `index.js` |
| Depends on | `profile-service` (whose cart), `catalog-service` (does the product exist) |
| Consumed by | `shop-web` |
| Data | Seed carts keyed by user id, standing in for a cart database. Lines are `{ productId, color?, qty }` (one line per product and color); the cart never stores a price. |
