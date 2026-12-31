---
name: verify-release
description: Confirm a released shop bug fix on its live release preview by repeating the original steps. Use in the Verify release stage of the bug line.
---

Input: `release_url`, `repro_steps`, `scope` and `out_of_scope` from earlier stages.

1. Wait for `release_url` to serve the app (200, not the releasing page) with the bounded `curl` loop in `browser-check` (it can take a minute to go live
   after the merge). Only then open it in the browser.
2. Repeat the `repro_steps` on the release preview. For each problem in `scope`, record what you did, what you saw
   and whether it now matches the expected behaviour.
3. Sanity pass: the page loads, products show with prices, add to cart and the cart total respond. Run the same checks on
   `/buggy/`. Anything broken on the release but fine on `/buggy/` is a regression: mark it FAIL. Anything broken the same
   way on both builds is an existing defect of the baseline that this fix did not cause: list it under "Other known
   defects" in the report as INFO. It never fails the verification, and it is not a reason to set `verified` to false.
4. Scope check: compare `/buggy/` (same site, `buggy/` instead of `release-<work item>/`) with the release for each
   `out_of_scope` item. They should still behave as before. A fix that changed them went beyond its scope; report it.
5. Screenshots: take a screenshot for each check on the release preview, and on `/buggy/` for the scope checks, and
   embed them in the report next to the line they support. `browser-check` shows how to take and upload them.
6. Report artifacts: `verified` (true only if every problem in scope is fixed, the sanity pass shows no regression and the scope check
   holds) and `verification_report` (markdown: one line per check, with PASS or FAIL, each followed by its screenshot). Report outcome `success` if
   `verified` is true; otherwise outcome `failed` with the failing checks as the reason.

Do the browser work with the `browser-check` skill (Playwright and Chromium are preinstalled). Load it with `load_skill`
before you start (never read skill files from `/workspace`: that checkout can be stale), follow its "Never hang" rules,
and say in the report which checks ran in the browser. If a browser step fails twice, stop and report `failed` with the
error text instead of trying a third approach.
