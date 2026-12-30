# recommendations-service

Related products for the cart: what else the shopper might add, based on what is already in the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (suggestions are optional; the cart and checkout work without them) |
| Public API | `relatedProducts(productIds)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products and their categories) |
| Consumed by | `shop-web` |
| Data | None of its own. It reads the cart's product ids (passed in) and the catalog's categories. No user data, no personalization, no browsing history, no tracking and no storage. |

Rule: suggestions are products from the same category as an item in the cart, never a product already in the cart, at most 3.
Categories are taken in the order they first appear in the cart, products in catalog order. With no candidates the result is empty.
