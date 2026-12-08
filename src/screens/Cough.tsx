import { useEffect, useState } from 'react';
import { Bird } from '../bird/Bird';
import { Egg } from '../components/Egg';
import { groupScraps } from '../grouping';
import { DEMO_STREAK_LABEL } from '../demo';
import { demoEggs } from './shared';
import type { Props } from './shared';
export function Cough({ state, patch }: Props) {
  const [phase, setPhase] = useState(0);
  const [eggs, setEggs] = useState(state.eggs);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    groupScraps(state.scraps, Boolean((state as { aiOptIn?: boolean }).aiOptIn)).then((result) => {
      if (live) {
        setEggs(demoEggs(result.eggs, state.scraps, DEMO_STREAK_LABEL));
        setReady(true);
      }
    });
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timers = (reduced ? [0] : [1000, 2300, 3700, 5000]).map((ms, i) =>
      setTimeout(() => setPhase(reduced ? 4 : i + 1), ms),
    );
    return () => {
      live = false;
      timers.forEach(clearTimeout);
    };
  }, []);
  const settled = phase === 4 && ready;
  return (
    <section className="screen cough">
      <div className={'curtain curtain-left ' + (phase ? 'part' : '')} />
      <div className={'curtain curtain-right ' + (phase ? 'part' : '')} />
      <h1>
        {settled
          ? `${state.scraps.length} became ${eggs.length}`
          : phase >= 3
            ? `${Math.max(eggs.length, state.scraps.length - Math.floor(((phase - 2) * state.scraps.length) / 2))}`
            : state.scraps.length}
      </h1>
      <Bird pose={phase < 2 ? 'cough' : 'idle'} fullness={phase < 2 ? 1 : 0} size={150} />
      <div className={'scrap-arena phase-' + phase}>
        {state.scraps.map((s, i) => (
          <span
            key={s.id}
            className="flying-scrap"
            style={
              {
                '--x': `${((i % 3) - 1) * 105}px`,
                '--y': `${Math.floor(i / 3) * 51}px`,
                '--r': `${((i % 3) - 1) * 4}deg`,
                '--target': `${eggs.findIndex((e) => e.scrapIds.includes(s.id)) === 0 ? -70 : 70}px`,
              } as React.CSSProperties
            }
          >
            {s.text}
          </span>
        ))}
      </div>
      {settled && (
        <div className="cough-eggs">
          {eggs.map((egg, i) => (
            <Egg key={egg.id} label={egg.label} count={egg.scrapIds.length} testId={`egg-${i}`} />
          ))}
        </div>
      )}
      {settled && (
        <button className="primary" data-testid="cough-done" onClick={() => patch({ eggs, screen: 'eggs' })}>
          see eggs
        </button>
      )}
    </section>
  );
}
