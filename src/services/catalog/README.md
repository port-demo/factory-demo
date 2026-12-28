# catalog-service

Products and categories: what the shop sells and what it costs.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, medium criticality (browsing degrades; an existing cart and checkout are unaffected) |
| Public API | `listProducts()`, `getProduct(id)`, `listCategories()`, `productImage(product)`, `productImageAlt(product)`, `recommendProducts(productIds, limit = 3)`, `PLACEHOLDER_IMAGE` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `pricing-service`, `shop-web` |
| Data | 16 hardcoded products in `products.js`. Prices are in dollars. Each has `image` (path under `public/`), `imageAlt` and `credit`; photos live in `public/images/products/`, attribution in `public/images/CREDITS.md`. |

`recommendProducts` returns the products that go with the given ids, using the category pairings in `index.js`.
It takes ids rather than a cart, so catalog keeps no dependencies.

Change the product list here only. Never copy a price into another service.
