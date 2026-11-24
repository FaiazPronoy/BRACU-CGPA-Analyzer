# Decisions

**1. No backend.** Grades are sensitive and the maths runs fine on a phone. The cost is no sync between devices, so backup and restore exist instead.

**2. Integer arithmetic for GPA.** Points are stored as tenths times hundredths of a credit, because binary floats cannot hold 3.7 exactly. Rounding then matches Connect on real sheets.

**3. Keep the storage key `cgpa-analyzer:v1`.** Renaming it would strand existing students' data. The version now lives inside the value.

**4. Lenient load, strict restore.** Loading drops a damaged row so the app still opens. Restoring refuses the whole file, because the student still has the original and a partial restore would silently change their CGPA.

**5. Knapsack for the credit budget.** Taking the biggest gains first can waste credits. Dynamic programming is exact, and the input is small: at most a few dozen courses and 30 half-credit units.

**6. Hand-written service worker.** About 40 lines and no new dependency. Pages are network first so updates arrive; hashed assets are cache first.

**7. CSP as a meta tag.** GitHub Pages cannot set headers. A meta tag cannot set `frame-ancestors`, which is a known limit.
