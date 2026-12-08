import '../styles/safety.css';

export function TalkButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="safety-talk" data-testid="talk-now" onClick={onClick}>
      talk to a person now
    </button>
  );
}
