---
name: fix-scope
description: Fix exactly the triaged bug with the smallest change and a pull request. Use in the Fix stage of the bug line.
---

Input: `scope`, `root_cause`, `test_file` and `files_in_scope` from earlier stages.

- Work on `bugfix/<work item>`. Open a pull request into `buggy`; the factory retargets it to `release/<work item>`.
- Change only the files in `files_in_scope`. Do not touch anything else, do not refactor, do not fix other bugs you see,
  even obvious ones. They belong to other work items.
- Do not edit, rename, skip or weaken the regression test, or any other test. The test is the proof.
- Follow the `shop-conventions` skill for style and service boundaries.
- Run `npm test` and `npm run build`; both must pass, including the regression test.
- Report outcome `success` with `pr_url` and `summary` (markdown: what was wrong, what you changed, the files touched).
- If a checkpoint or reviewer sent it back, read the reason and fix exactly that.
