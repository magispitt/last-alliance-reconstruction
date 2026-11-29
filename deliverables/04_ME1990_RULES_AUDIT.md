# Mighty Empires 1990 rules intake and adaptation audit (draft)

Source: owner-supplied 64-page 1990 Games Workshop rules by Rick Priestley and Nigel Stillman. Directly inspected scanned pages including contents, campaign/winter turn sequences, supply, movement, sieges, navy, winter economy and tabletop recovery. See source manifest (exact SHA-256; PDF not yet in Git). This is an adaptation index and proposed design decisions, not a replacement copy of the published rulebook.

## Architectural implications
- Original already supports strategic-to-tabletop combat or abstract resolution (pp.3,25–28,51–56). Add WotR and SBG adapters rather than invent a new game.
- Six monthly campaigning turns then six months of winter administration (pp.16,35,61). Each month players take turns in rolled initiative order and perform seven steps; winter has twelve ordered steps. Retain calendar, not the previous provisional four-turn year. 3429–3441 inclusive gives up to 78 campaigning months and 13 winter phases; finale need not wait until winter. Calendar helper is only a phase cursor for one player-turn template, NOT full per-player initiative or sequencing; callers must iterate the seven steps for each player before advancing actual month. Winter steps are administration, not months.
- Original uses numbered banners with explicit strength, local supply and carried baggage, and regrouping (pp.15,17,32). Our old one-army-per-coalition, connected-depot-only supply and arbitrary two-marker siege are prototypes, not ME1990 conformance. Preserve tests as regression fixtures; replace/adapt intentionally. Banners' original points are Warhammer points, not soldier headcount or campaign SP.
- Map uses hex tiles and edge-dependent terrain (pp.4–12,23–25). Regions in source data are not automatically hexes. Use a fixed Middle-earth map and distinguish location/edge, known routes vs unknown intelligence. No random settlement generation in established Gondor/Mordor.
- Original siege supports garrisons, assault/battering/starvation and continued investment through winter (pp.29–30,39,47); not a two-marker automatic capture. Distinguish city/fortress and supply, allow relief and surrender.
- Winter economy/recruitment/diplomacy/construction/stockpiles are part of original system (pp.35,39–50). Use archived economic quantities only with documented units and game conversion; no direct tGVE to physical grain.
- Generic Warhammer equinox magic, Dragonrage, racial traits and random names are not Tolkien evidence. Disable/replace those systems. Do not invent Tolkien magical capabilities or impose automatic historical deaths. Preserve chronicle and multi-player support (pp.61–62).
- All dispositions in CSV are proposals, not an assertion of final adaptation or historical truth. Exact WotR/SBG editions, combat conversion, map scale, army size thresholds, recovery rates and economy calibration remain open. Marginal handwritten annotation p.39 is not adopted as printed rule text.

## Next acceptance gates
1. Upload original privately using exact filename/hash (manual upload if connector cannot transfer). No need to delay independent development.
2. Open GO/MO source rows and Tolkien map/chronology; construct a small fixed hex opening theatre with edge crossings and explicit provisional geography. Keep sector/hex crosswalk.
3. Implement persistent multi-banner state, actual per-player initiative and seven-phase sequencing; implement subsistence/baggage and scouting before movement, then integration of battles and siege methods. Test conservation and atomic resolution.
4. Build complete S.A.3429 setup and one monthly turn, then winter phase and WotR/SBG outcome adapter. No fixed historical deployment or new historical numerical adjustment.
