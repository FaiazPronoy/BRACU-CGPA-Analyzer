import { useMemo, useState } from 'react';
import { go } from '../App';
import Backup from '../components/Backup';
import { Printer } from '../components/bits';
import Chart from '../components/Chart';
import ImportSheet from '../components/ImportSheet';
import QuickEstimate from '../components/QuickEstimate';
import { candidates, scenarios } from '../engine/boost';
import { GRADE_POINTS, honourOf, LETTER_GRADES, LetterGrade, levelOf, nextSemester, projectedCgpa, projectedSplit, standingOf, TermRow, timeline, totals } from '../engine/grades';
import { PROGRAMS } from '../engine/programs';
import { gradeCounts } from '../engine/targets';
import { count, signed, signedValue, two, withPoints } from '../format';
import { sampleTranscript } from '../sample';
import { useStore } from '../store';

const LEVEL = { freshman: 'Freshman', sophomore: 'Sophomore', junior: 'Junior', senior: 'Senior', advancedSenior: 'Advanced Senior' };
const HONOUR = { highest: 'Highest Distinction', high: 'High Distinction', distinction: 'Distinction' };
const STANDING = { good: 'Good standing', probation: 'On probation', review: 'Under review' };

// the landing preview is the real engine run on the sample student, never a mock-up
function SamplePreview() {
  const { rows, cgpa, best, after } = useMemo(() => {
    const attempts = sampleTranscript();
    const t = totals(attempts);
    const terms = timeline(attempts);
    const plan = scenarios(t.sums, candidates(attempts, nextSemester(terms[terms.length - 1].semester), 'A'), 1).rules;
    return { rows: terms, cgpa: t.cgpa!, best: plan.chosen[0] ?? null, after: plan.cgpa };
  }, []);
  return (
    <section className="preview" aria-labelledby="preview-title">
      <div className="preview-head">
        <h2 id="preview-title">What you get</h2>
        <span className="muted small">Sample student, CGPA <b className="mono">{two(cgpa)}</b></span>
      </div>
      <Chart rows={rows} />
      {best && after !== null && (
        <p className="preview-move">
          <span className="code">{best.attempt.code}</span>
          <span>{best.kind === 'retake' ? 'Retake' : 'Repeat'}, {withPoints(best.attempt.grade)} to {withPoints('A')}</span>
          <b className="mono">{two(cgpa)} to {two(after)}</b>
        </p>
      )}
    </section>
  );
}

function Landing() {
  const store = useStore();
  const [tab, setTab] = useState<'upload' | 'estimate'>('upload');
  return (
    <div className="landing">
      <section className="landing-hero">
        <div className="landing-copy">
          <h1>Plan your way to a higher CGPA.</h1>
          <p className="lead">Upload your Connect grade sheet. See which repeats help most and what your target takes.</p>
          <ol className="steps">
            <li><b>1</b><span>On Connect, open <em>Grade Sheet</em> and press <em>Download</em>.</span></li>
            <li><b>2</b><span>Drop the PDF here. It is read on your device.</span></li>
            <li><b>3</b><span>Every semester is checked against your sheet.</span></li>
          </ol>
        </div>
        <div className="card landing-card">
          <div className="start-tabs" role="tablist" aria-label="How to start">
            <button type="button" role="tab" id="t-up" aria-controls="p-up" aria-selected={tab === 'upload'} onClick={() => setTab('upload')}>Upload PDF</button>
            <button type="button" role="tab" id="t-qe" aria-controls="p-qe" aria-selected={tab === 'estimate'} onClick={() => setTab('estimate')}>Quick estimate</button>
          </div>
          <div role="tabpanel" id="p-up" aria-labelledby="t-up" hidden={tab !== 'upload'}>
            <ImportSheet big />
            <div className="landing-alt">
              <button type="button" className="btn btn-line" onClick={() => go('courses')}>Type my grades in</button>
              <button type="button" className="btn btn-line" onClick={() => { store.setAll(sampleTranscript(), null, 'CSE'); go('home'); }}>Or try a sample student</button>
            </div>
            <Backup canSave={false} />
          </div>
          <div role="tabpanel" id="p-qe" aria-labelledby="t-qe" hidden={tab !== 'estimate'}>
            <QuickEstimate bare intro="Type the CGPA and credits shown on Connect. Nothing is uploaded." />
          </div>
        </div>
      </section>
      <SamplePreview />
    </div>
  );
}

