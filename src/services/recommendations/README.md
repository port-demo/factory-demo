# recommendations-service

Simple, rule-based product recommendations from the signed-in user's own purchase and browsing history.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (it never throws: on any problem the shop shows popular items) |
| Public API | `recommend(cart)` returns `{ products, personalized }`; `recordBrowse(productId)`; `clearHistory()`; `hasHistory()`; `getHistory()`; `POPULAR_IDS`; `MAX_RECOMMENDATIONS` from `index.js`. Each takes an optional `storage` argument last, for tests. |
| Depends on | `profile-service` (whose history), `catalog-service` (products and categories) |
| Consumed by | `shop-web` |
| Data | Personal data: product ids and timestamps. Purchases are seeded per user in `recommendations.js` (there is no checkout yet); browsing (products added to the cart, latest 50) is kept in the browser's `localStorage` under `port-shop:history:<user id>`. Nothing is sent to a server or shared. `clearHistory()` empties both. |

Rule: each product not in the cart scores +2 if its category was purchased and +1 if it was browsed; the top 4 by score, ties by product id. No history, unreadable storage or nothing that scores: 4 popular items (`POPULAR_IDS`, fixed order, skipping what is in the cart).
