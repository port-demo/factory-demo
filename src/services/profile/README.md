# profile-service

Who is signed in, and their contact details and address. Holds PII.

| | |
|---|---|
| Team | Identity |
| Tier | **Mission Critical (tier 0), critical**. Every other service and the UI need to know who the user is; an outage blocks the whole shop. |
| Public API | `getCurrentUser()`, `getViewedIds()`, `recordView(productId)`, `clearViewed()` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `shop-web` |
| Data | One permanent user (Alex Rivera) in `user.js`. Contains email and address (PII): never log or copy it. |

Changes here need an Identity review. Keep the surface small: other services should ask for
`id`, and read the rest only where they must.

Viewed products: `views.js` keeps the ids of the last 20 products the user viewed (most recent first) in the
browser's localStorage, keyed by user id (in memory where there is no localStorage). Only product ids are
stored. They are never logged or sent to a server, and personalise the cart's recommendations only.
