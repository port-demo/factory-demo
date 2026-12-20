# profile-service

Who is signed in, and their contact details and address. Holds PII.

| | |
|---|---|
| Team | Identity |
| Tier | **Mission Critical (tier 0), critical**. Every other service and the UI need to know who the user is; an outage blocks the whole shop. |
| Public API | `getCurrentUser()`, `getViewedProductIds()`, `recordProductView(productId)` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `recommendation-service`, `shop-web` |
| Data | One permanent user (Alex Rivera) in `user.js`. Contains email and address (PII): never log or copy it. Viewed product ids (at most 20, ids only) are kept in the user's browser storage under `shop.viewed.<user id>`; bad or blocked storage reads as empty. |

Changes here need an Identity review. Keep the surface small: other services should ask for
`id`, and read the rest only where they must.
