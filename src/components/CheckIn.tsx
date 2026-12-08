// OWNER: safety slice. Ambiguous phrasing → calm check-in with support options ALREADY visible.
export type CheckInProps = { open: boolean; onVenting: () => void; onClose: () => void };

export function CheckIn({ open, onVenting, onClose }: CheckInProps) {
  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" data-testid="checkin" className="sheet">
      <p>just venting, or feeling unsafe?</p>
      <a href="tel:1767">SOS 1767</a>
      <a href="tel:1771">mindline 1771</a>
      <button type="button" onClick={onVenting}>just venting</button>
      <button type="button" onClick={onClose}>back</button>
    </div>
  );
}
