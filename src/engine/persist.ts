import { ALL_GRADES, Attempt } from './grades';
import type { SheetTerm } from './gradesheet';

// Version 1 had no schema field. Bump this and add a step to `migrate` whenever
// the saved shape changes, so nobody loses their grades to an update.
export const SCHEMA = 2;
const APP = 'bracu-cgpa-analyzer';
const MAX_BACKUP_CHARS = 2_000_000;

export interface Saved {
  schema: number;
  attempts: Attempt[];
  sheet: SheetTerm[] | null; // what the uploaded sheet printed, so the check can be shown again
  next: string | null; // the semester the student is planning for
  program: string | null; // program code, from the sheet or picked by hand
  total: number | null; // credits the degree needs, when the student corrects it
}

export const emptySaved = (): Saved => ({ schema: SCHEMA, attempts: [], sheet: null, next: null, program: null, total: null });

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown) => (typeof v === 'string' ? v : null);

export function isAttempt(v: unknown): v is Attempt {
  return isObject(v)
    && typeof v.id === 'string'
    && typeof v.code === 'string'
    && typeof v.title === 'string'
    && typeof v.semester === 'string'
    && typeof v.credits === 'number' && Number.isFinite(v.credits) && v.credits >= 0 && v.credits <= 30
    && (ALL_GRADES as string[]).includes(v.grade as string);
}

// every older shape is upgraded here, one version at a time
function migrate(raw: Record<string, unknown>): Record<string, unknown> {
  const from = typeof raw.schema === 'number' ? raw.schema : 1;
  return from < 2 ? { ...raw, schema: 2 } : raw;
}

/** Reads what is in storage. Damaged rows are dropped so one bad row cannot break the app. */
export function parseSaved(value: unknown): Saved | null {
  if (!isObject(value) || !Array.isArray(value.attempts)) return null;
  const raw = migrate(value);
  const total = typeof raw.total === 'number' && Number.isFinite(raw.total) && raw.total > 0 && raw.total <= 300 ? raw.total : null;
  return {
    schema: SCHEMA,
    attempts: (raw.attempts as unknown[]).filter(isAttempt),
    sheet: Array.isArray(raw.sheet) ? (raw.sheet as SheetTerm[]) : null,
    next: text(raw.next),
    program: text(raw.program),
    total,
  };
}

export function makeBackup(saved: Saved, now = new Date()): string {
  return JSON.stringify({ app: APP, schema: SCHEMA, exportedAt: now.toISOString(), data: { ...saved, sheet: null } }, null, 2);
}

export type BackupResult = { ok: true; saved: Saved } | { ok: false; error: string };

/** Stricter than parseSaved: a backup with a damaged row is refused, never partly restored. */
export function readBackup(content: string): BackupResult {
  const refuse = (error: string): BackupResult => ({ ok: false, error });
  if (content.length > MAX_BACKUP_CHARS) return refuse('That file is too large to be a backup.');
  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    return refuse('That file is not a CGPA Analyzer backup.');
  }
  if (!isObject(parsed) || parsed.app !== APP || !isObject(parsed.data)) return refuse('That file is not a CGPA Analyzer backup.');
  if (typeof parsed.schema !== 'number' || parsed.schema > SCHEMA) return refuse('This backup came from a newer version. Reload the page and try again.');
  const rows = parsed.data.attempts;
  if (!Array.isArray(rows) || !rows.length) return refuse('This backup has no courses in it.');
  if (!rows.every(isAttempt)) return refuse('This backup is damaged, so nothing was changed.');
  const saved = parseSaved(parsed.data);
  return saved ? { ok: true, saved: { ...saved, sheet: null } } : refuse('This backup is damaged, so nothing was changed.');
}
