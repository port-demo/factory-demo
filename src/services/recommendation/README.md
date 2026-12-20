# recommendation-service

Suggests products for the cart page from what is in the cart and what the user has viewed.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart page works without it) |
| Public API | `getRecommendations(cart, viewedIds?)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products, categories, popularity rank), `profile-service` (viewed product ids) |
| Consumed by | `shop-web` |
| Data | Cart lines and a list of viewed product ids (at most 20), kept in the user's own browser only, keyed by user id. Nothing is sent anywhere. |

## How it ranks

Rule-based, no ML and no external service. Each candidate scores the weight of its category:
3 per cart item in that category, 1 per viewed item in that category. Ties are broken by the
catalog's fixed popularity rank. Items in the cart are never suggested, and at most 4 are returned.
With an empty cart and no views every score is 0, so the result is the 4 most popular products.

## Privacy

Only product ids are read and stored. No name, email or address is read, logged or copied. If
browser storage is blocked or holds bad data, the history is treated as empty.
