# DRAFT: Gondor–Morannon route tutorial (GAMEPLAY_ASSUMPTION)

Uses real sector IDs from `deliverables/03_provinces_SOURCE_SEED.csv`: GO02 Minas Anor, GO01 Osgiliath, GO03 Minas Ithil, NE13 Dagorlad, MO02 Morannon. **NE13 is Independent in the archived first-order seed; this tutorial deliberately overrides it to Evil as a GAMEPLAY_ASSUMPTION**. No historical control revision is proposed.

All four edges are PROVISIONAL. The archived seed establishes sector labels and modeled first-order owners, **not** verified adjacency, crossings, route distances, or Second Age movement times. See `03_routes_PROVISIONAL_GONDOR_MORANNON.csv`; its source column supports identities only.

Run: `python3 scripts/alpha_scenario.py deliverables/alpha_gondor_morannon_provisional.json`.

Expected deterministic replay: T1 Good GO01→GO03; T2 Good attacks NE13, 3+4 versus 2+3, Evil retreats to MO02 with strength 1; T3 Good attacks MO02, 3+6 versus 1+1, Evil eliminated; T4 Good holds enemy depot a second turn and wins. Army strength, dice, movement, income, and victory are all gameplay assumptions, not historical Second Age estimates.

This is a runnable test of the existing alpha engine using real sector IDs, **not** the complete 3429–3441 campaign. M3 must separately establish source-backed geography and restore Independent as a political actor in a later engine.
