# Viva guide: BRACU CGPA Analyzer

## 60 second explanation

It is a private CGPA planner for BRACU students. You upload the grade sheet PDF from Connect. The app reads it in the browser, recalculates every semester, and proves the result by comparing it with what the sheet prints. Then it tells you which repeats or retakes raise your CGPA most, what a target needs, and how to spread it over semesters. There is no server, so grades never leave the device.

## 5 minute demo

1. Open the site and press **Or try a sample student**.
2. Point at the ring and ledger, then **Best next move**.
3. Open **Repeat or Retake**. Change the course count, then **Best use of your credits**.
4. Open **Plan ahead**, then **Reach a target**. Show the roadmap.
5. Back on **My CGPA**, press **Save a backup**, then start over and **Restore a backup**.
6. Turn the network off in DevTools and reload to show it works offline.

## Critical flow in the code

1. `readGradeSheet` in `src/engine/gradesheet.ts` loads pdf.js and extracts text with x and y positions.
2. `parsePages` finds rows by course code and matches cells by column position.
3. `fillMissingCredits` recovers F credits, because the sheet prints credits earned.
4. `checkSheet` recalculates through `timeline` and compares six figures per semester.
5. `totals` and `countedAttempts` in `grades.ts` decide which attempt counts.
6. `gpaOf` does the integer rounding.

## Knowledge map

| Concept | Where | Show it by |
|---|---|---|
| Dynamic programming, 0/1 knapsack | `boost.ts` `bestWithinCredits` | Budget example in `knapsack.test.ts` |
| Binary search | `roadmap.ts`, lowest GPA that lands on target | Step through the loop |
| Hash map | `countedAttempts` uses `Map` by course code | One entry per course |
| Fixed-point arithmetic | `add`, `gpaOf` in `grades.ts` | Why 3.7 is stored as 37 |
| Parsing by geometry | `parsePages` | Column matching by x position |
| Schema migration | `persist.ts` `migrate` | Old save test |
| Caching strategies | `public/sw.js` | Network first against cache first |
| Web security | CSP in `vite.config.ts` | View the meta tag in the build |
| Testing | Partitions, boundaries, golden data | `TESTING.md` |
| Accessibility | Contrast check in `tools/browser_checks.py` | Run it |

## Questions and answers

**Basics**

1. **Why no database?** The data belongs to one person and is private, so localStorage is enough.
2. **What is localStorage?** Key-value storage in the browser, kept per site.
3. **Why React?** The results depend on many inputs, and declarative rendering keeps them in sync.
4. **Why TypeScript?** Grades and attempts have strict shapes, so mistakes appear at compile time.
5. **What does Vite do?** Runs the dev server and bundles the production build.
6. **How is CGPA calculated?** Sum of grade points times credits, divided by counted credits.
7. **Repeat or retake?** A repeat improves a passed course and the latest grade counts. A retake follows an F.
8. **Do P, I and W count?** Not in the GPA.
9. **How do you know the numbers are right?** The app compares every semester with the printed figures, and tests run this on 4 real sheets.
10. **What is the sample student?** Made-up data in `sample.ts`.

**Design**

11. **Why is the engine separate from React?** Pure functions are easy to test and reuse.
12. **Where is state kept?** `store.tsx`, a React context. Results are derived with `useMemo`.
13. **Why derive results instead of storing them?** Stored totals can drift from the rows.
14. **Why a hash router?** GitHub Pages has no server rewrites, so a deep link would otherwise give 404.
15. **What pattern is the store?** Provider pattern with a custom hook.
16. **How do old saves keep working?** `parseSaved` runs them through `migrate`.
17. **Why is restore stricter than load?** A partial restore would quietly give a wrong CGPA.
18. **How is pdf.js kept from slowing the first load?** It is imported dynamically only when a file is chosen.
19. **Why a web worker?** Parsing a PDF on the main thread would freeze the page.
20. **How does offline work?** A service worker caches the app shell and assets.

**Algorithms**

21. **Why not greedy for the budget?** A 4 credit gain of 900 can block two 3 credit gains of 600 in a 6 credit budget.
22. **Complexity of the knapsack?** O(n times W) time and memory, with W in half-credit units.
23. **How are chosen courses recovered?** Walk the table backwards. If the value changed, the course was taken.
24. **Is greedy ever right here?** Yes, when the count is fixed and not the credits, because `bestPlan` only needs the top gains.
25. **How did you verify the DP?** 150 random cases against brute force.
26. **Why binary search in the roadmap?** Rounding makes a direct formula unreliable, and the condition is monotonic.
27. **Why integers for GPA?** 0.1 has no exact binary form, so totals can round the wrong way.

**Security and quality**

28. **Can someone steal grades from your server?** There is no server holding them.
29. **What does the CSP stop?** Inline and third-party scripts, and connections to unknown hosts.
30. **Why is inline style allowed?** React style attributes need it.
31. **What if someone uploads a malicious backup?** Every field is validated, and React escapes text.
32. **What is a supply chain risk here?** A compromised npm package. The lockfile and `npm audit` reduce it.
33. **How is accessibility tested?** A script measures contrast on every text element in both themes.
34. **What is in CI?** Typecheck, tests, build, audit and browser checks.
35. **Why are real sheets not in Git?** They are other students' private records.

**Hard questions**

36. **What breaks if BRACU changes the PDF layout?** Column detection may fail. The check dialog would show mismatches or unread courses instead of a silently wrong CGPA.
37. **What would change for 100x users?** Almost nothing, since it is static files on a CDN.
38. **What if localStorage is cleared?** Data is lost unless a backup was saved. That is the cost of no accounts.
39. **What if two tabs are open?** The last save wins, because tabs do not sync. This is a known limit.
40. **Is the planner a guarantee?** No. Seats and department rules can differ, so the app tells students to confirm with their advisor.

## Honest limits

- Rules were read from bracu.ac.bd in September 2026 and can change.
- The app is English only.
- Grades are not encrypted on the device.
- Line coverage is not measured.

## Contribution

Personal project by Faiaz Abrar Zaman Pronoy, as stated in the README.
