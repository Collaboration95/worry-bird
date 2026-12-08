import { useLayoutEffect, useRef, useState } from 'react';
import { SafetyDialog, SupportLinks, SupportSheet } from './SupportSheet';

export type CheckInProps = { open: boolean; onVenting: () => void; onClose: () => void };

function OpenCheckIn({ onVenting, onClose }: Omit<CheckInProps, 'open'>) {
  const [venting, setVenting] = useState(false);
  const [support, setSupport] = useState(false);
  const note = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => { if (venting) note.current?.focus(); }, [venting]);

  // The parent can dismiss the check-in in onVenting. Notify it on the
  // explicit return so that tapping "just venting" keeps help within reach.
  const leave = venting ? onVenting : onClose;
  return (
    <>
      <SafetyDialog testId="checkin" title="just venting, or feeling unsafe?" onClose={onClose}>
        {venting ? (
          <p className="safety-note" ref={note} tabIndex={-1}>ok. they're here if you need them.</p>
        ) : (
          <div className="safety-choices">
            <button type="button" data-testid="checkin-venting" onClick={() => setVenting(true)}>just venting</button>
            <button type="button" onClick={() => setSupport(true)}>feeling unsafe</button>
          </div>
        )}
        <SupportLinks />
        <button type="button" className="safety-back" onClick={leave}>back</button>
      </SafetyDialog>
      <SupportSheet open={support} onClose={() => setSupport(false)} reason="clear" />
    </>
  );
}

export function CheckIn({ open, ...props }: CheckInProps) {
  return open ? <OpenCheckIn {...props} /> : null;
}
