# recommendations-service

"You might also like": suggests products to add, based on what is in the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart, prices and checkout work without it) |
| Public API | `recommend(cart, limit = 3)`, `DEFAULT_LIMIT` from `index.js` |
| Depends on | `catalog-service` (products and their categories) |
| Consumed by | `shop-web` (cart panel) |
| Data | The cart only: product ids, quantities and catalog categories. It does not read the profile (name, email, address), stores nothing and makes no network calls. |

## Rules

1. Categories in the cart are ranked by total quantity, highest first. Ties go to the category that comes first in the catalog.
2. Candidates are the catalog products in those categories that are not already in the cart: highest-ranked category first, then catalog order.
3. At most `limit` (default 3) are returned. Fewer candidates give fewer; none, or an empty cart, gives `[]`.
4. It is a pure function of the cart, so the UI recomputes it on every cart change.

The catalog has no stock field, so out-of-stock handling does not apply. Tags, complementary products,
profile signals and past orders are out of scope.
