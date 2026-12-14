<!-- project-scaffold:begin -->
# password-strength-checker
Command-line password strength checker for the CSCE 201 project (Node >= 20, ES modules, no dependencies).

## Commands
- No install needed (no dependencies).
- Run: `node src/cli.js <password>`
- Test: `npm test` (node's built-in test runner; tests in `tests/`)
- Done means `npm test` passes.

## Conventions
- Checks live in `src/checks/`, one file per check, each with a matching test in `tests/checks/`.
- The common-password list is `data/common-passwords.txt`.
- Don't reorganize folders unless asked.
<!-- project-scaffold:end -->
