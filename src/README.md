# shop-web

The Port Shop web app: product grid, cart panel, header and the free-shipping tracker and the cart's "You might also like" block. It renders;
all rules live in the services it calls.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, high criticality. It is the shop. |
| Stack | React 18 and Vite, built on the Port design system tokens in `design/` |
| Depends on | `profile-service`, `catalog-service`, `cart-service`, `pricing-service`, `recommendations-service` |
| Rule | Components import services only through their `index.js` and never re-implement pricing. |

Layout: `App.jsx` and `components/` are the UI, `design/` holds the design system tokens and
primitives, `services/` holds the five services.
