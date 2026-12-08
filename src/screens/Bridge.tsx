import { useState } from 'react';
import { Bird } from '../bird/Bird';
import type { Props } from './shared';
export function Bridge({ patch, gate }: Props) {
  const [text, setText] = useState('hey, can we talk?');
  const [notice, setNotice] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setNotice('copied');
    } catch {
      setNotice('copy unavailable — select your text');
    }
  }
  return (
    <section className="screen centered">
      <Bird pose="still" size={150} />
      <h1>talk to someone</h1>
      <label>
        your words
        <textarea value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <button
        data-testid="bridge-friend"
        onClick={() =>
          gate(text, () => {
            void copy();
            window.open('https://wa.me/', '_blank', 'noopener,noreferrer');
          })
        }
      >
        copy & open WhatsApp
      </button>
      <button
        data-testid="bridge-counsellor"
        onClick={() =>
          gate(text, () => {
            void copy();
          })
        }
      >
        copy for counsellor
      </button>
      <a className="button-link" data-testid="bridge-mindline" href="tel:1771">
        mindline 1771
      </a>
      <p className="caption" role="status">
        {notice}
      </p>
      <button className="text-button" onClick={() => patch({ screen: 'eggs' })}>
        back
      </button>
    </section>
  );
}
