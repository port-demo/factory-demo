# Port Shop

A tiny e-commerce app used as the target repo for a Port factory line demo. It looks like Port (the
Anchor design system, light theme) and is split into small services so the Port catalog has real
structure to model.

- 16 hardcoded products, one permanent user (Alex Rivera), a cart pre-loaded with 2 items
- Flat shipping of $7.99 (the free-shipping tracker is the feature the factory line will add)

## Structure

| Service | Team | Tier | Owns |
|---|---|---|---|
| `profile-service` | Identity | Mission Critical (tier 0) | the signed-in user, contact details and address (PII), saved category preferences |
| `cart-service` | Commerce | Customer facing | the user's cart |
| `pricing-service` | Commerce | Customer facing | line totals, shipping, the free-shipping tracker |
| `catalog-service` | Storefront | Customer facing | products and categories |
| `recommendations-service` | Storefront | Customer facing | "Recommended for you": up to 4 products from the cart and saved category preferences |
| `shop-web` | Storefront | Customer facing | the React UI in `src/` |

```
src/services/<name>/   index.js (the only public surface), tests, README with team, tier and contract
src/design/            Port design system tokens and primitives (Button, Label, ProgressBar, glyph)
src/components/        UI components; they render and call services, nothing else
catalog/port-shop.json the Port catalog entities for all of the above
```

Services import each other only through `index.js`; `src/services/boundaries.test.js` enforces it
and pins the dependency graph.

## Port catalog

`catalog/port-shop.json` records the entities in the Port catalog: three teams, the `Port Shop`
domain, one `service` per row above, and one `api` per service. They use the existing `service`,
`api`, `domain` and `_team` blueprints, no new ones, and link to the existing `factory-demo`
repository entity. Identifiers are prefixed `port-shop-` because the org catalog is shared. Each
service's `readme` property is its `README.md`. When you change a service's team, tier or
dependencies, change the service README, `catalog/port-shop.json` and the Port entity together.

## Run

```
npm install
npm run dev   # http://localhost:5173, hot reloads on every change in src/
```

## Follow main (demo mode)

`npm run dev:sync` runs Vite and polls `origin/main` every 5s. When the factory line merges a PR,
the working tree fast-forwards and the browser hot-reloads. Needs a clean tree on `main`
(untracked files are fine). Tune with `SYNC_INTERVAL_MS` and `SYNC_BRANCH`.

## Previews and parallel demos

`main` is the baseline and never changes (it's locked). Each work item gets its own copy of the app, so many people
can run the factory line at once:

```
main
 └─ release/wi-XXXX   created from main for each work item; the release stage merges into it
     └─ factory/wi-XXXX → PR into release/wi-XXXX
```

`.github/workflows/pr-preview.yml` does the work:

- A PR from `factory/wi-XXXX` into `main` is retargeted to `release/wi-XXXX` (created from `main` if needed).
- Every PR is built and published at `https://port-demo.github.io/factory-demo/pr-<number>/`. The link is posted on
  the PR and reported to the Port work item as the `preview_url` artifact (or as progress, if the stage's schema
  doesn't allow `preview_url`).
- Every push to `release/wi-XXXX` is published at `https://port-demo.github.io/factory-demo/release-wi-XXXX/`.

`demo-reset` with a work item cleans up only that work item. Without one, it cleans up every work item.
