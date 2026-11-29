# Verification — musical chairs, 2026-11-29

`npm test`: 14 passing (5 original + 9 for rounds and race: deterministic round state, cut silence and darkening, substitution of guest_004's chair on a loss, watch-only default, claim, early-sit violation, missed window, joining during removal, winning all four rounds).

Real-time playback in headless Chromium (SwiftShader), two full loops at normal speed with sound enabled, input by Space:

- Loop A: Space at 24.36 s → seated, round 1 claimed. Space at 49.64 s (0.44 s past the window) → out; guest_004's chair left in round 2 and the scheduled chair stayed. One chair remained at the end.
- Loop B: Space at 21.55 s → violation (red glow) → out at the 24 s cut; guest_004's chair left in round 1.
- Playback held real time (112 s of loop in 113 s wall clock); about 26 rAF/s under software GL; AudioContext running; no console errors.
- Blackout initially read too bright under ACES tone mapping; exposure now scales with light level, re-verified by screenshots at 23 / 24.4 / 30 / 60 / 90 / 110 s.

Not verified: human listening of the cut and violation sounds, touch input on physical hardware, input latency on low-end devices against the 1.2 s window.

# Verification — 2026-10-16

## Automated checks

`npm test`: 5 passing Node tests:

1. Seeking reconstructs role state regardless of previous positions.
2. Contradictory identities coexist and then settle.
3. A hold overrides competing identities for five playback seconds.
4. A submitted comment returns within its recorded window and generates a presence response.
5. The clock wraps and authored presence fades before the boundary.

`npm run build`: passed. Approximately 497 KB JavaScript / 128 KB gzip, 6.4 KB CSS / 2.2 KB gzip, 4 KB HTML / 1.9 KB gzip. Installed dependencies reported zero vulnerabilities at installation.

## Browser checks

Verified in the available Chromium browser through actual DOM controls:

- Deterministic seek away and back at 70 seconds.
- Transcript keyboard focus + Enter applies a relationship hold; seeking beyond five seconds releases it.
- Comments toggle fades room presence to zero and restores it.
- A submitted literal `<img src=x onerror=alert(1)>` replays as text; no image element is created.
- Play advances time; Pause freezes it.
- Sound opt-in starts a running AudioContext; sound can be disabled again.
- Still mode activates.
- Playback crosses 120 seconds and wraps to the beginning.
- At 390 × 844, the document has no horizontal overflow.
- Low-power drawing buffer stays within its resolution cap.
- No browser console errors.

Visually inspected the first frame: composed 4:3 room, five place settings, furniture, window, warm doorway, fluorescent fixture, and surrounding archive UI. Renderer diagnostic at mobile resolution: 170 draw calls, 3,740 triangles, 348 × 261 drawing buffer.

## Limits

AudioContext activation was verified programmatically; no human listening assessment was performed. Mobile verification used a resized desktop browser, not physical touch hardware. No sustained GPU/power measurement or M1 frame-rate benchmark. Hidden-tab suspension and page-exit cleanup are implemented but were not verified with a physical background-tab lifecycle test.
