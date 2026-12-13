# profile-service

Who is signed in, their contact details and address, and their saved shopping preferences. Holds PII.

| | |
|---|---|
| Team | Identity |
| Tier | **Mission Critical (tier 0), critical**. Every other service and the UI need to know who the user is; an outage blocks the whole shop. |
| Public API | `getCurrentUser()`, `getPreferredCategories()`, `setPreferredCategories(categories)` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `shop-web` |
| Data | One permanent user (Alex Rivera) in `user.js`. Contains email and address (PII): never log or copy it. Also holds saved preferences (preferred product categories) in `preferences`, kept apart from the PII. |

Changes here need an Identity review. Keep the surface small: other services should ask for
`id`, and read the rest only where they must.

Personalization reads the preferences only, through `getPreferredCategories()`. It never needs the
email or address. Preferences stay in the shop and are not sent to any outside service.
