# Architecture

```mermaid
flowchart LR
  S[Student] --> UI[React pages and components]
  UI --> ST[store.tsx]
  ST --> E[Pure engine: grades, boost, targets, roadmap]
  ST --> P[persist.ts]
  P --> LS[(localStorage)]
  UI --> G[gradesheet.ts]
  G --> PDF[pdf.js in a web worker]
  SW[Service worker] -. caches app and fonts .-> UI
```

**Layers.** `src/engine/` holds the rules and imports no React, so it can be tested without a browser. `store.tsx` holds state and derives results. Pages only display and collect input.

**Deployment.** `npm run build` makes static files. GitHub Actions publishes them to GitHub Pages from `main`.

**Why there is no server.** Grades are private. With no server, there is nothing to breach and nothing to pay for.

## Critical flow: upload

```mermaid
sequenceDiagram
  participant U as Student
  participant I as ImportSheet
  participant G as gradesheet
  participant C as SheetCheck
  participant S as store
  U->>I: choose PDF
  I->>G: readGradeSheet(file)
  G-->>I: attempts, terms, skipped
  I->>C: show the check
  C->>G: checkSheet(sheet)
  U->>C: Use these grades
  C->>S: setAll(attempts, terms, program)
  S->>S: save to localStorage
```

## Saved data lifecycle

```mermaid
stateDiagram-v2
  [*] --> Empty
  Empty --> Loaded: upload, type, sample, restore
  Loaded --> Loaded: edit, restore
  Loaded --> Empty: start over
```
