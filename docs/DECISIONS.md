# Decisions

## D1 · Delivery platform: phone-first installable web app (PWA) — 2026-12-08 20:10 SGT

**Pick:** Vite + React + TypeScript web app, phone-first, installable to the home screen (manifest `start_url=/?flick=1` opens straight to the 3-word input). On a laptop or projector the same app renders inside a centred phone frame on the warm cream page.

**Why:**
- **Honest for SG youths.** Most JC/poly/ITE students revise with a phone beside them; ITE students may be phone-only. A home-screen icon that opens to the input is the closest real thing to "flick in 2 seconds".
- **Wow lands on a projector.** The cough-up (13 scraps → 2 eggs) is one continuous animation on one screen. A phone frame at full height reads clearly on a 1080p projector and in a landscape video with captions beside it.
- **Films cleanly.** Playwright can drive and record the real app at 1080p with no screen-recording artefacts.
- **One codebase, no install step for judges.** A URL works on any phone.

**Not chosen:**
- *Mac desk pet (Electron/Tauri):* lovely, and the user's original seed, but it only reaches laptop studiers, adds a native build, and the wow moment is the same animation. Kept as a one-line roadmap item: "same flow as a dock pet".
- *Telegram bot:* kills the character and the cough-up animation; chat is exactly what the spec says Worry Bird is not.

**Stack deviations from BUILD_BRIEF:** none. Paths `apps/worry-bird/` → repo root. Dev port 5182.
