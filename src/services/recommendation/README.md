# recommendation-service

Suggests up to 3 other products for the cart panel, based on the categories of the items in the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, medium criticality (the cart works without it) |
| Public API | `suggestionsFor(cart)`, `MAX_SUGGESTIONS` from `index.js` |
| Depends on | `catalog-service` (products and categories), `profile-service` (the user id only) |
| Consumed by | `shop-web` |
| Rules | Suggestions come from categories related to the cart's items and are never already in the cart. With an empty cart, nothing related, or an error, popular products are shown. |
| Data | Cart lines, the catalog, and the user id (used only to keep the order stable per user). No name, email or address is read. Nothing is stored, logged or sent anywhere. |
