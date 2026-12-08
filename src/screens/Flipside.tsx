import { useState } from 'react';
import { Bird } from '../bird/Bird';
import type { Props } from './shared';
export function Flipside({ state, patch, gate }: Props) {
  const [text, setText] = useState('');
  const [flipped, setFlipped] = useState(false);
  return (
    <section className="screen centered">
      <Bird pose="idle" size={150} />
      <h1>if a friend said this, what would you say?</h1>
      {flipped ? (
        <div className="flip-card">
          {state.name}, {text.replace(/^you\s*/i, 'you ')}
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim())
              gate(text, () => {
                setFlipped(true);
                patch({
                  eggs: state.eggs.map((egg) =>
                    egg.id === state.picked ? { ...egg, flipside: text.trim() } : egg,
                  ),
                });
              });
          }}
        >
          <textarea
            data-testid="flipside-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
          />
          <button className="primary" data-testid="flipside-flip">
            flip
          </button>
        </form>
      )}
      <button onClick={() => patch({ screen: 'move' })}>back</button>
    </section>
  );
}
