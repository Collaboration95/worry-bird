import { Egg } from '../components/Egg';
import type { Outcome } from '../types';
import type { Props } from './shared';
export function Nextday({ state, patch }: Props) {
  const parked = state.eggs.filter((e) => e.id !== state.picked);
  const egg = parked[state.outcomes.length];
  function answer(value: Outcome) {
    const outcomes = [...state.outcomes, value];
    patch({ outcomes, screen: outcomes.length >= parked.length ? 'tally' : 'nextday' });
  }
  return (
    <section className="screen centered">
      <h1>did it hatch?</h1>
      {egg ? (
        <>
          <Egg label={egg.label} count={egg.scrapIds.length} variant="parked" />
          {egg.streak && egg.streak >= 3 ? (
            <button
              data-testid="bridge-open"
              className="text-button"
              onClick={() => patch({ screen: 'bridge' })}
            >
              day {egg.streak} · talk to someone
            </button>
          ) : null}
          <div className="outcomes">
            <button data-testid="outcome-didnt" onClick={() => answer('didnt')}>
              didn't happen
            </button>
            <button data-testid="outcome-handled" onClick={() => answer('handled')}>
              handled
            </button>
            <button data-testid="outcome-happened" onClick={() => answer('happened')}>
              happened
            </button>
            <button data-testid="outcome-open" onClick={() => answer('open')}>
              still open
            </button>
            <button data-testid="outcome-skip" onClick={() => answer('skip')}>
              skip
            </button>
          </div>
        </>
      ) : (
        <button onClick={() => patch({ screen: 'tally' })}>see reflection</button>
      )}
      <button className="text-button" onClick={() => patch({ screen: 'bridge' })}>
        too heavy?
      </button>
    </section>
  );
}
