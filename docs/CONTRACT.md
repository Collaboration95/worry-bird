# Build contract (all delegates read this)

Repo root is the app. `npm run dev` → http://127.0.0.1:5182. `npm run build` must pass.

## File ownership (round 1)
| Slice | Owns |
|---|---|
| flow | `src/App.tsx`, `src/state.ts`, `src/screens/**`, `src/styles/screens.css` |
| safety + llm | `src/safety.ts`, `src/components/SupportSheet.tsx`, `src/components/CheckIn.tsx`, `src/components/TalkButton.tsx`, `src/styles/safety.css`, `src/llm.ts`, `src/prompts.ts`, `src/demo.ts`, `server/**`, `vite.config.ts`, `tests/**` |
| ui | `src/bird/**`, `src/components/Egg.tsx`, `src/styles/tokens.css`, `src/styles/egg.css`, `public/fonts/**`, `public/icons/**` |
| shots | `scripts/shots.mjs` |

`src/types.ts` is shared: don't change it without saying so in your final report.

## Component contracts (stable)
- `<Bird pose fullness size onAnimationDone onClick label />` from `src/bird/Bird.tsx`. Poses: `empty idle gulp cough proud still sleep`. `fullness` 0..1. Root has `data-testid="bird"` and `data-pose`.
- `<Egg label count variant onClick testId>children</Egg>` from `src/components/Egg.tsx`. Variants: `fresh parked picked cracked`.
- `classify(text): 'none'|'ambiguous'|'clear'` from `src/safety.ts`. Run on every text the user submits, before anything else.
- `<SupportSheet open onClose reason />`, `<CheckIn open onVenting onClose />`, `<TalkButton onClick />`.
- `clusterWorries(scraps): Promise<ClusterResult>` from `src/llm.ts`. Never throws. 6 s timeout → scripted result.
- `isDemoForced()`; `?demo=1` forces scripted mode; `?clean=1` hides the corner "demo" tag (the app then shows nothing extra; the video adds "Dramatised demo").

## data-testid contract (shots + video scripts depend on these)
`setup-name`, `setup-time`, `setup-go`, `flick-input`, `flick-send`, `counter`, `nudge-open`, `nudge-later`, `cough-done` (appears when eggs have settled), `egg-0`, `egg-1`, `egg-2`, `egg-rename-0`, `scrap-<id>`, `eggs-next`, `move-pick-0`, `move-input`, `move-save`, `flipside-open`, `flipside-input`, `flipside-flip`, `goto-nextday`, `outcome-didnt`, `outcome-handled`, `outcome-happened`, `outcome-open`, `outcome-skip`, `tally`, `bridge-open`, `bridge-friend`, `bridge-counsellor`, `bridge-mindline`, `talk-now`, `support-sheet`, `support-close`, `checkin`, `checkin-venting`, `demo-tag`, `bird`.

## Style rules (the user hates HTML slop)
- No gradients, glass, blur, shadow stacks, emoji, badges, marketing copy. Solid fills, 2.5–3 px ink outlines, one hard offset "lip" shadow on buttons/cards (Prompt Fu style).
- ≤ 6 words of UI copy per screen (sample content and buttons excepted). Lower-case, warm, plain.
- Real `<button>`s, visible focus, contrast ≥ 4.5:1, respect `prefers-reduced-motion`.
- Safety screens: the bird is still and grey; no animation, no jokes.

## Safety numbers (exact)
995 (immediate danger, first) · SOS 1767 (24h call, `tel:1767`) · SOS CareText WhatsApp 9151 1767 (`https://wa.me/6591511767`) · mindline 1771 (`tel:1771`; WhatsApp `https://wa.me/6566691771`). Never 6389 2222.
