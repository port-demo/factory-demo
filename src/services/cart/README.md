# cart-service

The signed-in user's cart: load it, add a product, change a quantity, and suggest cheap add-ons.

| | |
|---|---|
| Team | Commerce |
| Tier | Customer facing, high criticality (no cart, no purchase) |
| Public API | `loadCart()`, `addToCart(cart, productId)`, `setQty(cart, productId, qty)`, `itemCount(cart)`, `upsellSuggestions(cart, limit = 3)` from `index.js` |
| Depends on | `profile-service` (whose cart), `catalog-service` (does the product exist) |
| Consumed by | `shop-web` |
| Data | Seed carts keyed by user id, standing in for a cart database. Lines are `{ productId, qty }`; the cart never stores a price. |

`upsellSuggestions` powers the "Frequently Bought Together" panel in the cart. It is a simple rule, not purchase data: the cheapest products priced strictly under $20 (`UPSELL_PRICE_CAP`) that are not already in the cart, sorted by price then id, at most `limit` (default 3). An empty cart gets none. It reads products through `catalog-service` only.
