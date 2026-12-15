# recommendation-service

Suggests products to add, based on what is in the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, medium criticality (the shop works without it) |
| Public API | `recommend(cart, limit = 4)`, `DEFAULT_LIMIT`, `TOP_SELLERS` from `index.js` |
| Depends on | `catalog-service` (products and categories) |
| Consumed by | `shop-web` |
| Rules | Products in the same categories as the cart items come first, then top sellers in rank order. Cart items are never suggested, there are no repeats, and at most `limit` items are returned (an empty list when every product is in the cart). |
| Data | Cart lines (product ids) and catalog categories only. The top-seller ranking is a hardcoded list standing in for sales data. No user data is read, stored or logged. |
