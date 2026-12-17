---
name: e2e-test
description: Use when a code change needs an automated test, or to decide whether it needs one
---

Write the smallest test that fails without the change and passes with it.

1. Read the task in my message. No task key or no description? Ask for it.
   The task says what to expect, `git diff HEAD` says where to look.
2. Run the existing specs of the changed pages. If one is red, deal with it first,
   by the rules in `CLAUDE.md`.
3. Describe each new behavior in one sentence. These are the test names.
4. Pick the first row that fits:
   - docs, config, copy, renames, refactoring: no new test. Say so and stop.
   - a function, a query, validation: unit test
   - navigation, server and client together, several components: Playwright
5. Look for a spec and a page object to extend before creating new ones.
6. Prove the tests with `fail-pass.sh`, one at a time. It runs the test on a fast
   and on a slow API, with and without the change. Revert only the part that does
   the work, so the page still has the elements the test clicks. Read both errors.
   They have to be the new assertion, not a click that timed out.
7. Report every requirement of the task with the test that covers it and the
   error without the change, or with "not covered".
