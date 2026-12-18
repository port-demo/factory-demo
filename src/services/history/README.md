# history-service

Remembers which products the signed-in user has added to their cart, so other services can personalise.

| | |
|---|---|
| Team | Commerce |
| Tier | Customer facing, low criticality (recommendations degrade gracefully without it) |
| Public API | `loadHistory()`, `recordAdd(productId)` from `index.js` |
| Depends on | `profile-service` (user id only, for the storage key) |
| Consumed by | `cart-service` (records every add), `shop-web` (reads it for recommendations) |
| Data | Product ids only, each once, in the browser's localStorage under `shop-history:<user id>`. No email, address or other PII is read or stored, and nothing leaves the browser. Falls back to memory when localStorage is unavailable. |
