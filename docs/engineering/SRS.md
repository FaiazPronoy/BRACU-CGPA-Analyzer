# Software requirements

Structure informed by ISO/IEC/IEEE 29148.

**Purpose.** Help a BRAC University student understand their CGPA and plan how to raise it.

**Scope.** A static web app. No accounts and no server. It is an independent tool, not a university service.

**Actor.** One: the student, using a phone or laptop, possibly on a slow connection.

## Functional requirements

| ID | The system shall |
|---|---|
| FR1 | Read a Connect grade sheet PDF in the browser |
| FR2 | Recalculate every semester and compare it with the figures printed on the sheet |
| FR3 | Report any course it could not read |
| FR4 | Accept grades typed by hand, and offer a sample student |
| FR5 | Show CGPA, standing, level, credits and honour lists |
| FR6 | Apply repeat, retake, P, I and W rules and Connect rounding |
| FR7 | Rank repeats and retakes by CGPA gain |
| FR8 | Find the best set of repeats within a credit budget |
| FR9 | Show what a target CGPA needs, or say it cannot be reached |
| FR10 | Show a semester roadmap to a target |
| FR11 | Compare up to 3 next-semester plans |
| FR12 | Save data locally and upgrade older saved data |
| FR13 | Export and restore a backup, refusing damaged files |
| FR14 | Print a transcript-style summary |
| FR15 | Work offline after the first visit |

## Non-functional requirements

| ID | Requirement | How it is checked |
|---|---|---|
| NFR1 | Grades never leave the device | No network code sends data. CSP limits connections to the site and font hosts |
| NFR2 | Every printed figure on real sheets matches | `sheets.private.test.ts` |
| NFR3 | WCAG AA text contrast in both themes | `tools/browser_checks.py` |
| NFR4 | No sideways scroll at 390 px | `tools/browser_checks.py` |
| NFR5 | No known high severity production dependency issue | `npm audit` in CI |
