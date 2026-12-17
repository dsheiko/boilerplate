## E2E tests

- Specs live in `e2e/tests`. Import `test` and `expect` from `./base/fixtures.js`.
- Locators go to page objects in `e2e/tests/base`, with names ending in `Loc`.
- Take the expected result from the task, not from the code.
- Every test creates the data it needs. The seed is random.

When an existing test fails, compare it with the task:
- The task changes this behavior: update the test, and tell me which assertion
  changed and why.
- It doesn't: the code is wrong. Fix the code and leave the test alone.
- Not clear: stop and ask.
