# recommendations-service

Rule-based product suggestions for the cart panel.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the section is optional; cart and checkout are unaffected) |
| Public API | `recommend(cart, limit = 3)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products and categories) |
| Consumed by | `shop-web` |
| Data | None stored. Reads the cart lines passed in (product ids only). No profile data, no tracking. |

Rules: take the categories of the cart items. Suggest products of the same category first, then of
complementary categories (Audio with Tech, Drinkware with Bags, Home with Stationery), each in
catalog order. A product already in the cart is never suggested. At most 3. An empty cart gets none.
The result depends on the cart only, so it is the same whoever is signed in. It returns products,
not prices: the UI formats the price with `pricing-service`.
