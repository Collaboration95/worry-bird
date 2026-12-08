<img src="docs/art/worry-bird.png" width="128" height="128" alt="Worry Bird, a round, slightly anxious bird">

# Worry Bird: flick worries at a bird all day

**Youth Impact Hack 2026 · Mental Health track · Singapore**

Flick three-word worries at a bird while you study, with no chat and no advice. At Worry Time, **13 worries become 2 eggs** with suggested labels you can rename, split or merge. Pick one move for tomorrow, and check the next day to see which never hatched.

<!-- TODO: replace Live demo href with deployed URL -->
[**Live demo ↗**](#run-locally) · [**Demo video ↗**](media/worry-bird-demo.mp4) · [**Walkthrough ↗**](media/worry-bird-walkthrough.mp4)

![Worry Bird phone-first flow: flick, cough-up into eggs, and next-day check](docs/images/hero.png)

## How it works

1. **Flick.** Set a nickname and a Worry Time (no account). All day, tap the bird and type three words; it gulps each scrap silently and gets fuller.
2. **Worry Time.** At your set time, a small nudge says the nest is full. Tap to open (or snooze), and a one-second curtain parts inside the app.
3. **Cough-up.** The bird coughs up the day's scraps, which group into 2–3 eggs with suggested labels.
4. **Fix and pick one move.** Rename, split or merge any egg—AI only proposes. Pick one egg to act on, write one move for tomorrow, and leave the rest in the nest. For a self-critical egg, an optional Flipside card asks what you would tell a friend and flips your own line back to your nickname.
5. **Did it hatch?** Next day, parked eggs return. Tap didn't happen, handled, happened, still open, or skip; if the same egg returns three days running (or feels too heavy), the bird bridges you to a friend on WhatsApp (copied to clipboard, never in a URL), your school counsellor, or mindline 1771.

A **Talk to a person now** button stays on every screen—no detection needed.

## Safety

Every submitted entry runs through a deterministic **Two-Beat gate** (`src/safety.ts`) before any AI call:

- **Clear risk language** switches the bird to a still, grey state with plain copy and an offline-readable support sheet: **995** (immediate emergency) · **SOS 1767** · **SOS CareText WhatsApp 9151 1767** · **mindline 1771** (WhatsApp +65 6669 1771).
- **Ambiguous phrasing** (such as *"sian until want to die lah"*) opens a calm check-in with those same support options already visible. Tapping "just venting" is never proof of safety and never hides help.

Worry Bird never diagnoses and is not therapy.

## Inside

**Phone-first web app.** Built with Vite, React, TypeScript and plain CSS (no UI kits). Installing to the home screen opens straight to the three-word input (`/?flick=1`); on a laptop or projector, the app renders inside a centred phone frame.

**Safety before AI.** `src/safety.ts` runs locally on every text input first. Only evening clustering calls `POST /api/llm`, served by a Vite dev-server plugin (`server/llmPlugin.ts`) that keeps `OPENAI_API_KEY` on the server and calls a small OpenAI model with JSON output.

**Scripted fallback by default.** `src/llm.ts` validates JSON output and falls back to `src/demo.ts` on any error, 6-second timeout, missing key (`503`), or `?demo=1`. Inline SVG bird poses live in `src/bird/Bird.tsx`.

```text
src/
  App.tsx, state.ts, types.ts   # screen flow, localStorage state (7-day expiry)
  screens/                      # setup, flick, nudge, cough, eggs, move, flipside, nextday, tally, bridge
  bird/                         # Bird.tsx inline SVG poses (empty..sleep)
  components/                   # Egg, SupportSheet, CheckIn, TalkButton
  safety.ts                     # deterministic Two-Beat classifier (runs before AI)
  llm.ts, prompts.ts, demo.ts   # clusterWorries(), JSON prompts, scripted fallback
server/
  llmPlugin.ts                  # Vite dev middleware for POST /api/llm
```

## Why it might help

Three steps are adapted from published research (none of these studies tested Worry Bird with Singapore students):

- **Worry postponement** (adapted from Borkovec et al. 1983; McGowan & Behar 2013; Dippel, Brosschot, & Verkuil 2024): A review of seven randomized trials (*N* = 999, majority women; 1 week to 1 month, long-term follow-up lacking) found small reductions in daily worry duration (*d* = 0.313) and frequency (*d* = 0.189) compared with recording worries.
- **Outcome check** (adapted from LaFreniere & Newman 2020): In a small study of 29 people with GAD (worries recorded over 10 days, outcomes over 30 days), 91.4% of recorded worry predictions did not occur during follow-up.
- **Self-distancing** (adapted from Kross et al. 2014, optional Flipside): Across seven studies (*N* = 585, adolescents and adults, not specifically Singapore youth), using one's name or non-first-person pronouns supported psychological distance during self-reflection.

The personal "Did it hatch?" tally is a reflection aid, not a validated score.

## Privacy

Scraps stay on your device in `localStorage` and auto-delete after 7 days. There is no account and no analytics. Only the evening batch goes to `/api/llm` when live mode is on; with no API key, the app runs fully scripted and nothing leaves the device.

## Run locally

```sh
npm install
npm run dev
```

Open **http://127.0.0.1:5182**. With no key, the app runs in scripted demo mode automatically (`?demo=1` forces scripted mode; `?clean=1` hides the corner `demo` tag for filming).

For live evening clustering, copy `.env.example` to `.env.local` and set `OPENAI_API_KEY=` (server-side only; never sent to the browser). `OPENAI_MODEL=` optionally overrides the default small model.

```sh
npm run build   # type-check and production build
npm test        # run unit tests
npm run shots   # headless Chrome flow screenshots to shots/
```

<details>
<summary><strong>Repository guide</strong></summary>

| Path | What's there |
| --- | --- |
| [`src/App.tsx`](src/App.tsx), [`src/state.ts`](src/state.ts), [`src/types.ts`](src/types.ts) | Flow router, 7-day `localStorage` state and shared types |
| [`src/screens/`](src/screens/) | Setup, flick, nudge, cough-up, eggs, move, Flipside, next-day, tally and bridge screens |
| [`src/bird/`](src/bird/) | Inline SVG Worry Bird and pose states |
| [`src/components/`](src/components/) | `Egg`, `SupportSheet`, `CheckIn` and `TalkButton` |
| [`src/safety.ts`](src/safety.ts) | Deterministic Two-Beat risk classifier |
| [`src/llm.ts`](src/llm.ts), [`src/prompts.ts`](src/prompts.ts), [`src/demo.ts`](src/demo.ts) | Clustering adapter, JSON prompts and scripted fallback |
| [`server/llmPlugin.ts`](server/llmPlugin.ts) | Vite dev middleware for `POST /api/llm` |
| [`scripts/shots.mjs`](scripts/shots.mjs), [`tests/`](tests/) | Headless flow screenshots and unit tests |
| [`docs/brief/`](docs/brief/) | Spec, finalist pack, build brief and verified research anchors |
| [`docs/CONTRACT.md`](docs/CONTRACT.md), [`docs/DECISIONS.md`](docs/DECISIONS.md) | Component contracts, `data-testid` list and platform decisions |
| [`docs/art/`](docs/art/), [`docs/images/`](docs/images/), [`media/`](media/) | Bird artwork, hero screenshot and demo videos |

</details>
