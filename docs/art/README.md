# Worry Bird art

Every file here is rendered from `src/bird/Bird.tsx` by `node scripts/bird-art.mjs`.
Change the bird there, then run the script again. Don't hand-edit these files.

| File | Pose |
|---|---|
| `worry-bird.svg` / `.png` | hero: idle, a few worries in |
| `worry-bird-full.svg` / `.png` | idle at fullness 1: the belly bulge and the sweat drop |
| `worry-bird-proud.svg` / `.png` | proud (the strut is frozen) |
| `worry-bird-sleep.svg` / `.png` | sleep |
| `worry-bird-still.svg` / `.png` | still: for safety screens only |
| `pose-sheet.png` | every pose at fullness 0, 0.5 and 1, gulp/cough frames, 64 and 320 px, eggs, base UI |

The PNGs are 512 px. The PWA icons in `public/icons/` come from the same script.
The pose sheet is live at `/scripts/pose-sheet.html` on the dev server.

## Model sheet
- Round, slightly anxious lavender bird. Ink `#2b2350` 3 px outline, flat fills, one solid side-shade crescent and one solid highlight. No gradients.
- Big glossy eyes (ink with two white dots), worried brows, pink cheeks, orange beak and feet, a yolk belly, a two-feather tuft, a little tail on the left.
- Fullness only grows the lower body. The head stays the same, so the face still reads at 64 px.
- `still` is grey and flat. It has no blush, no brows, no highlight and no motion.
