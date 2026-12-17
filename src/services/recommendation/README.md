# recommendation-service

"Recommended for you" products for the cart panel, from the cart contents and the user's saved preferred categories.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (if it fails the cart and checkout still work) |
| Public API | `recommend(cart, user)`, `MAX_RECOMMENDATIONS`, `CART_CATEGORY_SCORE`, `PREFERENCE_SCORE` from `index.js` |
| Depends on | `catalog-service` (products, stock, popularity) |
| Consumed by | `shop-web` |
| Rules | Score = same category as a cart item (+2) + category in `user.preferredCategories` (+1). Highest score first, ties by popularity. Never the cart items, never out-of-stock products. At most 3. A score of 0 still qualifies, so popular in-stock products are the fallback; an empty list means nothing is in stock. |
| Data | Personalization, computed in the browser. Reads only the cart lines and `user.preferredCategories`. It never reads name, email, address or orders, and it never logs, stores or sends anything. No tracking or analytics events. |

`recommend` is a pure function of its arguments, so the UI recomputes it on every cart change.
