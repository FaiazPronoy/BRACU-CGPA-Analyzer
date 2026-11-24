# Traceability

| Requirement | Code | Test |
|---|---|---|
| FR1 | `src/engine/gradesheet.ts` `readGradeSheet`, `parsePages` | `sheets.private.test.ts`, browser check on real sheets |
| FR2 | `gradesheet.ts` `checkSheet`, `components/SheetCheck.tsx` | `sheets.private.test.ts` |
| FR3 | `ParsedSheet.skipped` | `sheets.private.test.ts` asserts none on real sheets |
| FR4 | `pages/Courses.tsx`, `sample.ts` | Browser checks load the sample on every page |
| FR5 | `pages/Home.tsx`, `grades.ts` `standingOf`, `levelOf`, `honourOf` | `grades.test.ts` |
| FR6 | `grades.ts` `countedAttempts`, `totals`, `gpaOf` | `grades.test.ts` |
| FR7 | `boost.ts` `candidates`, `bestPlan` | `boost.test.ts` |
| FR8 | `boost.ts` `bestWithinCredits` | `knapsack.test.ts` |
| FR9 | `targets.ts` `planTarget` | `targets.test.ts` |
| FR10 | `roadmap.ts` `roadmap` | `roadmap.test.ts` |
| FR11 | `roadmap.ts` `compareScenario`, `pages/Plan.tsx` | `roadmap.test.ts` |
| FR12 | `persist.ts` `parseSaved`, `store.tsx` | `persist.test.ts` |
| FR13 | `persist.ts` `makeBackup`, `readBackup`, `components/Backup.tsx` | `persist.test.ts`, backup browser check |
| FR14 | `Home.tsx`, print rules in `styles.css` | Checked by hand only |
| FR15 | `public/sw.js`, `main.tsx` | Offline browser check |
