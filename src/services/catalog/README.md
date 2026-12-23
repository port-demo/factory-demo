# catalog-service

Products and categories: what the shop sells and what it costs.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, medium criticality (browsing degrades; an existing cart and checkout are unaffected) |
| Public API | `listProducts()`, `getProduct(id)`, `listCategories()`, `listInStockProducts()`, `productImage(product)`, `productImageAlt(product)`, `PLACEHOLDER_IMAGE` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `pricing-service`, `recommendation-service`, `shop-web` |
| Data | 16 hardcoded products in `products.js`. Prices are in dollars. Each has `inStock` and `popularity` (hardcoded seed values, not real stock or sales data), `image` (path under `public/`), `imageAlt` and `credit`; photos live in `public/images/products/`, attribution in `public/images/CREDITS.md`. |

Change the product list here only. Never copy a price into another service.
