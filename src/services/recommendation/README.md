# recommendation-service

Suggests products to add, from what the shopper bought before and what is in their cart.

| | |
|---|---|
| Team | Commerce |
| Tier | Customer facing, low criticality (a failure hides the suggestions; the cart still works) |
| Public API | `recommend(cart, purchaseHistory)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products and their categories) |
| Consumed by | `shop-web` |
| Data | None stored. Takes the cart lines and a list of past purchased product ids as input. |

`recommend` returns up to 3 catalog product ids, best first. A product scores by category: +2 when
its category appears in the past purchases, +1 when it appears in the cart. Products already in the
cart are excluded, products with no score are never returned (no popular-items fallback), and ties
keep catalog order. It throws on malformed input, so callers should treat a failure as "no
recommendations". It returns ids only: prices stay in catalog and pricing.
