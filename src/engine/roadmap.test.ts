import { describe, expect, it } from 'vitest';
import { add, gpaOf, Sums } from './grades';
import { compareScenario, roadmap } from './roadmap';

const sumsAt = (grade: 'A' | 'B' | 'C', credits: number): Sums => add({ points: 0, credits: 0 }, grade, credits);

describe('roadmap', () => {
  it('splits the remaining credits into semesters', () => {
    const r = roadmap(sumsAt('B', 60), 3.2, 30, 12, 'Spring 2026');
    expect(r.terms.map((t) => t.credits)).toEqual([12, 12, 6]);
    expect(r.terms.map((t) => t.semester)).toEqual(['Spring 2026', 'Summer 2026', 'Fall 2026']);
  });

  it('reaches the target in the last semester', () => {
    const r = roadmap(sumsAt('B', 60), 3.2, 30, 12, 'Spring 2026');
    expect(r.reachable).toBe(true);
    expect(r.terms[r.terms.length - 1].cgpa).toBeGreaterThanOrEqual(3.2);
  });

  it('never lowers the checkpoints on the way up to a higher target', () => {
    const cgpas = roadmap(sumsAt('C', 60), 2.5, 45, 15, 'Fall 2025').terms.map((t) => t.cgpa);
    expect([...cgpas].sort((a, b) => a - b)).toEqual(cgpas);
  });

  it('says plainly when a target cannot be reached', () => {
    const r = roadmap(sumsAt('C', 100), 3.9, 12, 12, 'Spring 2026');
    expect(r.reachable).toBe(false);
    expect(r.terms).toEqual([]);
    expect(r.best).toBe(gpaOf(add(sumsAt('C', 100), 'A', 12)));
  });

  it('gives the lowest average that still holds a target you are above', () => {
    // 60 credits at 4.00, 30 more: (240 + 30x) / 90 must round to 3.50, so x is 2.49
    const r = roadmap(sumsAt('A', 60), 3.5, 30, 12, 'Spring 2026');
    expect(r.reachable).toBe(true);
    expect(r.needed).toBe(2.49);
    expect(r.terms[r.terms.length - 1].cgpa).toBeGreaterThanOrEqual(3.5);
  });

  it.each([[0, 12], [30, 0], [-3, 12]])('handles %d credits at %d a semester', (left, each) => {
    expect(roadmap(sumsAt('B', 60), 3.2, left, each, 'Spring 2026').terms).toEqual([]);
  });
});

describe('compareScenario', () => {
  it('works out credits, term GPA and CGPA', () => {
    const s = compareScenario(sumsAt('B', 30), 'Mine', [{ credits: 3, grade: 'A' }, { credits: 3, grade: 'B' }]);
    expect(s).toMatchObject({ name: 'Mine', credits: 6, gpa: 3.5 });
    expect(s.cgpa).toBe(gpaOf(add(add(sumsAt('B', 30), 'A', 3), 'B', 3)));
  });
});
