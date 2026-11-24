import { add, gpaOf, LetterGrade, nextSemester, Sums } from './grades';

export interface RoadmapTerm {
  semester: string;
  credits: number;
  cgpa: number; // the CGPA to be at by the end of this semester
}

export interface Roadmap {
  reachable: boolean;
  needed: number | null; // average GPA needed over the remaining credits, in points
  best: number | null; // the highest CGPA possible with straight A's
  terms: RoadmapTerm[];
}

const POINTS_PER_GPA = 10; // sums hold grade points in tenths, credits in hundredths

/** Spreads the remaining credits over semesters and shows the CGPA to hold at each step. */
export function roadmap(sums: Sums, target: number, remaining: number, perSemester: number, first: string): Roadmap {
  if (remaining <= 0 || perSemester <= 0) return { reachable: (gpaOf(sums) ?? 0) >= target, needed: null, best: gpaOf(sums), terms: [] };

  const hundredths = Math.round(remaining * 100);
  const best = gpaOf({ points: sums.points + 40 * hundredths, credits: sums.credits + hundredths });

  // the smallest whole number of hundredths of a GPA point that lands on the target
  let needed = 0;
  const lands = (gpa: number) => (gpaOf({
    points: sums.points + Math.round(gpa * POINTS_PER_GPA * hundredths),
    credits: sums.credits + hundredths,
  }) ?? 0) >= target - 1e-9;
  if (!lands(4)) return { reachable: false, needed: null, best, terms: [] };
  let low = 0;
  let high = 400;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (lands(mid / 100)) high = mid;
    else low = mid + 1;
  }
  needed = low / 100;

  const terms: RoadmapTerm[] = [];
  let left = remaining;
  let semester = first;
  let points = sums.points;
  let credits = sums.credits;
  while (left > 1e-9) {
    const now = Math.min(perSemester, left);
    const units = Math.round(now * 100);
    points += Math.round(needed * POINTS_PER_GPA * units);
    credits += units;
    terms.push({ semester, credits: now, cgpa: gpaOf({ points, credits })! });
    left -= now;
    semester = nextSemester(semester);
  }
  return { reachable: true, needed, best, terms };
}

export interface ScenarioRow { credits: number; grade: LetterGrade }
export interface Scenario { name: string; credits: number; gpa: number | null; cgpa: number | null }

export function compareScenario(sums: Sums, name: string, rows: ScenarioRow[]): Scenario {
  return {
    name,
    credits: rows.reduce((n, r) => n + r.credits, 0),
    gpa: gpaOf(rows.reduce((s, r) => add(s, r.grade, r.credits), { points: 0, credits: 0 })),
    cgpa: gpaOf(rows.reduce((s, r) => add(s, r.grade, r.credits), sums)),
  };
}
