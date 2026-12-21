---
name: verify-release
description: Check a released bug fix on its live release preview by repeating the original steps. Use in the Verify release stage of the bug line.
---

Input: `release_url`, `repro_steps`, `scope` and `out_of_scope` from earlier stages.

1. Open `release_url` (it can take a minute to go live after the merge; retry for up to three minutes).
2. Repeat the `repro_steps` on the release preview. For each problem in `scope`, record what you did, what you saw
   and whether it now matches the expected behaviour.
3. Sanity pass: the page loads, products show with prices, add to cart and the cart total respond. Record anything broken
   that is NOT listed in `out_of_scope`.
4. Scope check: compare `/buggy/` (same site, `buggy/` instead of `release-<work item>/`) with the release for each
   `out_of_scope` item. They should still behave as before. A fix that changed them went beyond its scope; report it.
5. Report artifacts: `verified` (true only if every problem in scope is fixed, the sanity pass is clean and the scope check
   holds) and `verification_report` (markdown: one line per check, with PASS or FAIL). Report outcome `success` if
   `verified` is true; otherwise outcome `failed` with the failing checks as the reason.

Use a headless browser if the environment has one. Otherwise load the page and its built script and exercise the
behaviour in `node`, and say in the report which method you used.
