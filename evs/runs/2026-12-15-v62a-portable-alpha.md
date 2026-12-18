# EVS v62a — Step 15 portable alpha distribution and acceptance status (2026-12-15)

**The offline player package is published and integrated regression is complete. Step 15 is not fully signed off: actual-browser acceptance and independent native Node parity remain unexecuted.** No new gameplay scope, rules, source inventory, geography, historical assumptions or live campaign orders were changed.

## Player delivery
[EVS-v62a-offline.zip](../releases/EVS-v62a-offline.zip) — 1,385,257 bytes, CRC32 ef296a2a, 20 files including a manifest. Source commit 2682c77db850b9961ffc2562f33d6ccfbb615321; package publication f2e114d9ef6cbb766b71766a51e1fa7907c076a7; binary blob 3294afa784f4ad5fecfddaa803787aa60e4d128d.
Extract completely and open index.html in a modern desktop browser. No Node, server, Git, external assets or runtime network needed. Quick start and detailed player guide are included, along with verify.html engine diagnostics. The package contains no raw third-party rulebooks or full research archive. Optional IndexedDB storage depends on browser support; portable JSON remains authoritative backup.

Added section navigation, narrow-screen containment adjustments, consistent version label, and fixed the native command-line map harness resource list (previous CLI path omitted battle and management UI). Added a reproducible ZIP32 packager; full local dependencies checked, local/central entry bytes and CRCs verified, published archive retrieved through the connector and all 20 entry CRCs and archive size/CRC rechecked. Package readback bytes, not merely source branch files, were tested.

## Executed evidence
- All 21 canonical CJS modules (19 runtime plus 2 verification) and eight reference inputs reconstructed into six generated bundles, exactly matching the committed generated text.
- The 110 map/order/diplomacy, 31 battle and 42 management assertions passed against extracted package resources, run separately to stay within tool limits. Total 183. The three-system tactical fixture uses synthetic local geography and genuine source stocks; native AI resolution ended after 70 commands and all three outcomes replayed exactly. Actual opening indices, faction restrictions, month preview/cancellation, file-shaped export/import, source-priced rosters, casualty accounting, recovery and custody, and checkpoint failure handling were exercised.
- Actual browser-shaped DOM/canvas/IndexedDB stubs are not a real browser or a performance measurement. Full v55b actual-opening and relief integration rerun exceeded the connector execution limit. Earlier v55b/v59a engine evidence remains valid for unchanged rules/data but is not a fresh run.

## Acceptance blocker and next action
The local browser/Node execution environment has Chromium/Playwright available, but cannot resolve GitHub or download the current repository bytes. The GitHub connector can retrieve the package but has no shared filesystem with the browser environment. Consequently real Chromium rendering, actual download/import, file-origin IndexedDB persistence, responsiveness and native Node parity have not been executed. Do not describe them as passed or claim a certified Step 15 gate.

The expanded developer browser_smoke.py accepts --zip, independently checks the ZIP manifest with Python's standard library, launches a genuine offline Chromium context, exercises opening/map controls/downloads/import, real storage availability, and synthetic local SBG/WotR/LB battle workflows. It is supplied but not executed against the release. Reproduce from a source checkout:
```sh
node evs/browser/build_browser.cjs --check
node evs/browser/verify_browser.cjs --full
node evs/browser/verify_map.cjs
node evs/browser/verify_battles.cjs
node evs/browser/verify_management.cjs
python evs/browser/browser_smoke.py --zip evs/releases/EVS-v62a-offline.zip
```
Playwright/Chromium required only for developer acceptance. Use --executable-path for a system Chromium and --screenshots for visual review. If the owner attaches the published ZIP to a chat with a browser-capable local runtime, it can be inspected and tested there without access to GitHub from that runtime. Verify real storage or document a portable-file fallback. Any confirmed release defect should be fixed and repackaged before signing off. No full historical war playthrough or exhaustive complex-package/rules compliance claim.

[Verification record](../reference/v62a_release_verification.json) · [Player guide](../browser/README.md). All commits on research/evs-v43-composition with [skip ci]; no GitHub Actions initiated.
