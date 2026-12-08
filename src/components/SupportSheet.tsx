import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { Bird } from '../bird/Bird';
import '../styles/safety.css';

export type SupportSheetProps = { open: boolean; onClose: () => void; reason?: 'button' | 'clear' };

export function SafetyDialog({ title, testId, onClose, children }: {
  title: string; testId: string; onClose: () => void; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const previous = document.activeElement;
    dialog.showModal();
    heading.current?.focus();
    return () => {
      dialog.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);

  return (
    <dialog ref={ref} className="safety-dialog" aria-labelledby={titleId} data-testid={testId}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onKeyDown={event => {
        if (event.key !== 'Tab') return;
        const items = event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)');
        const first = items[0], last = items[items.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && (active === first || active === heading.current)) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first?.focus();
        }
      }}>
      <div className="safety-content">
        <div className="safety-bird" aria-hidden="true"><Bird pose="still" size={86} /></div>
        <h1 tabIndex={-1} ref={heading} id={titleId}>{title}</h1>
        {children}
      </div>
    </dialog>
  );
}

export function SupportLinks() {
  return (
    <div className="safety-links">
      <a className="safety-emergency" href="tel:995">995 · immediate danger</a>
      <a href="tel:1767">SOS 1767 · 24h call</a>
      <a href="https://wa.me/6591511767">SOS CareText · WhatsApp 9151 1767</a>
      <a href="tel:1771">mindline 1771 · 24/7</a>
      <a className="safety-secondary" href="https://wa.me/6566691771">mindline WhatsApp · 6669 1771</a>
    </div>
  );
}

export function SupportSheet({ open, onClose, reason }: SupportSheetProps) {
  if (!open) return null;
  return (
    <SafetyDialog testId="support-sheet" onClose={onClose}
      title={reason === 'clear' ? 'contact someone now' : 'someone is here right now'}>
      <SupportLinks />
      <button type="button" className="safety-back" data-testid="support-close" onClick={onClose}>back</button>
    </SafetyDialog>
  );
}
