# recommendation-service

"You might also like" products for the cart page. Rule-based: no model, no external service.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart and checkout work without it) |
| Public API | `recommend(cartLines, limit = 4)`, `DEFAULT_LIMIT` from `index.js` |
| Depends on | `catalog-service` |
| Consumed by | `shop-web` (cart panel) |
| Data | Cart lines (product ids) and the catalog only. Same-category products come first, then popular ones fill up the list; each group is ordered by the `popularity` rank in `catalog-service` (fixed, not real sales). Products in the cart are never returned. |

Privacy: no user data is used. It does not call `profile-service`, and reads, stores and logs no email, address or order history.
