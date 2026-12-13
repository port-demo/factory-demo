# recommendations-service

Suggests products for the cart from the categories of the items in it and from the user's saved
preferred categories.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (suggestions are optional; the cart and checkout work without them) |
| Public API | `suggestProducts(cart, preferredCategories, limit?)`, `MAX_SUGGESTIONS` from `index.js` |
| Depends on | `catalog-service` |
| Consumed by | `shop-web` |
| Data | None stored. Reads the cart and preferred category names passed in, and the product list. |

Rules: candidates are products in a category of any cart item or in a preferred category;
products already in the cart are never suggested; a product matching both ranks first, then lower
product id; at most `MAX_SUGGESTIONS` (3). An empty cart shows products from the preferred
categories, and nothing when there are none.

It takes preferences as an argument and does not depend on `profile-service`, so it never sees
the user's email or address. Never log or copy profile data here.
