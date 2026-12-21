# recommendation-service

"Recommended for you" on the cart page: products to suggest from what is in the cart and what the user viewed.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (if it fails or returns nothing, the section is hidden and the cart is unaffected) |
| Public API | `recommend({ cartItems, viewedIds, limit })` and `DEFAULT_LIMIT` (4) from `index.js` |
| Depends on | `catalog-service` (products, categories, availability) |
| Consumed by | `shop-web` |
| Data | None of its own. Input is the cart lines and viewed product ids (from `profile-service`); no PII, nothing logged or sent to a server. |

Rules (no external service):

1. Candidates are products in the same category as a cart item (score 2) or as a viewed product (score 1); a product matching both scores 3.
2. Products already in the cart and unavailable products are never recommended.
3. Highest score first; ties are broken by product id for a stable order.
4. At most `limit` products (default 4). No cart and no history returns an empty list.
