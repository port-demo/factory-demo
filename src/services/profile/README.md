# profile-service

Who is signed in, their contact details and address, and their favorite product categories. Holds PII.

| | |
|---|---|
| Team | Identity |
| Tier | **Mission Critical (tier 0), critical**. Every other service and the UI need to know who the user is; an outage blocks the whole shop. |
| Public API | `getCurrentUser()` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `shop-web` (passes `favoriteCategories` on to `recommendation-service`) |
| Data | One permanent user (Alex Rivera) in `user.js`. Contains email and address (PII): never log or copy it. `favoriteCategories` is a list of category names (not PII) used for recommendations. |

Changes here need an Identity review. Keep the surface small: other services should ask for
`id`, and read the rest only where they must.
