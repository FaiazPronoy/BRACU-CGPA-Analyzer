# Baseline and current results

Measured on Windows 11, Node 20.17, 24 November 2026.

| Command | On `main` | On `complete-v3` |
|---|---|---|
| `npm test` | 73 tests, 2 timed out on a cold run, 73 passed on a warm run | 109 passed, including 8 on private real sheets |
| `npm run typecheck` | Clean | Clean |
| `npm run build` | Passed | Passed |
| `npm audit --omit=dev --audit-level=high` | Not recorded | 0 vulnerabilities |
| `HB_PROD=1 python tools/browser_checks.py`, against `vite preview` | 11 checks, without the production group | 14 passed |

The 8 private tests need `fixtures/private/`, which is not committed. On GitHub they are skipped, so CI runs 101 tests.
