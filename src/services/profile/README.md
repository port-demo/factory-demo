# profile-service

Who is signed in, and their contact details and address. Holds PII.

| | |
|---|---|
| Team | Identity |
| Tier | **Mission Critical (tier 0), critical**. Every other service and the UI need to know who the user is; an outage blocks the whole shop. |
| Public API | `getCurrentUser()`, `getHistory()`, `recordViewed(productId)`, `recordAdded(productId)`, `clearHistory()` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `recommendations-service`, `shop-web` |
| Data | One permanent user (Alex Rivera) in `user.js`. Contains email and address (PII): never log or copy it. Shopping history (`history.js`) is only product ids the shopper viewed or added, kept in the browser's localStorage per user id (50 each, most recent first); no personal details. |

Changes here need an Identity review. Keep the surface small: other services should ask for
`id`, and read the rest only where they must.
