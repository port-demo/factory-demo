# recommendations-service

"You might also like" suggestions for the cart panel. Rule-based, no ML.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the block is hidden if it fails; cart and checkout are unaffected) |
| Public API | `recommend(cart, limit = 3)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products and categories) |
| Consumed by | `shop-web` |
| Data | Cart lines (product ids) and catalog categories only. Reads no profile data, so no PII is used, logged or stored. A fixed popularity order (product ids) lives in `recommendations.js`. |

Rules: products from the same categories as the cart items come first, then popular items. A product
already in the cart is never recommended. An empty cart gets the popular items. Cart lines with an
unknown product id are ignored. Prices are not copied: the UI formats `product.price` with pricing-service.
