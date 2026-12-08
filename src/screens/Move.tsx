import { useState } from 'react';
import { Egg } from '../components/Egg';
import { Bird } from '../bird/Bird';
import type { Props } from './shared';
export function Move({ state, patch, gate }: Props) {
  const [move, setMove] = useState(state.eggs.find((e) => e.id === state.picked)?.move || '');
  return (
    <section className="screen scroll-screen">
      <h1>one move tomorrow</h1>
      <p className="caption">pick one egg</p>
      <div className="egg-list">
        {state.eggs.map((egg, i) => (
          <Egg
            key={egg.id}
            label={egg.label}
            count={egg.scrapIds.length}
            variant={state.picked === egg.id ? 'picked' : 'parked'}
            testId={`move-pick-${i}`}
            onClick={() => {
              patch({ picked: egg.id });
              setMove(egg.move || '');
            }}
          />
        ))}
      </div>
      {state.picked && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (move.trim())
              gate(move, () =>
                patch({
                  eggs: state.eggs.map((egg) =>
                    egg.id === state.picked ? { ...egg, move: move.trim() } : egg,
                  ),
                  asleep: true,
                }),
              );
          }}
        >
          <label>
            your move
            <input
              data-testid="move-input"
              value={move}
              onChange={(e) => setMove(e.target.value)}
              placeholder="7:15 am: 1 past-year Q"
              required
            />
          </label>
          <button className="primary" data-testid="move-save">
            save
          </button>
        </form>
      )}
      <button
        className="text-button"
        data-testid="flipside-open"
        onClick={() => patch({ screen: 'flipside' })}
      >
        try flipside
      </button>
      {state.asleep && (
        <div className="sleep-panel">
          <Bird pose="sleep" size={110} />
          <p>see you tomorrow</p>
          <button
            className="primary"
            data-testid="goto-nextday"
            onClick={() => patch({ screen: 'nextday', outcomes: [] })}
          >
            next day
          </button>
        </div>
      )}
    </section>
  );
}
