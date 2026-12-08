import { useEffect, useState } from 'react';
import { Bird } from '../bird/Bird';
import type { Props } from './shared';
import { id } from './shared';
export function Flick({ state, patch, gate }: Props) {
  const [text, setText] = useState('');
  const [gulp, setGulp] = useState(false);
  const [nudge, setNudge] = useState(false);
  useEffect(() => {
    if (!nudge) return;
    const t = setTimeout(() => patch({ screen: 'nudge' }), 1200);
    return () => clearTimeout(t);
  }, [nudge, patch]);
  return (
    <section className="screen flick">
      <div className="topline">
        <span>hi, {state.name}</span>
        <span data-testid="counter">{state.scraps.length}</span>
      </div>
      <div className="bird-center">
        <Bird pose={gulp ? 'gulp' : 'idle'} fullness={Math.min(1, state.scraps.length / 13)} size={260} />
      </div>
      <form
        className="flick-form"
        onSubmit={(e) => {
          e.preventDefault();
          const value = text.trim();
          if (!value) return;
          gate(value, () => {
            const scraps = [...state.scraps, { id: id(), text: value, at: Date.now() }];
            patch({ scraps });
            setText('');
            setGulp(true);
            setTimeout(() => setGulp(false), 800);
            if (state.demo && scraps.length === 13) setNudge(true);
          });
        }}
      >
        <input
          data-testid="flick-input"
          aria-label="your worry"
          placeholder="3 words…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={100}
        />
        <button data-testid="flick-send" className="primary">
          flick
        </button>
      </form>
      <button className="text-button" onClick={() => patch({ screen: 'nudge' })}>
        worry time · {state.time}
      </button>
    </section>
  );
}
