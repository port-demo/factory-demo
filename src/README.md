# shop-web

The Port Shop web app: product grid, cart panel, header and the free-shipping tracker. It renders;
all rules live in the services it calls.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, high criticality. It is the shop. |
| Stack | React 18 and Vite, built on the Port design system tokens in `design/` |
| Depends on | `profile-service`, `catalog-service`, `cart-service`, `pricing-service`, `recommendations-service` |
| Rule | Components import services only through their `index.js` and never re-implement pricing. |

The cart shows a "You might also like" list from `recommendations-service` and lets the user
change their saved preferred categories. Suggestions appear in the cart only.

Layout: `App.jsx` and `components/` are the UI, `design/` holds the design system tokens and
primitives, `services/` holds the five services.
