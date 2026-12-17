---
name: e2e-test
description: Use when a code change needs an automated test, or to decide whether it needs one
---

Write the smallest test that fails without the change and passes with it.

1. Read `git diff HEAD`. Describe each new behavior in one sentence.
   These sentences are the test names.
2. Pick the first row that fits:
   - docs, config, copy, renames: no test. Say so and stop.
   - a function, a query, validation: unit test
   - navigation, server and client together, several components: Playwright
3. Look for a spec and a page object to extend before creating new ones.
4. Prove each test with `fail-pass.sh`. Revert only the part that does the work,
   so the page still has the elements the test clicks. Read the error of the
   failing run. It has to be the new assertion, not a click that timed out.
5. Report the error without the change, and any behavior left untested.
