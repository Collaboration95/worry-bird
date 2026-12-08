// OWNER: safety slice. Placeholder; keep this props contract.
export type SupportSheetProps = { open: boolean; onClose: () => void; reason?: 'button' | 'clear' };

export function SupportSheet({ open, onClose }: SupportSheetProps) {
  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label="Talk to a person" data-testid="support-sheet" className="sheet">
      <a href="tel:995">995 emergency</a>
      <a href="tel:1767">SOS 1767</a>
      <a href="https://wa.me/6591511767">SOS CareText</a>
      <a href="tel:1771">mindline 1771</a>
      <button type="button" onClick={onClose}>back</button>
    </div>
  );
}
