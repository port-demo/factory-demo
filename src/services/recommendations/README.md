# recommendations-service

"Recommended for you" products, picked by simple rules from what is in the cart.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the section is hidden if nothing qualifies; browsing and the cart are unaffected) |
| Public API | `recommend(cart, limit = 3)` from `index.js` |
| Depends on | `catalog-service` (products, categories, stock) |
| Consumed by | `shop-web` |
| Data | Cart contents and catalog data only (product id, category, stock flag). No user data: the profile service is not read, and nothing is stored or logged about the shopper. |

Rule: in-stock products that are not in the cart, those sharing a category with a cart item first,
then the rest, each group ordered by product id, up to `limit`. An empty cart gets none. The rule is
pure and deterministic. Out of scope: personalization, order history, scoring or ML.