// a small PNG of the result, drawn on a canvas, no library
function saveSummary(cgpa: number, credits: number, standing: string, vc: number, dean: number) {
  const c = document.createElement('canvas');
  c.width = 1000;
  c.height = 560;
  const g = c.getContext('2d')!;
  const css = getComputedStyle(document.body);
  const ink = css.getPropertyValue('--ink').trim() || '#0C2233';
  g.fillStyle = '#FFFFFF';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = ink === '#EAF4FB' ? '#0C2233' : ink;
  g.font = '600 34px "Red Hat Display", sans-serif';
  g.fillText('My CGPA', 64, 96);
  g.font = '800 150px "Red Hat Display", sans-serif';
  g.fillStyle = cgpa >= 2 ? '#0369A1' : '#B3123A';
  g.fillText(two(cgpa), 56, 260);
  g.fillStyle = '#0C2233';
  g.font = '500 32px "Red Hat Text", sans-serif';
  [`${credits} credits earned`, standing, `Dean's List ${dean} times, VC's List ${vc} times`]
    .filter(Boolean).forEach((line, k) => g.fillText(line, 64, 350 + k * 52));
  g.fillStyle = '#44596A';
  g.font = '400 24px "Red Hat Text", sans-serif';
  g.fillText('BRACU CGPA Analyzer', 64, 520);
  const a = document.createElement('a');
  a.href = c.toDataURL('image/png');
  a.download = `cgpa-${two(cgpa)}.png`;
  a.click();
}

function Highlights({ rows }: { rows: TermRow[] }) {
  const graded = rows.filter((r) => r.gpa !== null);
  const best = graded.reduce((b, r) => (r.gpa! > b.gpa! ? r : b));
  const worst = graded.reduce((b, r) => (r.gpa! < b.gpa! ? r : b));
  const up = rows.reduce<TermRow | null>((b, r) => ((r.change ?? 0) > (b?.change ?? 0) ? r : b), null);
  const down = rows.reduce<TermRow | null>((b, r) => ((r.change ?? 0) < (b?.change ?? 0) ? r : b), null);
  const items: [string, string, string, string?][] = [
    ['Best semester', two(best.gpa!), best.semester, 'good'],
    ['Toughest semester', two(worst.gpa!), worst.semester, worst.gpa! < 2 ? 'pen' : undefined],
    ['Biggest boost', up ? signed(up.change!) : 'None yet', up?.semester ?? '', 'good'],
    ['Biggest drop', down ? signed(down.change!) : 'Never dropped', down?.semester ?? '', down ? 'pen' : undefined],
  ];
  return (
    <section className="sheet" aria-labelledby="hl">
      <h2 id="hl">Highlights</h2>
      <ul className="facts">
        {items.map(([label, value, sem, tone]) => (
          <li key={label}><span>{label}</span><b className={tone}>{value}</b><em>{sem}</em></li>
        ))}
      </ul>
    </section>
  );
}

// the brand's red to blue sweep, and plain red once the CGPA is under the probation line
const ringColour = (v: number, line: number) => (v >= line ? 'url(#ring-grad)' : 'var(--pen)');

function Ring({ value, line = 2 }: { value: number; line?: number }) {
  const r = 46;
  const round = 2 * Math.PI * r;
  return (
    <svg className="ring" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--grad-a)" />
          <stop offset="0.55" stopColor="var(--data)" />
          <stop offset="1" stopColor="var(--data-2)" />
        </linearGradient>
      </defs>
      <circle className="ring-track" cx="50" cy="50" r={r} fill="none" strokeWidth="7" />
      <circle className="ring-fill" cx="50" cy="50" r={r} fill="none" stroke={ringColour(value, line)} strokeWidth="7" strokeLinecap="round"
        strokeDasharray={round} strokeDashoffset={round * (1 - Math.min(1, value / 4))} />
    </svg>
  );
}

function Rule({ met, label, value }: { met: boolean; label: string; value: string }) {
  return (
    <li className={met ? 'yes' : 'wait'}>
      <span className="mark" aria-hidden="true">{met ? '✓' : '·'}</span>
      <span className="rule-label">{label}</span>
      <b>{value}</b>
    </li>
  );
}

