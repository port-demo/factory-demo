# catalog-service

Products and categories: what the shop sells and what it costs.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, medium criticality (browsing degrades; an existing cart and checkout are unaffected) |
| Public API | `listProducts()`, `getProduct(id)`, `listCategories()`, `productImage(product)`, `productImageAlt(product)`, `listPopularProducts()`, `popularityOf(id)`, `PLACEHOLDER_IMAGE` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `pricing-service`, `recommendations-service`, `shop-web` |
| Data | 16 hardcoded products in `products.js`. Prices are in dollars. Each has `image` (path under `public/`), `imageAlt` and `credit`; photos live in `public/images/products/`, attribution in `public/images/CREDITS.md`. |

Popularity scores (a stand-in for sales data) are in `popularity.js`.

Change the product list here only. Never copy a price into another service.
