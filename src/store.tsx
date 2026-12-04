import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { Attempt, COURSE_CODE, nextSemester, semesterIndex, timeline, totals, upcomingSemester } from './engine/grades';
import type { SheetTerm } from './engine/gradesheet';
import { emptySaved, parseSaved, Saved } from './engine/persist';
import { programByCode } from './engine/programs';

// Everything a student types or uploads stays in this browser. There is no
// server: nothing to leak, nothing to sign up for. The key keeps its old name
// so existing students keep their data; the version lives inside the value.
const KEY = 'cgpa-analyzer:v1';

const load = (): Saved => {
  try {
    return parseSaved(JSON.parse(localStorage.getItem(KEY) || 'null')) ?? emptySaved();
  } catch {
    /* private mode or a broken value: start fresh */
    return emptySaved();
  }
};

function useStoreValue() {
  const [saved, setSaved] = useState<Saved>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(saved));
    } catch {
      /* it just will not survive a reload */
    }
  }, [saved]);

  const derived = useMemo(() => {
    // a row only counts once it has a proper course code; a half-typed new row
    // must not move anyone's CGPA
    const valid = saved.attempts.filter((a) => COURSE_CODE.test(a.code) && semesterIndex(a.semester) >= 0);
    const rows = timeline(valid);
    const t = totals(valid);
    const named = [...new Set(saved.attempts.map((a) => a.semester))].filter((n) => semesterIndex(n) >= 0).sort((x, y) => semesterIndex(x) - semesterIndex(y));
    const latest = named.length ? named[named.length - 1] : null;
    // the semester after the last graded one, but never one that has already started
    const upcoming = upcomingSemester();
    const suggestedNext = latest
      ? semesterIndex(nextSemester(latest)) >= semesterIndex(upcoming) ? nextSemester(latest) : upcoming
      : null;
    // a saved "next" that is now in the past would make the repeat window meaningless
    const next = saved.next && suggestedNext && semesterIndex(saved.next) >= semesterIndex(suggestedNext) ? saved.next : suggestedNext;
    const program = programByCode(saved.program);
    const needed = saved.total ?? program?.credits ?? null;
    return { valid, rows, totals: t, latest, next, earliestNext: suggestedNext, programInfo: program, needed };
  }, [saved]);

  return {
    ...saved,
    ...derived,
    setAll: (attempts: Attempt[], sheet: SheetTerm[] | null = null, program?: string | null) =>
      setSaved((s) => ({ ...s, attempts, sheet, ...(program !== undefined ? { program, total: null } : {}) })),
    setProgram: (program: string | null) => setSaved((s) => ({ ...s, program, total: null })),
    setTotal: (total: number | null) => setSaved((s) => ({ ...s, total })),
    update: (id: string, patch: Partial<Attempt>) =>
      setSaved((s) => ({ ...s, sheet: null, attempts: s.attempts.map((a) => (a.id === id ? { ...a, ...patch } : a)) })),
    add: (a: Attempt) => setSaved((s) => ({ ...s, sheet: null, attempts: [...s.attempts, a] })),
    remove: (id: string) => setSaved((s) => ({ ...s, sheet: null, attempts: s.attempts.filter((a) => a.id !== id) })),
    removeSemester: (name: string) => setSaved((s) => ({ ...s, sheet: null, attempts: s.attempts.filter((a) => a.semester !== name) })),
    setNext: (next: string) => setSaved((s) => ({ ...s, next })),
    restore: (backup: Saved) => setSaved(backup),
    snapshot: () => saved,
    clear: () => setSaved(emptySaved()),
  };
}

type Store = ReturnType<typeof useStoreValue>;
const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const value = useStoreValue();
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => {
  const s = useContext(StoreContext);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
};
