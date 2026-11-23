import { describe, expect, it } from 'vitest';
import { makeBackup, parseSaved, readBackup, SCHEMA } from './persist';

const row = { id: 'a1', code: 'CSE220', title: 'Data Structures', credits: 3, grade: 'A', semester: 'Spring 2024' };

describe('parseSaved', () => {
  it('reads data saved before versioning existed', () => {
    const saved = parseSaved({ attempts: [row], sheet: null, next: 'Summer 2024', program: 'CSE', total: null });
    expect(saved?.schema).toBe(SCHEMA);
    expect(saved?.attempts).toEqual([row]);
    expect(saved?.program).toBe('CSE');
  });

  it('fills in fields an old save does not have', () => {
    expect(parseSaved({ attempts: [row] })).toMatchObject({ sheet: null, next: null, program: null, total: null });
  });

  it('keeps a half typed row, because the editor needs it', () => {
    const typing = { ...row, code: 'CS' };
    expect(parseSaved({ attempts: [typing] })?.attempts).toEqual([typing]);
  });

  it('drops rows that are not courses', () => {
    const saved = parseSaved({ attempts: [row, { ...row, id: 'b', grade: 'Z' }, { ...row, id: 'c', credits: 'three' }, null, 7] });
    expect(saved?.attempts.map((a) => a.id)).toEqual(['a1']);
  });

  it.each([null, undefined, 3, 'text', [], {}, { attempts: 'no' }])('rejects %j', (bad) => {
    expect(parseSaved(bad)).toBeNull();
  });

  it('ignores a total that is not a sensible credit count', () => {
    expect(parseSaved({ attempts: [row], total: -4 })?.total).toBeNull();
    expect(parseSaved({ attempts: [row], total: 136 })?.total).toBe(136);
  });
});

describe('backups', () => {
  const saved = parseSaved({ attempts: [row], program: 'CSE', total: 136 })!;

  it('round trips', () => {
    const back = readBackup(makeBackup(saved, new Date('2026-11-24T00:00:00Z')));
    expect(back).toMatchObject({ ok: true, saved: { attempts: [row], program: 'CSE', total: 136 } });
  });

  it('refuses text that is not JSON', () => {
    expect(readBackup('not json').ok).toBe(false);
  });

  it('refuses JSON from something else', () => {
    expect(readBackup(JSON.stringify({ attempts: [row] })).ok).toBe(false);
  });

  it('refuses a backup from a newer version', () => {
    expect(readBackup(JSON.stringify({ app: 'bracu-cgpa-analyzer', schema: SCHEMA + 1, data: saved })).ok).toBe(false);
  });

  it('refuses a backup with any damaged row rather than quietly losing it', () => {
    const text = JSON.stringify({ app: 'bracu-cgpa-analyzer', schema: SCHEMA, data: { attempts: [row, { ...row, grade: 'Z' }] } });
    expect(readBackup(text).ok).toBe(false);
  });

  it('refuses a backup with no courses', () => {
    expect(readBackup(JSON.stringify({ app: 'bracu-cgpa-analyzer', schema: SCHEMA, data: { attempts: [] } })).ok).toBe(false);
  });

  it('refuses a very large file', () => {
    expect(readBackup('x'.repeat(2_000_001)).ok).toBe(false);
  });
});
