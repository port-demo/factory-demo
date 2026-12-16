# profile-service

Who is signed in, their contact details and address (PII), and their saved shopping preferences.

| | |
|---|---|
| Team | Identity |
| Tier | **Mission Critical (tier 0), critical**. Every other service and the UI need to know who the user is; an outage blocks the whole shop. |
| Public API | `getCurrentUser()`, `getPreferences()` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `recommendations-service`, `shop-web` |
| Data | One permanent user (Alex Rivera) in `user.js`. Contains email and address (PII): never log or copy it. `preferences.categories` (saved preferred product categories, seed data, not PII) is read with `getPreferences()`. |

Changes here need an Identity review. Keep the surface small: other services should ask for
`id`, and read the rest only where they must.
