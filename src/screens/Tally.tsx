import { Bird } from '../bird/Bird';
import { tally } from '../state';
import type { Props } from './shared';
export function Tally({ state, patch }: Props) {
  const result = tally(state);
  return (
    <section className="screen centered">
      <Bird pose="proud" size={230} />
      <h1 data-testid="tally">
        {result.never} of {result.resolved} never hatched
      </h1>
      <p className="caption">a reflection, not a score</p>
      <button data-testid="bridge-open" onClick={() => patch({ screen: 'bridge' })}>
        too heavy?
      </button>
      <button
        className="text-button"
        onClick={() =>
          patch({ screen: 'flick', scraps: [], eggs: [], picked: null, outcomes: [], asleep: false })
        }
      >
        back to today
      </button>
    </section>
  );
}
