// OWNER: UI/UX slice. Worry Bird mascot: hand-built inline SVG, CSS-keyframe motion.
// Props contract is shared with the flow slice; keep it stable.
import { useEffect, useId, useRef, type CSSProperties } from 'react';
import type { BirdPose } from '../types';
import {
  BEAK,
  COLORS,
  COUGH_MS,
  FX,
  GULP_MS,
  STILL_COLORS,
  VIEW,
  shape,
  type BirdPalette,
} from './geometry';
import './bird.css';

export { BEAK, COUGH_MS, GULP_MS, VIEW as BIRD_VIEWBOX } from './geometry';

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

/** Beak point in page px for a rendered bird root (the element with data-testid="bird"). */
export function beakPoint(root: Element): { x: number; y: number } {
  const b = root.getBoundingClientRect();
  return { x: b.left + (BEAK.x / VIEW) * b.width, y: b.top + (BEAK.y / VIEW) * b.height };
}

const oneShotMs = (pose: BirdPose) => (pose === 'gulp' ? GULP_MS : pose === 'cough' ? COUGH_MS : 0);

export function Bird({
  pose,
  fullness = 0,
  size = 160,
  onAnimationDone,
  onClick,
  label = 'Worry Bird',
}: BirdProps) {
  const done = useRef(onAnimationDone);
  useEffect(() => {
    done.current = onAnimationDone;
  });

  useEffect(() => {
    const ms = oneShotMs(pose);
    if (!ms) return;
    const reduce =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t = window.setTimeout(() => done.current?.(), reduce ? 150 : ms);
    return () => window.clearTimeout(t);
  }, [pose]);

  const style = {
    width: size,
    height: size,
    '--beak-x': `${(BEAK.x / VIEW) * 100}%`,
    '--beak-y': `${(BEAK.y / VIEW) * 100}%`,
  } as CSSProperties;

  const svg = <BirdSvg pose={pose} fullness={fullness} size={size} />;

  return onClick ? (
    <button
      type="button"
      className={`bird bird--${pose} bird--button`}
      data-testid="bird"
      data-pose={pose}
      style={style}
      onClick={onClick}
      aria-label={label}
    >
      {svg}
    </button>
  ) : (
    <div className={`bird bird--${pose}`} data-testid="bird" data-pose={pose} style={style} role="img" aria-label={label}>
      {svg}
    </div>
  );
}

const origin = (x: number, y: number): CSSProperties => ({ transformOrigin: `${x}px ${y}px` });

const WING = 'M3,-5 C-5,-6 -11,4 -10.5,15 C-10,21 -5,24.5 -1,20.5 C3,15.5 5.5,4 3,-5Z';

function wingAngle(pose: BirdPose, f: number): number {
  switch (pose) {
    case 'empty':
      return 2;
    case 'proud':
      return 40;
    case 'cough':
      return 24;
    case 'sleep':
      return -6;
    case 'still':
      return 0;
    default:
      return 4 + 16 * f;
  }
}

type Brow = { inner: number; outer: number } | null;

function brows(pose: BirdPose, f: number): Brow {
  switch (pose) {
    case 'empty':
      return { inner: 35.4, outer: 36.6 };
    case 'idle': {
      const w = 0.35 + 0.65 * f;
      return { inner: 36.4 - 3 * w, outer: 37.2 + 0.8 * w };
    }
    case 'gulp':
      return { inner: 33.6, outer: 34.4 };
    case 'sleep':
      return { inner: 38.6, outer: 38.2 };
    default:
      return null;
  }
}

