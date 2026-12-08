// Pose sheet for the UI slice. Served by Vite: /scripts/pose-sheet.html
// scripts/bird-art.mjs screenshots it to docs/art/pose-sheet.png.
import { useLayoutEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import '../src/styles/tokens.css';
import '../src/styles/egg.css';
import { Bird } from '../src/bird/Bird';
import { Egg } from '../src/components/Egg';
import type { BirdPose } from '../src/types';

const POSES: BirdPose[] = ['empty', 'idle', 'gulp', 'cough', 'proud', 'still', 'sleep'];
const FULL = [0, 0.5, 1];

/** Freeze every animation inside this cell at `at` (0..1 of its duration). */
function Frozen({ at, children }: { at: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const freeze = () =>
      el.getAnimations({ subtree: true }).forEach((a) => {
        const d = Number(a.effect?.getTiming().duration) || 0;
        a.pause();
        a.currentTime = d * at;
      });
    freeze();
    const id = requestAnimationFrame(freeze);
    return () => cancelAnimationFrame(id);
  }, [at]);
  return <div ref={ref}>{children}</div>;
}

function Cell({ pose, f, size, at = 0, note }: { pose: BirdPose; f: number; size: number; at?: number; note: string }) {
  return (
    <figure className="cell">
      <Frozen at={at}>
        <Bird pose={pose} fullness={f} size={size} />
      </Frozen>
      <figcaption>{note}</figcaption>
    </figure>
  );
}

function Sheet() {
  return (
    <main className="sheet">
      <h1>worry bird</h1>
      <section className="grid">
        {POSES.map((p) => (
          <div className="row" key={p}>
            <h2>{p}</h2>
            {FULL.map((f) => (
              <Cell key={f} pose={p} f={f} size={150} at={p === 'gulp' ? 0.3 : p === 'cough' ? 0.3 : 0} note={`full ${f}`} />
            ))}
          </div>
        ))}
      </section>
      <section className="row">
        <h2>gulp</h2>
        {[0, 0.2, 0.35, 0.6, 0.86].map((t) => (
          <Cell key={t} pose="gulp" f={0.6} size={120} at={t} note={`t ${t}`} />
        ))}
      </section>
      <section className="row">
        <h2>cough</h2>
        {[0.14, 0.28, 0.47, 0.7, 1].map((t) => (
          <Cell key={t} pose="cough" f={1} size={120} at={t} note={`t ${t}`} />
        ))}
      </section>
      <section className="row">
        <h2>64 px</h2>
        {POSES.map((p) => (
          <Cell key={p} pose={p} f={p === 'idle' ? 1 : 0.4} size={64} at={0.3} note={p} />
        ))}
      </section>
      <section className="row">
        <h2>320 px</h2>
        <Cell pose="idle" f={0.25} size={320} note="idle 0.25" />
        <Cell pose="idle" f={1} size={320} note="idle 1" />
      </section>
      <section className="row eggs">
        <h2>eggs</h2>
        <Egg label="ch.7 organic" count={5} onClick={() => {}} />
        <Egg label="letting mum down again" count={8} variant="picked" onClick={() => {}} />
        <Egg label="letting mum down again" count={8} variant="parked" />
        <Egg label="blank out in the paper" variant="cracked" />
      </section>
      <section className="row">
        <h2>ui</h2>
        <div className="ui">
          <button className="btn btn--primary" type="button">flick</button>
          <button className="btn" type="button">later</button>
          <button className="btn btn--quiet" type="button">talk to a person now</button>
          <input className="input" placeholder="3 words..." />
          <p className="display">13 became 2</p>
        </div>
      </section>
    </main>
  );
}

const css = `
.sheet{padding:32px 40px;max-width:1400px}
.sheet h1{font-family:var(--font-display);font-size:var(--fs-display);margin:0 0 16px}
.row{display:flex;align-items:flex-end;gap:20px;flex-wrap:wrap;margin:0 0 18px;padding-bottom:12px;border-bottom:2px solid var(--line)}
.row h2{width:90px;font-size:var(--fs-body);margin:0;align-self:center}
.cell{margin:0;display:grid;justify-items:center;gap:4px}
.cell figcaption{font-size:14px;color:var(--ink-soft)}
.eggs{align-items:center}
.ui{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.ui .input{width:220px}
`;
const style = document.createElement('style');
style.textContent = css;
document.head.append(style);

createRoot(document.getElementById('root')!).render(<Sheet />);
