# Port Shop

A tiny e-commerce app used as the target repo for a Port factory line demo. It looks like Port (the
Anchor design system, light theme) and is split into small services so the Port catalog has real
structure to model.

- 16 hardcoded products, one permanent user (Alex Rivera), a cart pre-loaded with 2 items
- Flat shipping of $7.99 (the free-shipping tracker is the feature the factory line will add)

## Structure

| Service | Team | Tier | Owns |
|---|---|---|---|
| `profile-service` | Identity | Mission Critical (tier 0) | the signed-in user, contact details and address (PII) |
| `cart-service` | Commerce | Customer facing | the user's cart |
| `pricing-service` | Commerce | Customer facing | line totals, shipping, the free-shipping tracker |
| `catalog-service` | Storefront | Customer facing | products and categories |
| `recommendations-service` | Commerce | Customer facing | products suggested under the cart from past purchases and the cart |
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

## Factories you run yourself

Two command-line tools in this repo work on the shop from your own machine:

- [byo-factory](byo-factory/README.md): your own agents, governed by a Port factory line with checkpoints and approvals.
- [shadow-factory](shadow-factory/README.md): one agent that takes a task and opens a pull request, with no Port.

## Previews and parallel demos

`feature` (the clean app) and `buggy` (the app with known bugs) are the baselines and never change (lock them). `main`
is the repo's default branch and holds the pipeline code. Each work item gets its own copy of the app, so many people
can run the factory lines at once:

```
feature                                   buggy
 └─ release/wi-XXXX                        └─ release/wi-XXXX      created from the line's baseline per work item
     └─ factory/wi-XXXX → PR                   └─ bugfix/wi-XXXX → PR into release/wi-XXXX
        (idea_to_production line)                 (bug line)
```

Previews: `/feature/` and `/buggy/` are the baselines; `/pr-<number>/` is a PR; `/release-wi-XXXX/` is a work item's
released result. `.github/workflows/pr-preview.yml` does the work:

- A PR from `factory/wi-XXXX` or `bugfix/wi-XXXX` into a baseline is retargeted to `release/wi-XXXX`, created from `feature`
  (for `factory/`) or `buggy` (for `bugfix/`). Until `feature` exists, `factory/` work starts from `main`.
- Every PR is built and published at `https://port-demo.github.io/factory-demo/pr-<number>/`. The link is posted on
  the PR and reported to the Port work item as the `preview_url` artifact (or as progress, if the stage's schema
  doesn't allow `preview_url`).
- Every push to `release/wi-XXXX` is published at `https://port-demo.github.io/factory-demo/release-wi-XXXX/`.
- Every push to `main`, `feature` or `buggy` publishes that baseline at `/main/`, `/feature/` or `/buggy/`.

Nothing a run creates is ever merged into a baseline, so every run starts clean. A bug-line regression test lives only on
that run's `bugfix/wi-XXXX` and `release/wi-XXXX`.

`demo-reset` with a work item cleans up only that work item. Without one, it cleans up every work item.
