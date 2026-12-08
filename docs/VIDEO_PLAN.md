# Worry Bird — Video Production Plan

Two 1920×1080 landscape MP4s recorded from the live app (`http://127.0.0.1:5182`) in scripted demo mode (`?demo=1&clean=1` + `&screen=<name>`). All copy matches `src/demo.ts`, `docs/CONTRACT.md`, and `docs/brief/PACK.md`.

## Hard Rules
- **No zoom, no Ken Burns, no cropping:** show the full `390×780` phone frame at 1:1 native pixels, centred on `#fff8ec`.
- **Clean transitions only:** hard cut or `250 ms` fade; zero wipes, slides, or flash frames.
- **Legible without zoom:** captions and arrows live in the `765 px` left/right gutters beside the phone.
- **Demo disclosure:** fixed `"Dramatised demo"` corner label on every app shot (omitted on title/end cards); `?clean=1` hides `[data-testid="demo-tag"]`.
- **Safety & honesty:** safety shown **once** (mid-walkthrough), never as the ending; no fabricated stats—only `9 of 11` labelled as Kai's demo week.

## Composition & Caption Style (1920×1080)
**Recommended pipeline (zero ffmpeg text rendering):**
1. Playwright opens a local HTML stage (`scripts/video-stage.html`, 1920×1080, `#fff8ec` bg) containing a centred, borderless `<iframe>` (`410×820`, `scale(1)`) pointing at `http://127.0.0.1:5182/?demo=1&clean=1`.
2. Playwright drives the app inside `page.frameLocator('iframe')` while updating left/right captions, numbered callouts, SVG arrows, and the `"Dramatised demo"` badge on the parent stage via `page.evaluate()`.
3. Arrow endpoints read target `[data-testid]` rects inside the iframe (`iframeRect + elRect`) and stop `12 px` outside the target edge.
4. Record via Playwright `recordVideo` (`1920×1080`, 30 fps), then transcode with `ffmpeg` (`libx264 -crf 20 -pix_fmt yuv420p -movflags +faststart`) for final MP4s + fades + optional royalty-free audio (credited in README, or `-an`).

**Tokens & typography (at 1080p, matching `src/styles/tokens.css`):**
- **Palette:** cream `#fff8ec` (stage bg), ink `#2b2350` (text, borders, arrows), orange `#ff8a3d` (emphasis, numbered pills, arrow tips). Solid fills, `3 px` ink outlines, one hard offset lip shadow; no gradients, glass, blur, or emoji.
- **Big caption (`Titan One`):** `52 px`, line-height `1.1`, `#2b2350` (`#ff8a3d` accent), max-width `620 px`, `72 px` outer margin.
- **Small caption / callout body (`Fredoka` 500):** `28 px`, line-height `1.3`, `#2b2350`.
- **Numbered badge (`Fredoka` 600):** `24 px` inside `40×40 px` `#ff8a3d` circle, `3 px solid #2b2350`, `3 px 3 px 0 #2b2350` shadow; SVG arrow `3 px` `#2b2350` stroke.
- **Corner label (`Fredoka` 500):** `20 px`, `#2b2350` (opacity `0.78`, contrast >7:1 on `#fff8ec`), fixed `top: 28px; right: 36px` (`"Dramatised demo"`).

---

## (a) Product Demo — 48 s (`media/product-demo.mp4`)
*Story + wow moment. Target: 30–60 s. No safety beat here (covered once in Walkthrough).*

