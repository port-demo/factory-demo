# recommendations-service

Suggests up to 3 products for the cart panel from the cart and the user's past orders, using simple rules.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the block hides if it fails; cart and checkout are unaffected) |
| Public API | `getRecommendations(cart, userId)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products, categories, stock, popularity) |
| Consumed by | `shop-web` |
| Data | Sample past orders in `index.js`, keyed by user id. Product ids only, no name, email or address (no PII). No browsing history, tracking or network calls. The caller passes the user id; this service does not read `profile-service`. |
| Rules | +2 for a category in the cart, +1 for a category in past orders, popularity breaks ties. Products in the cart and out-of-stock products are excluded. With no cart and no history, the most popular in-stock products. Empty list when nothing qualifies. |
