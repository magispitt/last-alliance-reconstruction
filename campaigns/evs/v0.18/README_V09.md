# Point-and-click playtest v0.9

Read `START HERE.txt` first. This update changes the launcher interface only, adds a prepared practice state from the existing verified Northmen expedition, multi-month preview, more informative reports, and one-resolution undo. Existing strategic engine is v0.7 and all trial geography remains provisional. Local HTTP integration and JS syntax passed; direct browser testing was blocked by environment policy. No repository change.

# EVS Campaign Alpha v0.7 — 8 December 2026

Personal, local tabletop campaign prototype. Python 3.10+ standard library. The v0.6 historical map assumptions and opening scenario are unchanged; no new geography or force sizes inferred. See README_V06.md for map provenance, installation and original expedition test. Do not publicly redistribute setting-specific material without checking rights.

## Launch

    python campaign_console.py --state trial_connected_state.json

Open http://127.0.0.1:8765. Use `py` on Windows if necessary. The server binds loopback. Save before closing. The strict alternative remains `full_opening/opening_state.json`. Load opening supply policies once before the first turn. All tactical battle results are entered externally; this software does not simulate them. The new withdrawal preview button shows up to 20 reachable candidate supply/home sites, without changing state. Candidate stocks and markets are not guarantees or reservations. The UI JavaScript passed a syntax check and the new read-only HTTP endpoint passed a test on the Northmen expedition save. Full browser interaction remains unverified.

## New orders (JSON queue)

Each example is a template: replace fictional IDs with actual campaign IDs and enter a genuine referee decision. An order queue is a JSON array of objects of the form `{"action":"...","args":{...}}`. Use the session engine or local workbench.

* `withdraw_to_supply`: `{"k":"ARMY","reason":"Referee directs withdrawal"}`. Optional `destination` is a friendly reachable depot or home. Automatic choice ranks sites with potential monthly provisions first, then shortest movement cost. No teleporting; safe standing order is checked again each turn. If issued following external battle resolution, movement starts next month. No eligible route means a referee decision is needed, not forced surrender.
* `record_battle`: `{"battle_id":"PENDING_ID","reason":"External tabletop result","outcomes":{...},"retreats":{"ARMY":"FRIENDLY_HEX"}}`. The ordinary outcome format remains killed/captured/fled for each participating profile. Alternatively provide `groups` and `seed` instead of `outcomes` for actual LB counter states. Retreats optional. The original `resolve` remains supported. `resolve_lb` via the session now applies the recovery schedule. The trial two-month return for recoverable shattered wounded is not a newly owner-approved rule; other regrouping remains one month. Recovery is recorded in the conserved regroup bucket. Provision consumption of recovering troops is not yet modeled.
* `treaty`: `{"a":"FACTION_A","b":"FACTION_B","reason":"Referee records negotiated agreement","peace":true,"transit":true,"supply":true}`. Optional fields change mutual permissions, not political ownership. `peace:false` records hostility and revokes both permissions. No automatic acceptance by neutral factions.
* `fort_blockade`: `{"fort_id":"FORT","besiegers":["ARMY"],"reason":"Referee confirms established investment"}`. Default all registered incident edges; specify `edges` for partial investment. Requires a hostile active army at or adjacent to the fortress. It is a referee decision, not automatically inferred from presence or army size. Cuts outside supply traffic over selected edges while a designated hostile besieger remains present. Local stock is consumed normally. Lift with `active:false` and a reason; include `besiegers:[]`. No additional siege attrition table.
* `fortress_outcome`: `{"fort_id":"FORT","army":"ARMY","reason":"Referee confirms evacuation","result":"evacuation"}`. Also surrender or assault; assault requires `battle_id` for a recorded external battle involving the occupying army on that hex. Requires actual presence and no remaining active hostile defenders including regrouping survivors. Transfers military control and existing hostile depot contents, retains legal territorial ownership, disables captured market, records outcome; no free casualties, new income or food. Any surviving garrison must first be resolved separately. No automatic battle victory or capitulation.
* `relay_policy`: `{"link":"LINK","faction":"FACTION","source":"DEPOT_A","destination":"DEPOT_B","quantity":100000,"target":200000,"reserve":30000,"priority":0,"max_days":120}`. Quantity is maximum monthly dispatch, target is desired destination stock plus incoming. One scheduled pass per month, only physical on-hand stock moves. Priority lower numbers first, source reserve protects existing assigned needs, throughput and destination storage are shared. Freight uses existing additive edge rates; route and transit time checked. `cancel_relay` takes `link`. This is not an automatic optimal multi-hop network designer.

## Validation

Run:

    python campaign.py selftest
    python campaign_tools.py selftest
    python scenario_loader.py selftest
    python campaign_session.py selftest
    python map_referee.py --selftest
    python depot_found_test.py
    python occupation_test.py
    python campaign_v07_test.py
    python expedition_smoke.py

All nine commands passed locally. v0.7 adds a synthetic external battle with delayed recovery and real movement on withdrawal, siege starvation/evacuation/occupation, five-turn two-link recurring relay exercise and treaty revocation. The existing 3,480-model Northmen march on the provisional historical board still passes. The synthetic siege test explicitly sets attacker movement efficiency for an isolated capture test; it is not a continuous balanced battle scenario. New tests are reproducible; no combat simulation. No actual full-coalition expedition or complete historic campaign playtest. Still missing verified terrain/access, broad food-source calibration, automatic relay optimization, integrated reconnaissance and faction fog of war, detailed exceptional asset accounting, surrender/prisoner exchange and recovery supply accounting. No change to formal project maturity estimates.
