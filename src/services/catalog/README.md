# catalog-service

Products and categories: what the shop sells and what it costs.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, medium criticality (browsing degrades; an existing cart and checkout are unaffected) |
| Public API | `listProducts()`, `getProduct(id)`, `listCategories()`, `productImage(product)`, `productImageAlt(product)`, `popularIds(list?, count?)`, `isPopular(product)`, `PLACEHOLDER_IMAGE` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `pricing-service`, `shop-web` |
| Data | 16 hardcoded products in `products.js`. Prices are in dollars. Each has `image` (path under `public/`), `imageAlt` and `credit`; photos live in `public/images/products/`, attribution in `public/images/CREDITS.md`. Each has a demo `sold` count (all-time units, no real order data). |

"Popular" = the 3 products with the highest `sold`, ties broken by lowest id (`popularIds()`); computed on every call, not cached.

Change the product list here only. Never copy a price into another service.
