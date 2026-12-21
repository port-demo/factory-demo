# wishlist-service

The signed-in user's wishlist: products saved for later, without adding them to the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, medium criticality (a broken wishlist never blocks a purchase) |
| Public API | `loadWishlist()`, `toggleWishlist(list, productId)`, `removeFromWishlist(list, productId)`, `wishlistCount(list)` from `index.js` |
| Depends on | `profile-service` (whose wishlist), `catalog-service` (does the product exist) |
| Consumed by | `shop-web` |
| Data | Product ids only, in the browser's local storage under `wishlist:<user id>`. No prices, no server or account storage, nothing leaves the device. Ids that are not in the catalog are dropped on load. |
