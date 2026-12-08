// OWNER: UI/UX slice. Pure geometry + palette for the Worry Bird mascot.
// Everything static lives in SVG attributes (so the same markup renders in
// rsvg / README art); CSS in bird.css only animates transform + opacity.
import type { BirdPose } from '../types';

/** viewBox is 0 0 120 120 */
export const VIEW = 120;

/** Face centre x. The face sits a touch right of the body centre (3/4 view, tail on the left). */
export const FX = 62;

/**
 * Beak mouth point in viewBox units (0–120). Multiply by `size / 120` for px,
 * or use the `--beak-x` / `--beak-y` percentages on the bird root.
 * Scraps fly into / out of here.
 */
export const BEAK = { x: FX, y: 57.5 } as const;

/** Durations of the one-shot poses, ms. Kept in sync with bird.css. */
export const GULP_MS = 450;
export const COUGH_MS = 900;

export type BirdPalette = {
  body: string;
  shade: string;
  light: string;
  belly: string;
  bellyShade: string;
  beak: string;
  cheek: string;
  mouth: string;
  tongue: string;
  ink: string;
  ground: string;
  drop: string;
};

export const COLORS: BirdPalette = {
  body: '#b6b8f2',
  shade: '#9294e0',
  light: '#dedffb',
  belly: '#ffe08f',
  bellyShade: '#f6c766',
  beak: '#ff8a3d',
  cheek: '#ffa3c2',
  mouth: '#5b1f3c',
  tongue: '#ff7aa8',
  ink: '#2b2350',
  ground: '#efe3cd',
  drop: '#ffffff',
};

/** Safety pose: flat, quiet, nothing playful. */
export const STILL_COLORS: BirdPalette = {
  body: '#d3d0c9',
  shade: '#d3d0c9',
  light: '#d3d0c9',
  belly: '#e6e3dc',
  bellyShade: '#e6e3dc',
  beak: '#b3aea4',
  cheek: 'none',
  mouth: '#5d5966',
  tongue: '#5d5966',
  ink: '#55515f',
  ground: '#ebe5da',
  drop: '#ffffff',
};

const clamp01 = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);
const r = (n: number) => Math.round(n * 100) / 100;

export type Shape = {
  /** effective fullness after pose rules */
  f: number;
  /** half-width at the widest point */
  W: number;
  /** y of the widest point */
  Ym: number;
  top: number;
  bottom: number;
  body: string;
  belly: { cx: number; cy: number; rx: number; ry: number };
  wingL: { x: number; y: number };
  wingR: { x: number; y: number };
  footL: number;
  footR: number;
  tail: { x: number; y: number };
  ground: { rx: number };
};

export function effectiveFullness(pose: BirdPose, fullness: number): number {
  if (pose === 'empty') return 0;
  if (pose === 'still') return 0.15; // no belly joke on safety screens
  if (pose === 'proud') return Math.min(clamp01(fullness), 0.35);
  if (pose === 'sleep') return Math.min(clamp01(fullness), 0.6);
  return clamp01(fullness);
}

export function shape(pose: BirdPose, fullness: number): Shape {
  const f = effectiveFullness(pose, fullness);
  const slim = pose === 'empty';
  // Belly growth is eased so the first few worries show, and the last few really bulge.
  const g = f * f * 0.45 + f * 0.55;
  const W = slim ? 30 : 32.5 + 17 * g;
  const Ym = 71 + 6 * g;
  const top = 23;
  const bottom = 104;
  const cx = 60;

  // Head stays round; only the lower body balloons out.
  const headCp = 21 + 2 * g;
  const body = [
    `M${cx},${top}`,
    `C${r(cx + headCp)},${top} ${r(cx + W)},${r(Ym - 31)} ${r(cx + W)},${r(Ym)}`,
    `C${r(cx + W)},${r(Ym + 22)} ${r(cx + W * 0.72)},${bottom} ${cx},${bottom}`,
    `C${r(cx - W * 0.72)},${bottom} ${r(cx - W)},${r(Ym + 22)} ${r(cx - W)},${r(Ym)}`,
    `C${r(cx - W)},${r(Ym - 31)} ${r(cx - headCp)},${top} ${cx},${top}Z`,
  ].join(' ');

  const bellyTop = 67 - 4 * g;
  const bellyBottom = 101;
  const shoulder = 28.5 + 5 * g;

  return {
    f,
    W,
    Ym,
    top,
    bottom,
    body,
    belly: {
      cx: r(cx + 1.5),
      cy: r((bellyTop + bellyBottom) / 2),
      rx: r(W - 9.5 + 3 * g),
      ry: r((bellyBottom - bellyTop) / 2),
    },
    wingL: { x: r(cx - shoulder), y: 61 },
    wingR: { x: r(cx + shoulder + 1), y: 61 },
    footL: r(cx - 10 - 3 * g),
    footR: r(cx + 11 + 3 * g),
    tail: { x: r(cx - W * 0.86), y: r(86 + 2 * g) },
    ground: { rx: r(30 + 14 * g) },
  };
}

export { clamp01 };
