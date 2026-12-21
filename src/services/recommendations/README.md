# recommendations-service

"Recommended for you" in the cart panel: up to 3 products picked from the cart and the products the user has viewed.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (if it fails, the cart still works and the panel shows fewer or no suggestions) |
| Public API | `recommend(cart, limit = 3)`, `recordView(productId)` from `index.js` |
| Depends on | `catalog-service` (products and categories), `profile-service` (the user id only, to key the stored views) |
| Consumed by | `shop-web` |
| Data | Viewed product ids and counts, kept in the browser's `localStorage` under `recommendations:views:<user id>`. No email, address or other PII is read or stored. No order history, stock data or click tracking exists, and none is added. |

Rules (simple, no machine learning): candidates in a category that is in the cart rank first, then
categories the user has viewed, then everything else. Ties go to the most viewed product, then catalog
order. Products already in the cart are never returned. A view is a click on a product card. If the
stored views cannot be read they are ignored and only the cart is used.