/** Pure drawing. Used by <Bird/> and by scripts/bird-art.mjs for README art + icons. */
export function BirdSvg({
  pose,
  fullness = 0,
  size = 160,
  palette,
}: {
  pose: BirdPose;
  fullness?: number;
  size?: number;
  palette?: BirdPalette;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const c = palette ?? (pose === 'still' ? STILL_COLORS : COLORS);
  const s = shape(pose, fullness);
  const still = pose === 'still';
  const full = pose === 'idle' && s.f >= 0.75;
  const ink = c.ink;
  const eyeL = FX - 11.5;
  const eyeR = FX + 11.5;
  const eyeY = 46;
  const wa = wingAngle(pose, s.f);
  const b = brows(pose, s.f);
  const open = pose === 'cough';
  const clipBody = `${uid}-body`;
  const clipBelly = `${uid}-belly`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="bird__svg"
      viewBox={`0 0 ${VIEW} ${VIEW}`}
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      style={{ '--deflate-x': Math.max(30 / s.W, 0.86).toFixed(3) } as CSSProperties}
    >
      <defs>
        <clipPath id={clipBody}>
          <path d={s.body} />
        </clipPath>
        <clipPath id={clipBelly}>
          <ellipse cx={s.belly.cx} cy={s.belly.cy} rx={s.belly.rx} ry={s.belly.ry} />
        </clipPath>
      </defs>

      <ellipse className="b-ground" cx="60" cy="109" rx={s.ground.rx} ry="3.6" fill={c.ground} style={origin(60, 109)} />

      <g className="b-body" style={origin(60, 107)}>
        <g className="b-tail" style={origin(s.tail.x, s.tail.y)}>
          <g transform={`translate(${s.tail.x} ${s.tail.y})`} fill={c.shade} stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
            <path d="M3,-1 C-5,-2 -13,-7 -16,-15 C-9,-15.5 -2,-11 3,-5Z" />
            <path d="M3,3 C-4,4 -12.5,2 -18,-4 C-12,-8 -4,-5 3,-1Z" />
          </g>
        </g>

        <g className="b-tuft" style={origin(61, 25)}>
          <g
            fill={c.shade}
            stroke={ink}
            strokeWidth="2.6"
            strokeLinejoin="round"
            transform={pose === 'sleep' ? 'rotate(-28 60 26)' : pose === 'proud' ? 'rotate(6 60 26)' : undefined}
          >
            <path d="M58.5,27 C54,21 53.5,14.5 56.5,9.5 C61,12.5 62,20 58.5,27Z" />
            <path d="M61,27 C62.5,20 66.5,14.5 72,13.5 C71.5,20 67.5,25 61,27Z" />
          </g>
        </g>

        <g fill={c.beak} stroke={ink} strokeWidth="2.6">
          <g className="b-foot b-foot--l" style={origin(s.footL, 108)}>
            <rect x={s.footL - 7} y="99" width="14" height="9.5" rx="4.75" />
          </g>
          <g className="b-foot b-foot--r" style={origin(s.footR, 108)}>
            <rect x={s.footR - 7} y="99" width="14" height="9.5" rx="4.75" />
          </g>
        </g>

        <g className="b-torso">
          <path d={s.body} fill={c.shade} />
          <g clipPath={`url(#${clipBody})`}>
            <path d={s.body} fill={c.body} transform="translate(-4.5 -4)" />
            <g className="b-belly" style={origin(s.belly.cx, s.belly.cy + s.belly.ry)}>
              <ellipse cx={s.belly.cx} cy={s.belly.cy} rx={s.belly.rx} ry={s.belly.ry} fill={c.bellyShade} />
              <ellipse
                cx={s.belly.cx - 3}
                cy={s.belly.cy - 2.5}
                rx={s.belly.rx}
                ry={s.belly.ry}
                fill={c.belly}
                clipPath={`url(#${clipBelly})`}
              />
            </g>
            {!still && (
              <ellipse cx="45" cy="35" rx="7" ry="3.4" fill={c.light} transform="rotate(-34 45 35)" />
            )}
          </g>
          <path d={s.body} fill="none" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        </g>

        {[
          { k: 'l', p: s.wingL, t: `translate(${s.wingL.x} ${s.wingL.y}) rotate(${wa})` },
          { k: 'r', p: s.wingR, t: `translate(${s.wingR.x} ${s.wingR.y}) scale(-1 1) rotate(${wa})` },
        ].map(({ k, p, t }) => (
          <g key={k} className={`b-wing b-wing--${k}`} style={origin(p.x, p.y)}>
            <path d={WING} transform={t} fill={c.shade} stroke={ink} strokeWidth="2.6" strokeLinejoin="round" />
          </g>
        ))}

        <g className="b-face">
          {!still && (
            <g fill={c.cheek}>
              <ellipse cx={FX - 18.5} cy="55.5" rx={pose === 'proud' ? 5.4 : 4.6} ry={pose === 'proud' ? 3 : 2.7} />
              <ellipse cx={FX + 18} cy="55.5" rx={pose === 'proud' ? 5.4 : 4.6} ry={pose === 'proud' ? 3 : 2.7} />
            </g>
          )}

          <Eyes pose={pose} ink={ink} xs={[eyeL, eyeR]} y={eyeY} />

          {b && (
            <g fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round">
              <path d={`M${FX - 17.5},${b.outer} Q${FX - 12.5},${Math.min(b.inner, b.outer) - 1.4} ${FX - 7},${b.inner}`} />
              <path d={`M${FX + 17.5},${b.outer} Q${FX + 12.5},${Math.min(b.inner, b.outer) - 1.4} ${FX + 7},${b.inner}`} />
            </g>
          )}

          <g className="b-beak">
            {(pose === 'gulp' || open) && (
              <g className="b-mouth" style={origin(FX, 56)}>
                <ellipse cx={FX} cy={open ? 59 : 58.5} rx={open ? 5.8 : 4.6} ry={open ? 5.4 : 3.6} fill={c.mouth} stroke={ink} strokeWidth="2.2" />
                {open && <ellipse cx={FX} cy="62" rx="3.2" ry="1.9" fill={c.tongue} />}
              </g>
            )}
            <g className="b-jaw" transform={open ? 'translate(0 7)' : undefined}>
              <path
                d={`M${FX - 5},56.6 Q${FX},58.4 ${FX + 5},56.6 Q${FX + 0.5},62.8 ${FX},62.8 Q${FX - 0.5},62.8 ${FX - 5},56.6Z`}
                fill={c.beak}
                stroke={ink}
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            </g>
            <g className="b-upper" transform={open ? 'translate(0 -2)' : undefined}>
              <path
                d={`M${FX - 6.6},55.6 Q${FX},48.6 ${FX + 6.6},55.6 Q${FX},58.2 ${FX - 6.6},55.6Z`}
                fill={c.beak}
                stroke={ink}
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            </g>
          </g>

          {pose === 'gulp' && <circle className="b-lump" cx={FX - 1} cy="66" r="4.2" fill={c.shade} stroke={ink} strokeWidth="2" />}

          {open && (
            <g className="b-puff" fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" style={origin(FX, 59)}>
              <path d={`M${FX - 10},61.5 L${FX - 17},64.5`} />
              <path d={`M${FX - 9},67 L${FX - 14.5},72`} />
              <path d={`M${FX + 10},61.5 L${FX + 17},64.5`} />
              <path d={`M${FX + 9},67 L${FX + 14.5},72`} />
            </g>
          )}

          {full && (
            <g className="b-sweat" style={origin(93, 30)}>
              <path
                d="M93,22.5 C96,27.5 97.5,30.5 97.5,32.5 C97.5,35 95.5,36.5 93,36.5 C90.5,36.5 88.5,35 88.5,32.5 C88.5,30.5 90,27.5 93,22.5Z"
                fill={c.drop}
                stroke={ink}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}

function Eyes({ pose, ink, xs, y }: { pose: BirdPose; ink: string; xs: [number, number]; y: number }) {
  if (pose === 'proud') {
    return (
      <g fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round">
        {xs.map((x) => (
          <path key={x} d={`M${x - 5},${y + 1.5} Q${x},${y - 5.5} ${x + 5},${y + 1.5}`} />
        ))}
      </g>
    );
  }
  if (pose === 'sleep') {
    return (
      <g fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round">
        {xs.map((x) => (
          <path key={x} d={`M${x - 5},${y} Q${x},${y + 4.5} ${x + 5},${y}`} />
        ))}
      </g>
    );
  }
  if (pose === 'cough') {
    const [l, r] = xs;
    return (
      <g fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M${l - 4.5},${y - 4.5} L${l + 3.5},${y} L${l - 4.5},${y + 4.5}`} />
        <path d={`M${r + 4.5},${y - 4.5} L${r - 3.5},${y} L${r + 4.5},${y + 4.5}`} />
      </g>
    );
  }
  if (pose === 'still') {
    return (
      <g fill={ink}>
        {xs.map((x) => (
          <ellipse key={x} cx={x} cy={y + 0.5} rx="4.2" ry="4.8" />
        ))}
      </g>
    );
  }
  const squint = pose === 'gulp';
  return (
    <g>
      {xs.map((x) => (
        <g key={x} className="b-eye">
          <ellipse cx={x} cy={y} rx="6" ry={squint ? 6.6 : 7.2} fill={ink} />
          <circle cx={x + 2.1} cy={y - 2.7} r="2.5" fill="#fff" />
          <circle cx={x - 2.2} cy={y + 3} r="1.15" fill="#fff" />
        </g>
      ))}
    </g>
  );
}
