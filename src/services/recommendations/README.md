# recommendation-service

Suggests other products to buy, from the items in the cart and the shopper's profile.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (the cart panel shows popular items if it fails) |
| Public API | `recommend(cart, user?)`, `MAX_RECOMMENDATIONS` from `index.js` |
| Depends on | `catalog-service` (products and categories), `profile-service` (the signed-in user) |
| Consumed by | `shop-web` |
| Data | None stored. Static category rules in `recommendations.js`. |

`recommend` returns `{ products, popular }`: up to 4 products that are not in the cart. Products are
scored by the categories in the cart (same category scores higher than a complementary one). Equal
scores are ordered by a number derived from the user's name, address and email, so different
shoppers see different picks. With an empty cart, nothing relevant, or an error, it returns popular
items and `popular: true`.

**PII.** The profile is read in memory only. It is never logged, stored, copied or sent anywhere.
A change to how profile data is used here needs an Identity review.
