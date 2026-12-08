// OWNER: UI/UX slice. Placeholder until the real mascot lands. Keep this props contract.
import type { BirdPose } from '../types';

export type BirdProps = {
  pose: BirdPose;
  /** 0 = slim, 1 = 13+ worries (belly bulge) */
  fullness?: number;
  /** rendered width in px (height scales) */
  size?: number;
  /** fired when a one-shot pose animation (gulp, cough) finishes */
  onAnimationDone?: () => void;
  onClick?: () => void;
  label?: string;
};

export function Bird({ pose, fullness = 0, size = 160, onClick, label = 'Worry Bird' }: BirdProps) {
  const belly = 34 + fullness * 14;
  const grey = pose === 'still';
  return (
    <svg
      className={`bird bird--${pose}`}
      data-testid="bird"
      data-pose={pose}
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label={label}
      onClick={onClick}
    >
      <ellipse cx="60" cy="66" rx={belly} ry="40" fill={grey ? '#d9d6cf' : '#fff1c9'} stroke="#2b2350" strokeWidth="3" />
      <circle cx="50" cy="56" r="4" fill="#2b2350" />
      <circle cx="72" cy="56" r="4" fill="#2b2350" />
      <path d="M58 64 l10 4 l-10 4 z" fill={grey ? '#a8a49a' : '#ff8a3d'} />
    </svg>
  );
}
