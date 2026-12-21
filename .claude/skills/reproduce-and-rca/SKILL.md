---
name: reproduce-and-rca
description: Reproduce a triaged shop bug with a failing regression test and write its root cause. Use in the Reproduce and RCA stage of the bug line.
---

Input: the triage artifacts in the work item (`scope`, `expected`, `actual`, `suspected_service`).

## 1. Branch
From a fresh checkout of `buggy`, create `bugfix/<work item>` and push it. Never push to `buggy` or any `release/` branch.

## 2. Reproduce
- Reproduce exactly the bugs in `scope`. Do not investigate anything in `out_of_scope`.
- Prefer driving the service functions with `node`. Describe the steps a user would take in the UI as `repro_steps`.

## 3. Regression test
- Add one test file `src/services/<service>/regression-<work item>.test.js` (node:test, same style as the tests next to it).
- It asserts the EXPECTED behaviour, one test per problem in scope, so it fails on the buggy code.
- Run `npm test` and confirm it fails only because of the bug, and that every other test still passes.
- Commit and push the test to `bugfix/<work item>`. The test belongs to this run only: it never goes to another branch.

## 4. Root cause
Write `root_cause` in markdown: the file and function, the line or expression that is wrong, why it produces the
symptom, and why the existing tests did not catch it. Name the smallest change that would fix it, without making it.

## 5. Report
Artifacts: `repro_steps` (markdown), `root_cause` (markdown), `test_file` (path), `failing_tests` (list of test
names), `files_in_scope` (the source files a fix is allowed to touch) and `failing_test_commit` (the SHA of the commit
you pushed with the failing test, from `git rev-parse HEAD`).
If you cannot reproduce it, report outcome `needs_info` with what you tried.
