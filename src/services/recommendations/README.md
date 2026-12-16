# recommendations-service

Suggests up to 4 products the shopper has not added to the cart yet, from the cart and saved category preferences.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the lists disappear; browsing, cart and checkout are unaffected) |
| Public API | `recommend(cart, preferences?, limit = 4)`, `DEFAULT_LIMIT` from `index.js` |
| Depends on | `catalog-service` (products, `addedAt`), `profile-service` (`getPreferences()`, the default for `preferences`) |
| Consumed by | `shop-web` |
| Rules | Score each product not in the cart: +2 for a category in the cart, +1 for a preferred category. Sort by score, then newest first (`addedAt`). An empty cart shows the newest products and ignores preferences. |
| Data | Cart product ids and categories, and the saved preferred categories. No email, address, name or order history. Nothing is logged or sent off the device. Not PII. |

No endpoint: it reads in-app catalog data. Never copy product data or the scoring constants into a component.
