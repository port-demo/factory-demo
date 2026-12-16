# catalog-service

Products and categories: what the shop sells and what it costs.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, medium criticality (browsing degrades; an existing cart and checkout are unaffected) |
| Public API | `listProducts()`, `getProduct(id)`, `getRecommendations(id, min = 3)` (same category first, then other categories until there are at least `min`; never the product itself), `listCategories()`, `productImage(product)`, `productImageAlt(product)`, `PLACEHOLDER_IMAGE` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `pricing-service`, `shop-web` |
| Data | 16 hardcoded products in `products.js`. Prices are in dollars. Each has a short `description`, `image` (path under `public/`), `imageAlt` and `credit`; photos live in `public/images/products/`, attribution in `public/images/CREDITS.md`. |

Change the product list here only. Never copy a price into another service.
