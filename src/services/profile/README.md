# profile-service

Who is signed in, and their contact details and address. Holds PII.

| | |
|---|---|
| Team | Identity |
| Tier | **Mission Critical (tier 0), critical**. Every other service and the UI need to know who the user is; an outage blocks the whole shop. |
| Public API | `getCurrentUser()`, `getPurchasedProductIds()` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `shop-web` (which passes the purchase history to `recommendation-service`) |
| Data | One permanent user (Alex Rivera) in `user.js`. Contains email and address (PII): never log or copy it. Past purchases are seed data in `user.js`, standing in for an orders database; `getPurchasedProductIds()` exposes product ids only. |

Changes here need an Identity review. Keep the surface small: other services should ask for
`id`, and read the rest only where they must.
