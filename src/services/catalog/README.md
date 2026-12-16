# catalog-service

Products and categories: what the shop sells and what it costs.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, medium criticality (browsing degrades; an existing cart and checkout are unaffected) |
| Public API | `listProducts()`, `getProduct(id)`, `listCategories()`, `recommendProducts(cartProductIds, limit = 3)`, `RECOMMENDATION_LIMIT`, `productImage(product)`, `productImageAlt(product)`, `PLACEHOLDER_IMAGE` from `index.js` |
| Depends on | nothing |
| Consumed by | `cart-service`, `pricing-service`, `shop-web` |
| Data | 16 hardcoded products in `products.js`. Prices are in dollars. Each has `image` (path under `public/`), `imageAlt` and `credit`; photos live in `public/images/products/`, attribution in `public/images/CREDITS.md`. |

`recommendProducts` returns up to `limit` products (default 3) from the same categories as the given cart product ids, in catalog order, never including the ids passed in. It reads cart product ids only: no profile data. An empty cart gives an empty list. The catalog has no stock field, so every product counts as in stock.

Change the product list here only. Never copy a price into another service.
