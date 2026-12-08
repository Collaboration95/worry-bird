import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { TalkButton } from './components/TalkButton';
import { SupportSheet } from './components/SupportSheet';
import { CheckIn } from './components/CheckIn';
import { classify } from './safety';
import { initialState, persist, reducer } from './state';
import type { State } from './state';
import { Setup } from './screens/Setup';
import { Flick } from './screens/Flick';
import { Nudge } from './screens/Nudge';
import { Cough } from './screens/Cough';
import { Eggs } from './screens/Eggs';
import { Move } from './screens/Move';
import { Flipside } from './screens/Flipside';
import { Nextday } from './screens/Nextday';
import { Tally } from './screens/Tally';
import { Bridge } from './screens/Bridge';
import './styles/screens.css';
const screens = {
  setup: Setup,
  flick: Flick,
  nudge: Nudge,
  cough: Cough,
  eggs: Eggs,
  move: Move,
  flipside: Flipside,
  nextday: Nextday,
  tally: Tally,
  bridge: Bridge,
};
export function App() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const [help, setHelp] = useState<'button' | 'clear' | null>(null);
  const [check, setCheck] = useState(false);
  const pending = useRef<null | (() => void)>(null);
  const patch = useCallback((value: Partial<State>) => dispatch({ type: 'patch', value }), []);
  useEffect(() => persist(state), [state]);
  const gate = useCallback((text: string, action: () => void) => {
    const level = classify(text);
    if (level === 'clear') {
      setHelp('clear');
      return;
    }
    if (level === 'ambiguous') {
      pending.current = action;
      setCheck(true);
      return;
    }
    action();
  }, []);
  const Screen = screens[state.screen] || Setup;
  return (
    <div className="stage">
      <main className="phone">
        {state.demo && !new URLSearchParams(location.search).has('clean') && (
          <span className="demo-tag" data-testid="demo-tag">
            demo
          </span>
        )}
        <Screen state={state} patch={patch} gate={gate} />
        <footer className="global-footer">
          <TalkButton onClick={() => setHelp('button')} />
        </footer>
        <SupportSheet open={help !== null} reason={help ?? 'button'} onClose={() => setHelp(null)} />
        <CheckIn
          open={check}
          onClose={() => {
            setCheck(false);
            pending.current = null;
          }}
          onVenting={() => {
            const action = pending.current;
            pending.current = null;
            action?.();
          }}
        />
      </main>
    </div>
  );
}
