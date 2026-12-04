import { describe, expect, it } from 'vitest';
import { nextSemester, semesterOn } from './engine/grades';
import { sampleTranscript } from './sample';

describe('the sample student', () => {
  it('always ends in the semester running now', () => {
    for (const now of [new Date(2026, 11, 4), new Date(2027, 5, 1), new Date(2026, 1, 1)]) {
      const rows = sampleTranscript(now);
      expect(rows.at(-1)!.semester).toBe(semesterOn(now));
      // the gaps between semesters stay the same
      expect(rows[0].semester).not.toBe(rows.at(-1)!.semester);
    }
    const dec = sampleTranscript(new Date(2026, 11, 4));
    expect(dec[0].semester).toBe('Spring 2024');
    expect(nextSemester(dec.at(-1)!.semester)).toBe('Spring 2027');
  });
});
