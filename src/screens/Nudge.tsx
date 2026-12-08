import { Bird } from '../bird/Bird';
import type { Props } from './shared';
export function Nudge({ state, patch }: Props) {
  return (
    <section className="screen centered">
      <span className="caption">{state.time}</span>
      <Bird pose="idle" fullness={Math.min(1, state.scraps.length / 13)} size={250} />
      <h1>nest is full · {state.scraps.length}</h1>
      <div className="row">
        <button className="primary" data-testid="nudge-open" onClick={() => patch({ screen: 'cough' })}>
          open
        </button>
        <button data-testid="nudge-later" onClick={() => patch({ screen: 'flick' })}>
          later
        </button>
      </div>
    </section>
  );
}
