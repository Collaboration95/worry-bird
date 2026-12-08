// Always-visible "talk to a person now" link on every screen.
export function TalkButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="talk" data-testid="talk-now" onClick={onClick}>
      talk to a person now
    </button>
  );
}
