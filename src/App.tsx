// OWNER: flow slice. Placeholder shell.
import { useState } from 'react';
import { Bird } from './bird/Bird';
import { TalkButton } from './components/TalkButton';
import { SupportSheet } from './components/SupportSheet';

export function App() {
  const [help, setHelp] = useState(false);
  return (
    <div className="stage">
      <main className="phone">
        <Bird pose="idle" fullness={0.5} />
        <TalkButton onClick={() => setHelp(true)} />
        <SupportSheet open={help} onClose={() => setHelp(false)} />
      </main>
    </div>
  );
}
