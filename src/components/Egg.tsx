// OWNER: UI/UX slice (visuals). Placeholder; keep this props contract.
import type { ReactNode } from 'react';

export type EggProps = {
  label: string;
  count?: number;
  variant?: 'fresh' | 'parked' | 'picked' | 'cracked';
  onClick?: () => void;
  children?: ReactNode;
  testId?: string;
};

export function Egg({ label, count, variant = 'fresh', onClick, children, testId }: EggProps) {
  const body = (
    <>
      <span className="egg__label">{label}</span>
      {count != null && <span className="egg__count">×{count}</span>}
      {children}
    </>
  );
  return onClick ? (
    <button type="button" className={`egg egg--${variant}`} onClick={onClick} data-testid={testId}>
      {body}
    </button>
  ) : (
    <div className={`egg egg--${variant}`} data-testid={testId}>
      {body}
    </div>
  );
}
