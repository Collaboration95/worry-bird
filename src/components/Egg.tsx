// OWNER: UI/UX slice (visuals). Keep this props contract.
// Eggs live in the bird's world: cream shell, ink outline, lavender speckles.
// When `onClick` is set the egg is a real <button>; don't pass interactive children then
// (render rename / pick buttons as siblings instead).
import type { ReactNode } from 'react';
import '../styles/egg.css';

export type EggProps = {
  label: string;
  count?: number;
  variant?: 'fresh' | 'parked' | 'picked' | 'cracked';
  onClick?: () => void;
  children?: ReactNode;
  testId?: string;
};

export function Egg({ label, count, variant = 'fresh', onClick, children, testId }: EggProps) {
  const text = (
    <>
      <span className="egg__label">{label}</span>
      {count != null && (
        <span className="egg__count num">
          <span className="egg__x" aria-hidden="true">
            ×
          </span>
          <span className="egg__sr">, </span>
          {count}
        </span>
      )}
    </>
  );

  const body =
    variant === 'cracked' ? (
      <>
        <CrackedShell />
        <span className="egg__under">{text}</span>
      </>
    ) : (
      <>
        <span className="egg__shell">
          <Speckles lying={variant === 'parked'} />
          {text}
        </span>
        {variant === 'parked' && <Nest />}
      </>
    );

  const className = `egg egg--${variant}`;
  return onClick ? (
    <button type="button" className={className} onClick={onClick} data-testid={testId}>
      {body}
      {children}
    </button>
  ) : (
    <div className={className} data-testid={testId}>
      {body}
      {children}
    </div>
  );
}

function Speckles({ lying }: { lying: boolean }) {
  // Dots hug the shell edges so they never sit under the words.
  const dots = lying
    ? [
        [16, 38, 2.4],
        [24, 66, 1.7],
        [118, 30, 1.8],
        [128, 56, 2.6],
        [112, 74, 1.6],
        [70, 10, 1.7],
      ]
    : [
        [30, 13, 2],
        [51, 9, 1.4],
        [12, 50, 2.2],
        [69, 44, 1.6],
        [66, 70, 2.4],
        [17, 76, 1.6],
      ];
  return (
    <svg className="egg__speckles" viewBox={lying ? '0 0 140 100' : '0 0 80 100'} preserveAspectRatio="none" aria-hidden="true">
      {dots.map(([cx, cy, r]) => (
        <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx={r} ry={r} />
      ))}
    </svg>
  );
}

function Nest() {
  return (
    <svg className="egg__nest" viewBox="0 0 220 64" aria-hidden="true">
      <path
        className="egg__nest-bowl"
        d="M8,14 C40,4 180,4 212,14 C214,24 206,38 190,48 C166,61 136,62 110,62 C84,62 54,61 30,48 C14,38 6,24 8,14Z"
      />
      <g className="egg__nest-weave">
        <path d="M22,22 C70,34 150,34 198,22" />
        <path d="M36,38 C80,48 140,48 184,38" />
      </g>
      <g className="egg__nest-twigs">
        <path d="M10,14 L2,8" />
        <path d="M210,14 L219,7" />
        <path d="M200,12 L206,3" />
      </g>
    </svg>
  );
}

const JAG = 'L32,55 L41,64 L51,54 L60,63 L69,54 L79,64 L88,55 L97,62';

function CrackedShell() {
  return (
    <svg className="egg__cracked" viewBox="0 0 120 118" aria-hidden="true">
      <ellipse className="egg__ground" cx="60" cy="112" rx="40" ry="4.5" />
      {/* bottom half: inside wall, then outer shell */}
      <path className="egg__shell-out" d={`M22,63 ${JAG} C99,90 82,110 60,110 C37,110 21,90 22,63Z`} />
      <path className="egg__shell-in" d={`M22,63 ${JAG} C92,72 30,74 22,63Z`} />
      <path className="egg__shell-line" d={`M22,63 ${JAG}`} />
      <g className="egg__speck">
        <circle cx="34" cy="88" r="2.2" />
        <circle cx="84" cy="94" r="1.8" />
        <circle cx="64" cy="100" r="1.5" />
      </g>
      {/* top half, tipped off to the side */}
      <g transform="translate(-14 -20) rotate(-24 60 50)">
        <path className="egg__shell-out" d={`M22,63 ${JAG} C97,34 82,12 60,12 C38,12 23,34 22,63Z`} />
        <path className="egg__shell-in" d={`M22,63 ${JAG} C92,56 30,54 22,63Z`} />
        <path className="egg__shell-line" d={`M22,63 ${JAG}`} />
        <g className="egg__speck">
          <circle cx="44" cy="26" r="2" />
          <circle cx="76" cy="34" r="2.4" />
        </g>
      </g>
      <path className="egg__crumb" d="M100,104 l6,-3 l1,5Z" />
      <path className="egg__crumb" d="M14,106 l5,-4 l3,5Z" />
    </svg>
  );
}
