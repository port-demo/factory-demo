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
| Rules | Never the product itself. Same-category products come first; if there are fewer than 3, the list is filled from other categories. Within each group: closest price first, lower id on a tie. At most 3. An unknown id gives an empty list. |
