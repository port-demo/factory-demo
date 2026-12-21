---
name: triage-bug
description: Decide whether a bug report on the shop app is a real bug, not a bug, a feature request or too unclear, and scope it. Use in the Triage stage of the bug line.
---

Triage decides what the run does next. The repository is the only source of truth: there is no ticket history,
so never look for duplicates and never assume a bug was already fixed or reported.

## 1. Gather evidence
- Read the report in the work item.
- Read `src/README.md` and `src/services/*/README.md`. They state the design intent (for example flat shipping of
  $7.99, free at a $75.00 subtotal, one permanent signed-in user, cart never stores a price).
- Read the code of the service the report points to, and check the behaviour the report describes against it.
  You may run the services with `node` or run `npm test`. Do not change any file.

## 2. Classify (exactly one)
| classification | when | example |
|---|---|---|
| `bug` | The code does something that contradicts the design intent or common sense, and you can point to why. | a behaviour the report describes that the code and README contradict |
| `not_a_bug` | The app does what its README and code say. Quote the sentence or line that shows it. | "Shipping should be free at $50" (design is $75); "There is no login page" (one permanent user) |
| `feature_request` | The report asks for something the shop does not do yet. | "Add a wishlist" |
| `needs_info` | You cannot tell what is wrong or where. Missing which product, what was clicked, what was expected, or what was seen. | "Something is off in the shop", "It does not work" |

Rules:
- A report with several problems is classified by its parts: scope covers exactly the problems named, nothing more.
- Do not widen scope. If you notice another bug that was not reported, list it under `out_of_scope` and move on.
- If part of the report is a bug and part is not, classify `bug` and put the rest in `not_covered` with the reason.
- For `needs_info`, ask at most three specific questions the requester can answer in one line each. Never ask
  something you can find out from the code.

## 3. Severity (for `bug` only)
- `S1`: money or totals are wrong (subtotal, shipping, total, price display).
- `S2`: a user cannot complete an action (add, remove, see their name).
- `S3`: cosmetic or minor.

## 4. Report
Artifacts: `classification`, `summary` (markdown: what the user reported, in one or two sentences),
`expected`, `actual`, `suspected_service` (`cart`, `pricing`, `profile`, `catalog` or `ui`), `severity`,
`scope` (list of the exact problems to fix), `out_of_scope` (list), and `reason` (why this classification, quoting the
README or code you relied on).
For `needs_info` report outcome `needs_info` with the questions as the reason.
For `not_a_bug` and `feature_request` report outcome `rejected` with `reason` (quote the README sentence or code that
shows why). That ends the run: nothing is fixed and no branch is created.
For `bug`, the stage instructions also ask you to write the `plan-<work item>` entity linked to the affected service; the
catalog uses that service to calculate the risk of the fix.
