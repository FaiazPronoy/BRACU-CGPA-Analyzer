# Audit

Checked against the code on 24 November 2026, on branch `complete-v3`.

| ID | Finding | Result | Fix | Test |
|---|---|---|---|---|
| C1 | The engine is copied into Course Compass | Confirmed, five files byte-identical | Drift check lives in the Compass repo, which holds the copy | Compass CI |
| C2 | Saved data had no schema version | Confirmed | `src/engine/persist.ts`, versioned parse and migrate | `persist.test.ts` |
| C3 | No export or restore | Confirmed | `components/Backup.tsx` | `persist.test.ts`, browser check "a saved backup restores every course" |
| C4 | CI ran on push only, without typecheck or browser checks | Confirmed | `.github/workflows/pages.yml` | Runs in CI after a push. Not yet run on GitHub |
| C5 | README named the wrong fonts and test count | Confirmed | README updated | Read by hand |

## Found while working

| Finding | Fix |
|---|---|
| The two real-sheet tests timed out at 5 seconds on a cold pdf.js load. The assertions were correct | Per-test timeout of 30 seconds, assertions unchanged |
| A course the reader could not parse was dropped silently | `ParsedSheet.skipped`, shown in the check dialog |

## Not built

Bangla, and a share card that hides name and ID. The existing "Save as image" contains no name or ID. Line coverage is not measured, because no coverage tool is installed.
