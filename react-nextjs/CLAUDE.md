## E2E tests

- Specs live in `e2e/tests`. Import `test` and `expect` from `./base/fixtures.js`.
- Locators go to page objects in `e2e/tests/base`, with names ending in `Loc`.
- Tag every new test with its task: `test( "title", { tag: "@DEMO-123" }, async ...`.
  Unit tests have no tags, start their names with the key.
- Take the expected result from the task, not from the code.
- Every test creates the data it needs. The seed is random.
- Run them with `npm --prefix e2e run -s test:dev`, the app is on port 3000.

When an existing test fails, compare it with the task I'm working on:
- The task changes this behavior: update the test, and tell me which assertion
  changed and why.
- It doesn't: the code is wrong. Fix the code and leave the test alone.
- Not clear: stop and ask. Name the task from the tag of the failing test.
