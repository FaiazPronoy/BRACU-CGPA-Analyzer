import { describe, expect, it } from 'vitest';
import { bestPlan, bestWithinCredits, Candidate } from './boost';
import type { Attempt } from './grades';

const sums = { points: 300000, credits: 10000 };

const item = (code: string, credits: number, gain: number): Candidate => ({
  attempt: { id: code, code, title: code, credits, grade: 'C', semester: 'Spring 2025' } as Attempt,
  kind: 'repeat', allowed: 'yes', why: null, firstSemester: 'Spring 2025', lastChance: null, gain,
});

const pointsOf = (list: Candidate[]) => list.reduce((n, c) => n + c.gain, 0);
const creditsOf = (list: Candidate[]) => list.reduce((n, c) => n + c.attempt.credits, 0);

function bruteForce(pool: Candidate[], budget: number) {
  let top = 0;
  for (let mask = 0; mask < 1 << pool.length; mask++) {
    const set = pool.filter((_, i) => mask & (1 << i));
    if (creditsOf(set) <= budget) top = Math.max(top, pointsOf(set));
  }
  return top;
}

describe('bestWithinCredits', () => {
  it('beats taking the biggest gain first', () => {
    const pool = [item('AAA101', 4, 900), item('BBB101', 3, 600), item('CCC101', 3, 600)];
    const plan = bestWithinCredits(sums, pool, 6);
    expect(plan.chosen.map((c) => c.attempt.code)).toEqual(['BBB101', 'CCC101']);
    expect(pointsOf(plan.chosen)).toBeGreaterThan(900);
  });

  it('never goes over the budget', () => {
    const pool = [item('AAA101', 3, 500), item('BBB101', 3, 400), item('CCC101', 1.5, 200)];
    expect(creditsOf(bestWithinCredits(sums, pool, 4.5).chosen)).toBeLessThanOrEqual(4.5);
  });

  it('handles half credit courses', () => {
    const pool = [item('AAA101', 1.5, 300), item('BBB101', 3, 500)];
    expect(bestWithinCredits(sums, pool, 4.5).chosen).toHaveLength(2);
  });

  it.each([0, -3])('chooses nothing with a budget of %d', (budget) => {
    expect(bestWithinCredits(sums, [item('AAA101', 3, 500)], budget).chosen).toEqual([]);
  });

  it('skips a course too big for the budget and any with no gain', () => {
    const pool = [item('AAA101', 6, 900), item('BBB101', 3, 0), item('CCC101', 3, 100)];
    expect(bestWithinCredits(sums, pool, 3).chosen.map((c) => c.attempt.code)).toEqual(['CCC101']);
  });

  it('leaves the CGPA alone for an empty pool', () => {
    expect(bestWithinCredits(sums, [], 9).cgpa).toBe(3);
  });

  it('matches an exhaustive search and is never worse than greedy', () => {
    let seed = 7;
    const next = (n: number) => { seed = (seed * 16807) % 2147483647; return seed % n; };
    for (let round = 0; round < 150; round++) {
      const pool = Array.from({ length: 2 + next(9) }, (_, i) => item(`AAA${i}`, [1, 1.5, 3, 4][next(4)], 1 + next(1200)))
        .sort((a, b) => b.gain - a.gain);
      const budget = next(25) / 2;
      const got = pointsOf(bestWithinCredits(sums, pool, budget).chosen);
      expect(got).toBe(bruteForce(pool, budget));

      let room = budget;
      const greedy = bestPlan(sums, pool, pool.length).chosen.filter((c) => {
        if (c.attempt.credits > room) return false;
        room -= c.attempt.credits;
        return true;
      });
      expect(got).toBeGreaterThanOrEqual(pointsOf(greedy));
    }
  });
});