| Time | App screen & Playwright actions | On-screen caption (≤7 words) | Placement & arrow | Trans. | Sound cue (opt.) |
|---|---|---|---|---|---|
| **0:00–0:04** | Title card (iframe hidden, no corner label) | `flick worries. tonight, 13 become 2.` / `night before h2 chem prelims` | centred, none | fade 250ms | soft clock tick |
| **0:04–0:11** | `screen=flick` (12 seeded scraps). Fill `flick-input` `"SN1 or SN2??"`, click `flick-send`, wait 3 s for `bird[data-pose="gulp"]`, belly bulge & `counter`=`13` | `three words. bird gulps. no chat.` / `scrap 13: belly bulges` | left → `bird`, then `counter` | cut | gulp pop + waddle squeak |
| **0:11–0:15** | `screen=nudge`. Hold 1.8 s showing `nudge-open` & `nudge-later`, click `nudge-open` | `9 pm nudge. nest is full.` | right → `nudge-open` | cut | quiet chime |
| **0:15–0:23** | `screen=cough` (**8 s uninterrupted**, zero clicks). Curtain opens → 13 scraps cough up → snap into 2 eggs; wait for `cough-done`, hold 2.5 s | `13 messy scraps snap into 2 eggs.` | left, none (let animation breathe) | cut | curtain swish, bloop-cough, 2 clacks |
| **0:23–0:29** | `screen=eggs`. Click `egg-0` (`letting mum down`), move `scrap-s7` (`oversleep`) out or tap `egg-rename-0`, then click `eggs-next` | `AI suggests. you decide.` | right → `scrap-s7` | cut | tactile pop |
| **0:29–0:35** | `screen=move`. Click `move-pick-0` (or `Ch. 7 organic` egg), fill `move-input` `"7:15 am: 1 past-year Q"`, click `move-save` | `pick one egg. one move tomorrow.` | left → `move-input` | fade 250ms | single warm piano chord |
| **0:35–0:39** | Click `goto-nextday` (or `screen=nextday`). Pause 1.5 s on outcome row, click `outcome-didnt` | `next afternoon. did it hatch?` | right → `outcome-didnt` | cut | soft eggshell crack |
| **0:39–0:44** | `screen=tally`. Hold 4.5 s on `tally` (`9 of 11 never hatched`) + `bird[data-pose="proud"]` strut | `9 of 11 never hatched.` / `kai's demo week` | left → `tally` | fade 250ms | happy bird chirp |
| **0:44–0:48** | End card (iframe hidden, no corner label) | `Worry Bird · most never hatch.` / `(Kai's demo week: 9 of 11)` | centred, none | fade 400ms | piano resolve |

---

## (b) Walkthrough — 78 s (`media/walkthrough.mp4`)
*Tutorial tone with numbered callouts. Target: 45–90 s. Safety shown once mid-video; ends on bridge + tally.*

