# profile-service

Who is signed in, and their contact details and address. Holds PII.

| | |
|---|---|
| Team | Identity |
| Tier | **Mission Critical (tier 0), critical**. Every other service and the UI need to know who the user is; an outage blocks the whole shop. |
| Public API | `getCurrentUser()`, and the theme preference helpers `loadTheme()`, `saveTheme()`, `toggleTheme()`, `resolveTheme()` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `shop-web` |
| Data | One permanent user (Alex Rivera) in `user.js`. Contains email and address (PII): never log or copy it. The light/dark theme choice is the only other data: one value in the browser's local storage, never sent anywhere. |

Changes here need an Identity review. Keep the surface small: other services should ask for
`id`, and read the rest only where they must.
