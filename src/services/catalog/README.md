# catalog-service

Products and categories: what the shop sells and what it costs.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, medium criticality (browsing degrades; an existing cart and checkout are unaffected) |
| Public API | `listProducts()`, `getProduct(id)`, `listCategories()`, `listPopularProducts()`, `productImage(product)`, `productImageAlt(product)`, `PLACEHOLDER_IMAGE` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `pricing-service`, `recommendations-service`, `shop-web` |
| Data | 16 hardcoded products in `products.js`. Prices are in dollars. `popularityRanking` is a fixed list of product ids, most popular first (no sales data exists). Each has `image` (path under `public/`), `imageAlt` and `credit`; photos live in `public/images/products/`, attribution in `public/images/CREDITS.md`. |

Change the product list here only. Never copy a price into another service.
