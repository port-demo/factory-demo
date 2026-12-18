# cart-service

The signed-in user's cart: load it, add a product, change a quantity.

| | |
|---|---|
| Team | Commerce |
| Tier | Customer facing, high criticality (no cart, no purchase) |
| Public API | `loadCart()`, `addToCart(cart, productId)`, `setQty(cart, productId, qty)`, `itemCount(cart)` from `index.js` |
| Depends on | `profile-service` (whose cart), `catalog-service` (does the product exist), `history-service` (records every add) |
| Consumed by | `shop-web` |
| Data | Seed carts keyed by user id, standing in for a cart database. Lines are `{ productId, qty }`; the cart never stores a price. |
