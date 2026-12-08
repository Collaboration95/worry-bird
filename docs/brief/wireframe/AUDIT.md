# Worry Bird Wireframe — Audit & Fixes

Audited [`index.html`](/Users/speedpowermac/Documents/projects/CODE_MAIN/personal/yih-2026/hack/wireframes/worry-bird/index.html) at 390×780 via headless Chrome against `WIREFRAME_BRIEF.md` and `SPEC.md`. Kept the file self-contained under 500 lines (476 lines) with zero console errors.

## Copy changes (before → after)

| Screen | Before | After | Why |
|---|---|---|---|
| Persistent footer (Screens 1–6) | `feeling unsafe?` (Screen 1 only) | `talk to a person now` (all screens 1–6) | Matches spec's always-available user-controlled safety link; reachable from every screen. |
| Screens 1–2 button | `Flick` | `flick` | Lower-case, consistent with `didn't happen`. |
| Screen 3 buttons | `Open` / `Later` | `open` / `later` | Lower-case, warm, plain. |
| Screen 4 header | `13 became 2` + boxed `↻` button | `13 became 2` (tap bird to replay) | Removed dev-ish `↻` button chrome; character-led replay. |
| Screen 7 back link | `← Back` (always returned to Screen 1) | `← back` (returns to prior screen) | Lower-case; preserves user's place in the flow. |
| Screen 7 heading | `You are not alone right now.` | `someone is here right now` | Lower-case, ≤6 words (5), plain, avoids canned therapy tone. |
| Screen 7 CareText / 995 | `CareText` · `Emergency` | `SOS CareText` · `emergency` | Matches canonical spec naming and lower-case style. |

All screens stay strictly ≤6 words of UI copy (0–5 words per screen).

## Character, animation & wow-moment fixes

- **Fixed bird SVG anatomy & 6 distinct poses:** moved the cheek blush clear of the wing edge (previously collided with the wing on every screen), added subtle brows, added a sweat drop on the bulging `pose-full` bird, and shifted wing + tail outward when bulging so the tail no longer disappears behind the torso.
- **Made belly bulge + cough-up land:** Screen 4 now starts bulging (`pose-full`), heaves forward with scrunched `> <` eyes, wide beak, and puff lines (`is-coughing`), bursts 13 non-overlapping SG student scraps into 2 readable spatial clusters, visibly **deflates** to `pose-empty`, and snaps the scraps into 2 editable eggs within ~1.4 s.
- **Screen 2 gulp counter:** starts at `12` and ticks cleanly to `13` when the first scrap lands, matching Screen 3's `nest full · 13` (and updating dynamically if the user flicks more).
- **Screen 5 nest layout:** eliminated the ~240 px vertical gap and nested the parked egg inside the woven nest rim rather than floating above it.
- **Screen 6 egg crack:** replaced overlapping `clip-path` divs and ghost background egg (which overlapped the tally card) with a clean inline SVG intact egg that splits cleanly into two jagged stroked shells above `9 of 11 never hatched`, paired with the strutting bird (`pose-proud`).

## Slop removal

- Removed `repeating-linear-gradient` from the Worry Time curtains (replaced with flat solid `--yolk` panels and a single seam line).
- Removed the fake Dynamic Island `.notch` chrome at the top of the phone frame.
- Removed the yellow pill badge around the Screen 2 counter (`13`) in favor of plain tabular-nums typography.
- Replaced the boxed `↻` replay button and heavy circled Unicode `✎` edit badge with tap-the-bird replay and a crisp 15 px inline SVG pencil icon.

## Accessibility & contrast

- Replaced all `<div role="button">` elements (eggs on Screens 4–6) with real `<button type="button">` elements and eliminated nested interactive controls (rename button is now a sibling of the pick button, not nested inside it).
- Fixed initial dot pager state (`go(1)` on load so Dot 1 starts with `aria-current="step"`) and set `inert` + `aria-hidden="true"` on inactive screens so keyboard Tab focus never leaks into hidden screens.
- Verified WCAG AA contrast ≥4.5:1 on every text pair (muted `#57534A` ≥6.56:1 on all surfaces, placeholder `#68635A` 5.96:1 on white, ink `#1F1E1B` on yolk `#F2B705` 9.17:1; yolk never used for text).
- Preserved visible `:focus-visible` outlines (including `.move-input` and `.flick-form:focus-within`), Escape-to-cancel on inline egg rename, and `prefers-reduced-motion: reduce`.
