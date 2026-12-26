# LB v0.49a — tactical AI first playable release (2026-12-12)

## Scope
Owner explicitly requested attempting to finish Step 2, beyond the prior minimum diagnostic policy. Implement a usable native tactical opponent, independent of historical inventories or scenario-specific winners. The native v48g rules remain authoritative; fantasy adaptations, campaign AI, and casualty calibration are separate steps.

## Implementation
- tactical_ai.cjs: deterministic search over bounded group/movement paths (whole and split stacks, normal/discount, double/treble, sideways deployment, special deployment, facing, moves, attack and withdrawal). Scores proximity, threatened zones, key zones, camps, flanking, exposure, activation expenditure and expected combat. Validates candidates against the authoritative engine. No access to future dice. Uses 2d6 distribution for expected attack effectiveness, native sequential legal prompts for attacker/bonus/helper selection, contextual all-out choices, defending lead and rally decisions, legal advances, commander repositioning, initiative reversal and adjacent general exemption selection.
- Profiles balanced, aggressive, cautious, ordered withdrawal; opt-in allowRetreat for a badly depleted force. No automatic campaign-level strategic retreat by default. Heuristic coefficients are policy choices, not historical or game-rule coefficients.
- tactical_session.cjs: human/AI control independently per side, actual attack/defense/rally/lead/advance prompts routed to their owner. Human-vs-human and AI-vs-AI supported. Journal records all actual dice and decisions. manual_session supplies a cloned live-state snapshot as an optional second argument to providers; existing transcript schema unchanged.
- tactical_cli.cjs: existing JSON commands, auto, hint, save and resume. Automated turn stops for human control and prompts human defensive decisions during AI attacks. Native manual_cli retained. historical_pilot adds optional agent hook for comparison without changing default diagnostic policy.

## Verification
512 representative checks passed in JS runtime batches: 491 prior native checks (including 60 Cannae source replay checks, 59/44) plus 21 AI/interactive checks. Tested legality, determinism, no state mutation during planning, reserve deployment, mixed manoeuvre, ordered withdrawal, brilliant/dust initiative and correct exemption, end-to-end automated session, replay/seed reproducibility, human defensive prompt ownership, stopping at human turn, isolated provider snapshot, console auto/save/quit with injected IO. All eight historical fixtures tested.

64 paired-side games against old aggressive sequential diagnostic with reinforcement and advance enabled (8 scenarios, 4 seeds, both sides): 36 new AI field wins, 17 losses, 11 unresolved, 0 execution errors. 36/53 resolved wins (67.9%); 36/64 overall (56.25%). Matchups use each policy's defensive decisions; baseline hook allows new AI initiative reversal where legal. Shared starting seeds do not imply identical dice after divergent decisions. Field possession, not VP or historically correct winner, is the metric. No claim statistical generalization or human-level strength.
24 additional self-play games (8 fixtures x balanced/balanced, cautious/aggressive, aggressive/cautious), 3 unresolved, 0 errors. Eight legacy-only smoke games without opponent hook, 0 errors. 96 recorded diagnostic runs total, excluding earlier exploratory smoke games.

## Play
From repository root:
`node evs/lb/tactical_cli.cjs --fixture "Cannae" --ai 1 --style balanced`
Side 0 human, side 1 AI. Use --ai 0 for the reverse or both/none. --cannae starts at turn 1 instead of the turn-2 fixture. Enter auto (or blank) for AI turns; manual human commands are JSON as in manual_cli. Save with {"kind":"save","path":"game.json"}; resume with --resume game.json and chosen controller settings. Saved play replays exactly. Optional --seed repeats full games started with same commands; resuming does not restore prior random-generator position or controller settings, so future dice may differ. No GUI.
`node evs/lb/verify_v49a.cjs`
`node evs/lb/tactical_ai_benchmark.cjs all`
Consolidated entrypoints provided; underlying checks/runs executed in separate connector JS batches, not one Node process or actual terminal. No CI manually invoked.

## Gate and limitations
Step 2 met for a complete native playable heuristic opponent and repeatable diagnostics, not solved/optimal play. Path/group search bounded, no adversarial multi-turn search, no exhaustive legal-action enumeration, no human strength validation, no empirical historical calibration. Still unresolved games, especially difficult mixed arms; do not convert field draws into forced winners. Experimental creature mechanics need their own AI evaluation and regression after Step 3. No roster, campaign, native core/board/game, or frozen baseline changes. Proceed to Step 3: Middle-earth tactical adaptations. All writes on research branch with [skip ci].