function Dashboard() {
  const store = useStore();
  const { totals: s, rows, valid, next, programInfo, needed } = store;
  const [custom, setCustom] = useState<LetterGrade>('B+');
  const [asTable, setAsTable] = useState(false);
  const cgpa = s.cgpa!;
  const standing = standingOf(rows, programInfo?.probation);
  const honour = honourOf(cgpa);
  const vc = rows.filter((r) => r.list === 'vc');
  const dean = rows.filter((r) => r.list === 'dean');
  const left = needed ? Math.max(0, needed - s.earned) : null;
  const pct = needed ? Math.min(100, Math.round((s.earned / needed) * 100)) : null;
  const allA = left ? projectedCgpa(s.sums, left, 4) : null;
  const pool = next ? candidates(valid, next, 'A') : [];
  const plan = next ? scenarios(s.sums, pool, 3).rules : null;
  const single = next ? scenarios(s.sums, pool, 1).rules : null;
  const move = single?.chosen[0] ?? null;
  const order = [...LETTER_GRADES, 'P', 'I', 'W'] as string[];
  const counts = [...gradeCounts([...s.counted.values()].map((a) => a.grade))].sort((x, y) => order.indexOf(x[0]) - order.indexOf(y[0]));
  const line = standing?.threshold ?? 2;
  const lists = dean.length + vc.length;

  return (
    <div className="stack transcript">
      <section className="hero" aria-label="Your result">
        <div className="hero-main">
          <Ring value={cgpa} line={standing?.threshold} />
          <div className="hero-center">
            <p className="hero-label">CGPA</p>
            <p className="hero-cgpa">{two(cgpa)}</p>
            <p className="hero-of">out of 4.00</p>
          </div>
        </div>
        <dl className="ledger">
          <div><dt>Standing</dt><dd className={standing && standing.status !== 'good' ? 'pen' : 'good'}>{standing ? STANDING[standing.status] : 'Not known'}</dd></div>
          <div><dt>Level</dt><dd>{LEVEL[levelOf(s.earned)]}</dd></div>
          <div>
            <dt>Credits</dt>
            <dd className="mono">{s.earned}{needed ? ` / ${needed}` : ''}</dd>
            {pct !== null && <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={needed!} aria-valuenow={s.earned} aria-label="Credits earned"><span style={{ width: `${pct}%` }} /></div>}
          </div>
          <div><dt>VC's List</dt><dd className="mono">{vc.length}</dd></div>
          <div><dt>Dean's List</dt><dd className="mono">{dean.length}</dd></div>
          {honour && <div><dt>Honours</dt><dd>{HONOUR[honour]}</dd></div>}
          {allA !== null && left! > 0 && <div><dt>Straight A finish</dt><dd className="mono">{two(allA)}</dd></div>}
        </dl>
      </section>

      {standing && standing.status !== 'good' && (
        <p className="probation-note" role="alert">
          Under {two(standing.threshold)} for {count(standing.semestersBelow, 'semester')}. {standing.status === 'review'
            ? 'That is more than the rules allow, so the university reviews your case.'
            : `${count(standing.allowed - standing.semestersBelow, 'more semester')} to get back to ${two(standing.threshold)}.`}
        </p>
      )}

      <section className="next-move" aria-labelledby="move">
        <h2 id="move">Best next move</h2>
        {move && single?.cgpa != null ? (
          <a href="#/repeat" className="move-row">
            <span className="code">{move.attempt.code}</span>
            <span className="move-what">{move.kind === 'retake' ? 'Retake' : 'Repeat'}, {withPoints(move.attempt.grade)} to {withPoints('A')}</span>
            <b className="mono">{two(single.cgpa)}</b>
            <span className="pill good">{signedValue(single.cgpa - cgpa)}</span>
          </a>
        ) : <p className="muted">No repeat is open to you right now.</p>}
        <nav className="move-links" aria-label="Planning tools">
          <a href="#/repeat">{plan && plan.chosen.length ? `Best ${count(plan.chosen.length, 'course')}: ${two(plan.cgpa!)}` : 'Repeat or Retake'}</a>
          <a href="#/plan">Plan next semester</a>
          <a href="#/plan?target" onClick={(e) => { e.preventDefault(); sessionStorage.setItem('cgpa-analyzer:planTab', 'target'); go('plan'); }}>Reach a target</a>
        </nav>
      </section>

      <section className="sheet" aria-labelledby="trend">
        <div className="card-head">
          <h2 id="trend">Semester by semester</h2>
          <div className="row no-print">
            <button type="button" className="btn btn-quiet btn-sm" aria-pressed={asTable} onClick={() => setAsTable((v) => !v)}>{asTable ? 'Show the graph' : 'Show as a table'}</button>
            <button type="button" className="btn btn-quiet btn-sm" onClick={() => window.print()}><Printer /> Print</button>
          </div>
        </div>
        <div className={asTable ? 'table-wrap' : 'table-wrap print-only'}>
          <table className="plain">
            <thead><tr><th scope="col">Semester</th><th scope="col" className="num">Credits</th><th scope="col" className="num">GPA</th><th scope="col" className="num">CGPA</th><th scope="col">List</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.semester}>
                  <th scope="row">{r.semester}</th>
                  <td className="num">{r.attempted}</td>
                  <td className="num">{r.gpa !== null ? two(r.gpa) : 'n/a'}</td>
                  <td className="num">{r.cgpa !== null ? two(r.cgpa) : 'n/a'}</td>
                  <td>{r.list ? <span className={`pill ${r.list === 'vc' ? 'navy' : 'good'}`}>{r.list === 'vc' ? "VC's List" : "Dean's List"}</span> : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!asTable && <div className="no-print"><Chart rows={rows} /></div>}
      </section>

      <section className="sheet" aria-labelledby="st">
        <h2 id="st">Standing and lists</h2>
        <ul className="rules-ledger">
          <Rule met={cgpa >= line} label={`CGPA ${two(line)} or more`} value={two(cgpa)} />
          <Rule met={lists > 0} label="Dean's List: GPA 3.70 or more" value={lists ? count(lists, 'time') : 'Not yet'} />
          <Rule met={vc.length > 0} label="VC's List: GPA 3.90 or more" value={vc.length ? count(vc.length, 'time') : 'Not yet'} />
        </ul>
        <p className="muted small rule-foot">Both lists need at least 12 credits of letter grades in the semester.{lists > 0 ? ` On a list: ${rows.filter((r) => r.list).map((r) => `${r.semester} (${r.list === 'vc' ? 'VC' : 'Dean'}, ${two(r.gpa!)})`).join(', ')}.` : ''}</p>
      </section>

      <div className="two">
        <Highlights rows={rows} />
        <section className="sheet" aria-labelledby="gr">
          <h2 id="gr">Your grades</h2>
          <ul className="grade-counts" aria-label="How many of each grade">
            {counts.map(([g, n]) => (
              <li key={g} className={['D+', 'D', 'D-', 'F'].includes(g) ? 'low' : g.startsWith('A') ? 'band-a' : g.startsWith('B') ? 'band-b' : g.startsWith('C') ? 'band-c' : undefined} aria-label={`${withPoints(g)}: ${n}`}>
                <b aria-hidden="true">{n}</b>
                <i style={{ height: `calc((100% - 60px) * ${(n / Math.max(...counts.map((c) => c[1]))).toFixed(3)})` }} />
                <span aria-hidden="true">{g}<small>{g in GRADE_POINTS ? GRADE_POINTS[g as LetterGrade].toFixed(2) : ''}</small></span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="sheet" aria-labelledby="grad">
        <div className="card-head">
          <h2 id="grad">Your CGPA at graduation</h2>
          <div className="row no-print">
            <label className="sr-only" htmlFor="program">Program</label>
            <select id="program" className="field inline" value={programInfo?.code ?? ''} onChange={(e) => store.setProgram(e.target.value || null)}>
              <option value="">Pick your program</option>
              {PROGRAMS.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
            </select>
            <label className="sr-only" htmlFor="needed">Credits to graduate</label>
            <input id="needed" className="field mono" type="number" min={1} max={250} style={{ width: 90 }} value={needed ?? ''} placeholder="Credits"
              onChange={(e) => store.setTotal(e.target.value ? Math.max(1, Number(e.target.value)) : null)} />
          </div>
        </div>
        {left === null ? <p className="muted">Pick your program to see where your CGPA can finish.</p> : left <= 0 ? (
          <p className="muted">You have all {needed} credits. Your final CGPA is {two(cgpa)}, unless a Repeat or Retake changes it.</p>
        ) : (
          <>
            <p className="muted small">{left} credits to go.</p>
            <ul className="outcomes">
              {[
                ['Straight A (4.00)', projectedCgpa(s.sums, left, 4)],
                ['Half 4.00, half 3.70', projectedSplit(s.sums, left, 4, 3.7)],
                ['All A- (3.70)', projectedCgpa(s.sums, left, 3.7)],
                ['Same as your average so far', projectedCgpa(s.sums, left, s.exact!)],
              ].map(([label, v]) => {
                const band = honourOf(v as number);
                return <li key={label as string}><span>{label}</span><b>{two(v as number)}</b><em>{band ? HONOUR[band] : ''}</em></li>;
              })}
              <li>
                <span className="row" style={{ gap: 6 }}>All at
                  <select className="field inline mono" aria-label="Grade for every remaining course" value={custom} onChange={(e) => setCustom(e.target.value as LetterGrade)}>
                    {LETTER_GRADES.filter((g) => g !== 'F').map((g) => <option key={g} value={g}>{withPoints(g)}</option>)}
                  </select>
                </span>
                <b>{two(projectedCgpa(s.sums, left, GRADE_POINTS[custom])!)}</b>
                <em>{(() => { const b = honourOf(projectedCgpa(s.sums, left, GRADE_POINTS[custom])); return b ? HONOUR[b] : ''; })()}</em>
              </li>
            </ul>
          </>
        )}
      </section>

      <section className="data-row no-print" aria-label="Your data">
        <Backup />
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => saveSummary(cgpa, s.earned, standing ? STANDING[standing.status] : '', vc.length, dean.length)}>Save as image</button>
      </section>
    </div>
  );
}

export default function Home() {
  const { totals } = useStore();
  return totals.cgpa === null ? <Landing /> : <Dashboard />;
}
