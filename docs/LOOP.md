# Loop log (one line per round / heartbeat)

BLOCKED: OPENAI_API_KEY in .env.local is rejected by OpenAI ("expired_secret_key"), and ELEVENLABS_API_KEY is rejected by ElevenLabs ("invalid_api_key") — checked 2026-12-08 21:05 SGT. The app keeps running in scripted demo mode. Videos: voiceover falls back to the ElevenLabs connector or captions-only. Replace the keys in .env.local and nothing else needs changing.

- 2026-12-08 20:12 · R0 · platform decided (PWA, D1); scaffold + contracts committed; heartbeat every 20 min set.
- 2026-12-08 20:25 · R1 started · 6 delegates in worktrees: flow (Terra), safety+LLM (Astra), mascot+design system (Opus), shots (Neon), README draft (Neon), video plan (Neon).
- 2026-12-08 20:55 · R1 merge · flow, safety+LLM (121 tests), shots, README, video plan merged; `npm run shots` 18/18 PASS, 0 console errors; mascot/design slice still running; Sol check launched.
- 2026-12-08 21:05 · repo is PUBLIC · LLM proxy switched to OpenAI (gpt-5-mini default, OPENAI_MODEL override, server-side only); `npm run secrets` scans dist/shots/media/tracked/history; pre-commit hook blocks key-shaped content. Both new keys rejected → BLOCKED line above.