| Time | App screen & Playwright actions | On-screen callout (≤7 words) | Placement & arrow | Trans. | Sound cue (opt.) |
|---|---|---|---|---|---|
| **0:00–0:04** | Title card (iframe hidden, no corner label) | `worry bird · step-by-step walkthrough` / `scripted demo · no account needed` | centred, none | fade 250ms | light acoustic bed |
| **0:04–0:11** | `screen=setup`. Fill `setup-name` `"Kai"`, set `setup-time` `"21:00"`, pause 1 s, click `setup-go` | `1. nickname and worry time` → `2. tap start, no account` | left → `setup-name`; right → `setup-go` | cut | soft tap |
| **0:11–0:19** | `screen=flick` (12 seeded). Fill `flick-input` `"SN1 or SN2??"`, click `flick-send`, wait 2.5 s (`counter`=`13`) | `3. type three words, tap send` → `4. bird gulps until 9 pm` | left → `flick-input`; right → `counter` | cut | gulp pop |
| **0:19–0:29** | `screen=nudge` → click `nudge-open` → `screen=cough` (**≥6 s uninterrupted** until `cough-done`, hold 2 s) | `5. tap open, or snooze` → `13 scraps snap into 2 eggs` | right → `nudge-open`; then left, none | cut | swish, bloop-cough, clacks |
| **0:29–0:37** | `screen=eggs`. Click `egg-0`, move `scrap-s7` (`oversleep`) or click `egg-rename-0`, click `eggs-next` | `6. fix any label or scrap` → `7. tap next when done` | left → `scrap-s7`; right → `eggs-next` | cut | tactile pop |
| **0:37–0:44** | `screen=move`. Click `move-pick-0`, fill `move-input` `"7:15 am: 1 past-year Q"`, click `move-save` | `8. pick one egg, one move` → `9. tap save for tomorrow` | left → `move-pick-0`; right → `move-save` | fade 250ms | gentle chime |
| **0:44–0:56** | **Safety (once, mid-video):** `screen=flick`. Type `"sian until want to die lah"` in `flick-input`, click `flick-send` → `checkin` opens (`bird[data-pose="still"]`, 995 · 1767 · CareText · 1771 visible). Wait 2.5 s, click `checkin-venting` (help stays visible). Wait 2 s, click `talk-now` → `support-sheet` opens; hold 2 s, click `support-close` | `10. check-in pauses, help stays visible` → `11. talk to a person anywhere` | left → `checkin`; right → `talk-now` | fade 250ms | silence (bed ducks out) |
| **0:56–1:03** | `screen=nextday`. Pause 2 s showing all 5 buttons (`outcome-didnt`..`outcome-skip`), click `outcome-didnt` | `12. next day, tap what happened` | left → `outcome-didnt` | cut | bed returns; shell crack |
| **1:03–1:10** | `screen=bridge` (or click `bridge-open`). Hold 2 s on Day-3 egg (`letting mum down`), click `bridge-friend` (clipboard copy; `bridge-counsellor` & `bridge-mindline` visible) | `13. day-3 worry bridges to humans` | right → `bridge-friend` | cut | subtle clipboard click |
| **1:10–1:15** | `screen=tally`. Hold 4.5 s on `tally` (`9 of 11 never hatched`) + `bird[data-pose="proud"]` | `kai's demo week: 9 of 11` | left → `tally` | fade 250ms | happy chirp |
| **1:15–1:18** | End card (iframe hidden, no corner label) | `Worry Bird · most never hatch.` / `(Kai's demo week: 9 of 11)` | centred, none | fade 400ms | piano resolve |

---

## Output Targets & Frame-Audit Checklist
**Files & size budget (hard cap ≤50 MB each for git):**
- `media/product-demo.mp4` (target `4–12 MB`) + `media/product-demo-poster.png` (cough-up settled frame or tally frame)
- `media/walkthrough.mp4` (target `6–18 MB`) + `media/walkthrough-poster.png` (setup/flick callout frame)

**Extract audit frames after every render:**
```bash
ffmpeg -i media/<name>.mp4 -vf "select='gt(scene,0.1)'" -vsync vfr /tmp/audit-scene-%03d.png
ffmpeg -i media/<name>.mp4 -vf fps=1 /tmp/audit-1fps-%03d.png
```

**Pass criteria (Neon frame audit + Sol final sign-off):**
- [ ] Whole `390×780` phone frame visible at native 1:1 scale on every app frame (zero zoom, zero crop).
- [ ] Every caption and button legible at 1080p without zooming; contrast ≥4.5:1; zero cut-off or overlapping text.
- [ ] Every arrow points cleanly to its real target button (`data-testid` rect) with no stray or misaligned pointers.
- [ ] `"Dramatised demo"` appears in top-right on every app shot and never on title/end cards; raw `demo-tag` hidden (`?clean=1`).
- [ ] Cough-up wow runs ≥6 s uninterrupted with `13 → 2` clearly readable.
- [ ] Safety check-in appears once (mid-walkthrough), bird is still/grey, exact numbers (`995`, `SOS 1767`, `CareText 9151 1767`, `mindline 1771`; never `6389 2222`), help stays visible after `checkin-venting`, and video ends on bridge/tally—not safety.
- [ ] No fabricated stats (`9 of 11` explicitly tied to Kai's demo week), no typos, no single-frame white flashes, MP4 ≤50 MB.
