# catalog-service

Products and categories: what the shop sells and what it costs.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, medium criticality (browsing degrades; an existing cart and checkout are unaffected) |
| Public API | `listProducts()`, `getProduct(id)`, `listCategories()`, `listRecommendations(categories, excludeIds, limit)`, `productImage(product)`, `productImageAlt(product)`, `PLACEHOLDER_IMAGE`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `pricing-service`, `shop-web` |
| Data | 16 hardcoded products in `products.js`. Prices are in dollars. Each has `image` (path under `public/`), `imageAlt` and `credit`; photos live in `public/images/products/`, attribution in `public/images/CREDITS.md`. |

`listRecommendations` returns up to `limit` (default `MAX_RECOMMENDATIONS`, 3) products from the given categories, skipping `excludeIds`; the cart panel uses it for "Recommended for you".

Change the product list here only. Never copy a price into another service.
