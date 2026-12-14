# profile-service

Who is signed in, and their contact details and address. Holds PII.

| | |
|---|---|
| Team | Identity |
| Tier | **Mission Critical (tier 0), critical**. Every other service and the UI need to know who the user is; an outage blocks the whole shop. |
| Public API | `getCurrentUser()`, `getOrderHistory(userId)`, `getProductOrderCounts()` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `recommendation-service`, `shop-web` |
| Data | One permanent user (Alex Rivera) in `user.js`. Contains email and address (PII): never log or copy it. Seed past orders in `orders.js` (product ids and quantities only, no PII). |

Changes here need an Identity review. Keep the surface small: other services should ask for
`id`, and read the rest only where they must.
