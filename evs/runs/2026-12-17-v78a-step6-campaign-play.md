# EVS v78a — simplified campaign play (consolidation step 6)

Base: v77a verification commit `c37b8a737f11e02ffb586eb58a5917e9a54e353c`.

## Implemented

- Command workspace: choose a single army, faction, or planning coalition, explicitly include formations, select a named or inspected hex objective and staging radius, then preview a standing objective with its complete legal supply network. Active and battle-reserved formations cannot be silently reassigned.
- The same referee preview enables construction, automatic provisioning, infrastructure-first deployment, ration protection and staggered departures. Existing available builders are used; no new troops, diplomatic rights, capacity or production are granted. If a network cannot be approved, the plan holds, names its blocker and can be retried or paused. Advanced manual controls remain.
- Route reviews distinguish assigned berth/position from supply readiness; report a movement-only earliest arrival month/date and explain uncertainty. No fictitious infrastructure ETA is supplied.
- Advance campaign executes up to three bounded same-turn planner passes, then previews one real paid month if safe. The first hostile contact interrupts the entire march sequence immediately; subsequent automatic advances are blocked until contact is resolved. Committing a contact preview selects the encounter and opens Battle desk, cancelling leaves the committed state unchanged.
- A final exact, explicitly hostile attack may use the already validated normal march when the remaining month of ration is physically carried. A hostile target is not a friendly freight berth. Earlier legs use the existing relay planner; no enemy stock, construction, teleportation or skipped ration costs. This adjustment is scoped to the contact-stopping workflow; legacy planner calls retain their existing behavior.
- No accepted historical reference data, map, food rates, supply capacities, or core campaign rules changed. Existing command/save formats load with optional validated `autoNetwork` metadata; underlying journal validation is unchanged.

## Local verification

- `verify_v78a_play.cjs`: 23 actual engine assertions, including synthetic source-cohort lawful relay construction and delivery, physical movement, paid months, conservation, exact saved objective replay, transparent denied-network hold, explicit diplomatic-decision hold, ETA and immediately stopped contact. The synthetic small-world fixture is not a historical campaign acceptance.
- `verify_v78a_ui.cjs`: 10 actual-engine mocked DOM/Canvas checks, including objective preview, metadata-only commit, exact preview cancellation, generated hostile contact, automatic battle workspace selection and remaining paused while unresolved.
- Existing local v77a efficiency (19 checks), v76a isolation (11), v69a core logistics (five paid months), v71a UI and battle desk regressions passed. Browser JS syntax checked. Independent repository CI to be checked after publication.

## Limits / next step

The new workflow requires referee control, explicit authorization for diplomatic access, suitable available existing construction formations where needed, and feasible historical transport and ration capacity. It does not silently split off builders, grant transit, or mobilize reserves. A failed survey needs a changed objective, more available infrastructure, or an explicit diplomatic/referee decision. Arrival dates are movement-only estimates, not exact dates for long construction projects. Each preview is bounded; extremely large plans can require additional previews. There is no full-coalition stress reacceptance, full-month performance claim or actual interactive browser playtest in this pass. Step 7 remains next; step 8 and automation milestone 3 are untouched. Formal historical M0–M6 maturity estimates remain unchanged.

## Verified portable package

Source commit: `125d139d86b9b4a2c1dee4de65116b7f4e7d9d47`. The package uses all 26 committed browser source resources, verified against exact blob identities (including the final changed player controller), plus the manifest. ZIP: `evs/releases/EVS-v78a-offline.zip`, 27 entries, 2850405 bytes, CRC32 63dea24e, SHA-256 `d47d3d8570b90ada6fb8abb8f4e263a7517efa2e3c5372cc842548658129e260`, Git blob `8400d1665ff71ba5c702f0a3477b1d825938f198`. The packager verifies every entry CRC and byte against its input. Remote Git blob identity equals the local blob. Initial v78a independent [CI run 50120416922](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/50120416922) passed 51 scripts with zero failures; the final diplomatic-decision safeguard passed both focused local scripts and has [final CI run 50120921423](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/50120921423) pending at package publication.

## Final acceptance of step 6

Final independent [CI run 50120921423](https://github.com/magispitt/last-alliance-reconstruction/actions/runs/50120921423) completed successfully: **51 scripts pass, zero fail**, including canonical bundle/source equality and the two v78a scripts. After extracting the released ZIP, both focused scripts passed again (23 actual-engine and 10 mocked UI assertions). The remote release file blob SHA matches the locally verified archive. This verifies step 6 implementation, not step 7 full-coalition reacceptance or step 8 interactive real-browser acceptance.
