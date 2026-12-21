# P16 acceptance run

Opening: P02F v2, supply trains on (100 km, 10% per 100 km), depot freight by train haulage (no flat cap). 2026-12-21.

| Scenario | Status | Key result | ms |
|---|---|---|---:|
| Revised opening: full ordinary faction domestic readiness | PASS | {"formations":144,"factions":30,"personnel":1166228,"month1":{"stop":null,"deficitFormations":[]}} | 2179 |
| Actual opening: two Mordor formations toward Mount Doom | PASS | {"forecast":{"outcome":"arrived","months":5,"reason":"","construction":2,"freight":20,"mobilized":0},"actual":{"arrived":true,"months":5,"deficit":0,"reason":""},"match":true,"target":"Mt Doom 133,14","formations":2} | 16940 |
| Approved opening: Near and Far Harad to Umbar | PASS | {"target":"Umbar 104,85","withoutPassage":"stops at once: military passage needed from Native peoples of future Umbar","withTestGrant":{"nearHarad":{"forecast":{"outcome":"arrived","months":2,"reason":"","construction":0 | 13558 |
| Approved opening: 18,000-person Haradrim expedition toward Minas Tirith | PASS | {"forecast":{"outcome":"arrived","months":13,"reason":"","construction":6,"freight":358,"mobilized":0},"actual":{"arrived":true,"months":13,"deficit":0,"reason":""},"match":true,"target":"Minas Tirith location 119,26","p | 56256 |
| Approved opening: specialist Dwarven economy | PASS | {"site":"home-18","monthlySP":353036,"issuedSP":353036,"formation":"p02b-home-18-001","deficit":0} | 1716 |
| Cancel or modify forecast, save and reopen | PASS | {"bytes":20709698} | 30584 |
| Two opposing armies cross or approach | PASS | {"gate":"m3","checks":["PASS P02F v2 train-enabled first sighting stops exactly on day 8, no monthly payment, directional deterministic reports","PASS report clock uses actual interrupted march day, not month-start day", | 1 |
| One army discovers an unaware enemy | PASS | {"gate":"m3","checks":["PASS approved range bands and exact 27 matrix lookup cells including unilateral orientation","PASS all 27 cells exercised through physical contact and natural dice, not synthetic awareness edits", | 0 |
| Successful and unsuccessful evasion/interception | PASS | {"gate":"m3","checks":["PASS No battle steps evasive side back with actual lawful retreat, pauses order, records and replays","PASS referee override is authoritative in subsequent battle brief and persists on resume"]} | 0 |
| Three or more armies converge | PASS | {"gate":"m4","checks":["PASS real P02F v2 mid-month contact, physical brief, four-hex reinforcements and bystanders","PASS nearby neutral formation is listed but not committed","PASS allied hostile-to-opponent third part | 0 |
| LB, WotR and SBG tabletop handoffs | PASS | {"gate":"m4","checks":["PASS a below-minimum LB force is refused with an explicit alternative","PASS impossible points target is flagged instead of claiming that the packet fits","PASS full mixed P02F formations: ordinar | 0 |
| Battle results and renewed movement | PASS | {"gate":"m4","checks":["PASS quick result actual TTRPG roster: exact per-side casualties once, wounded/captives/regrouping, settlement and replay","PASS post-settlement campaign does not immediately repeat the same resol | 0 |
| Performance and offline user test | PARTIAL | {"nodeMs":{"open":913,"draftAndForecast":2215,"advanceMonth":1431},"forecast":"blocked","offline":"Browser run of the extracted offline release is CI workflow evs-step8-browser (browser/browser_smoke.py); not repeated he | 4560 |
