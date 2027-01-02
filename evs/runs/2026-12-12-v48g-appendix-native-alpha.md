# LB v0.48g — direct Appendix 1 audit and native manual alpha gate (2026-12-12)

## Source and scope
Owner was correct: full owner-supplied Lost Battles.pdf is 345 pages; earlier conversation preview was truncated. Directly rendered and inspected Appendix 1 relevant printed pages 227–243 and 244, also p56 and Fig36, PDF zero-based indices 273–289,290, and 260. No web substitute. Scope: eleven remaining partial native clauses, sequential manual play, not advanced AI.

## Changes
- §2.3: enforce each side's central three zones for key zone, three rear zones for camp. Derive camp location when omitted from terrain tags, reject explicit mismatch, multiple camps, mutually incompatible camp types and impassable camps. Correct Roman Cynoscephalae key 2 -> 7 (Fig36 label below camp's southern boundary); fortified camp stays 2. Old Cynoscephalae results using incorrect key are stale.
- §1.2: native nominal ratio reference with quality/type-specific infantry and cavalry, two/four-horse chariots, scythed 25M, unescorted/escorted elephants and dedicated escort foot. M>8 explicit extrapolation. Does not change historical inventories or campaign allocation/rounding.
- Representative edge tests for all eleven clauses. Existing tactical engine conventions retained; no new attack modifier, casualty rate, fantasy mechanic or historical coefficient. Manual v48e isolation fixture now declares matching camp terrain.
- Explicit interpretations: §§6.8/9.5 simultaneous compulsory lead, scythed unit first, then spent LI if still compulsory; §8.4 partial exemption can be topped up voluntarily or used on first later fully covered bonus; §9.2 adjacency judged at origin before advance; §6.5 spent LC penalty in wet weather follows p56's broader explanation of spent light troops. These are documented interpretations, not unambiguous source rulings. Legacy predeclared attack batch and fixed lanes excluded from manual-play claim.

## Verification
Current source checked in separate JS runtime batches: previous 276 checks (includes 60 Cannae checkpoints and manual console injected IO), four state isolation checks, 86 appendix follow-up checks, 125 ratio checks = 491. All eight historical fixtures initialize at expected FV and valid key/camp positions. Cannae worked example still scores 59/44. Twenty additional Cynoscephalae diagnostic games (10 seeds per cautious/aggressive, sequential, reinforcement and advance enabled) completed without errors: cautious Roman/Macedonian/unresolved 1/0/9; aggressive 4/1/5. Not historical prediction or matched rerun. No other historical batch reruns and no claim local Node terminal or CI executed. Consolidated runner provided; constituents executed separately due connector call limit.

## Native gate
57 checked, 0 partial, 3 cross-references at representative-test standard. This is not exhaustive certification and two compulsory/partial-exemption ambiguities remain as explicit tested interpretations. No need to optimize tactical AI for competition. Owner-approved Step 2: bounded diagnostic policy improvement only when useful for testing; then fantasy adaptations and campaign conversion. Do not treat native ratio module as finished EVS integration. No historical estimates, live inventory, campaign state, main or frozen baseline changed. All commits [skip ci]; no CI manually invoked.

Reproduce: `node evs/lb/verify_v48g.cjs`.
