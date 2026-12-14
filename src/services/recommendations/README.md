# recommendations-service

Suggests similar products for the product detail view.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the detail view still works without the "Similar products" section) |
| Public API | `listSimilarProducts(productId, limit = 3)`, `DEFAULT_LIMIT` from `index.js` |
| Depends on | `catalog-service` (products, categories, prices) |
| Consumed by | `shop-web` |
| Data | None of its own. Computed on the fly from the catalog: no user data, no personalization, no tracking. |
| Rules | Same category as the open product, never the product itself, closest price first, lower id on a tie, at most 3. An unknown id or a category with no other product gives an empty list. |
