# wishlist-service

The shopper's wishlist: star a product, unstar it, list the starred products later.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the shop works without it; a broken wishlist starts empty) |
| Public API | `loadWishlist()`, `saveWishlist(ids)`, `toggleWishlist(ids, productId)`, `removeFromWishlist(ids, productId)`, `isWishlisted(ids, productId)`, `wishlistItems(ids)`, `parseWishlist(raw)`, `STORAGE_KEY` from `index.js` |
| Depends on | `catalog-service` (does the product exist, is it in stock) |
| Consumed by | `shop-web` |
| Data | Product ids only, in this browser's local storage under `port-shop:wishlist`. No profile data, no server calls, no PII. |

Rules:
- Stored data that is missing, unreadable or invalid gives an empty wishlist. Duplicate and non-integer ids are dropped.
- No limit on starred products.
- A starred product that is out of stock or no longer in the catalog stays in the list; `wishlistItems` reports `available: false` and the UI disables adding it to the cart. It can still be removed.
- The wishlist is per browser, not per user or device. There are no guest wishlists.
