# recommendation-service

Suggests other products to buy, from the items in the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the suggestions disappear; browsing, cart and checkout are unaffected) |
| Public API | `recommend(cart, limit?)`, `popularProducts(cart?, limit?)`, `MAX_RECOMMENDATIONS`, `POPULAR_PRODUCT_IDS` from `index.js` |
| Depends on | `catalog-service` (products, categories) |
| Consumed by | `shop-web` |
| Data | Cart lines (product ids) passed in by the caller, and the product catalog. Nothing else: no profile, name, email or address is read, and nothing is stored or logged. |
| Rules | Up to 4 products from the categories in the cart, never one already in the cart. With no such product (empty cart, or nothing left in those categories) it returns popular products, still excluding cart items. Popular is the fixed ranked list `POPULAR_PRODUCT_IDS`, as there is no sales data yet. |

It must not import `profile-service`.
