import { useState } from 'react';
import { Bird } from '../bird/Bird';
import type { Props } from './shared';
export function Setup({ state, patch, gate }: Props) {
  const [name, setName] = useState(state.name);
  const [time, setTime] = useState(state.time);
  return (
    <section className="screen setup">
      <h1>hello, worry bird</h1>
      <Bird pose="empty" size={220} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) gate(name, () => patch({ name: name.trim(), time, screen: 'flick' }));
        }}
      >
        <label>
          what should we call you?
          <input
            data-testid="setup-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={40}
          />
        </label>
        <label>
          worry time
          <input
            data-testid="setup-time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            required
          />
        </label>
        <button data-testid="setup-go" className="primary">
          let's go
        </button>
      </form>
      <p className="caption">no account needed</p>
    </section>
  );
}
