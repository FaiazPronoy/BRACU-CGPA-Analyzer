# Testing

```bash
npm test
npm run typecheck
npm run build
npx vite preview --port 5181 --strictPort
HB_BASE=http://127.0.0.1:5181/ HB_PROD=1 python tools/browser_checks.py
```

| Level | Where | Covers |
|---|---|---|
| Unit | `src/engine/*.test.ts` | Rules, optimiser, roadmap, persistence |
| Golden data | `*.private.test.ts` | Real sheets, every printed figure |
| Randomised | `knapsack.test.ts` | 150 generated cases against exhaustive search |
| Browser | `tools/browser_checks.py` | Pages, contrast, phone width, reset, backup, CSP, offline |

**Equivalence classes for backups:** valid, not JSON, wrong app, newer version, damaged row, no courses, too large.

**Boundary values:** budget 0 and negative, half credits, a course exactly filling the budget, a target exactly reachable, zero credits left.

**Not measured:** line coverage. Printing is checked by hand.
