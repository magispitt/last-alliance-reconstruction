# Operational range audit — 2026-12-05

Classification: GAMEPLAY_ASSUMPTION / conditional maximum range, not historical march or supply guarantee. Source: artifact 15344107375 (caradhras_map_GAMEPLAY.json, SHA256 258e6f83fe4d775d78480d5065202e9a9bbfd83d9fe6b6ac4ed59302c1725d91), actually downloaded and independently parsed locally: 621 cells, 1391 exercise-only undirected routes, 1355 land, 30 mountain, 4 river, 2 fortified gateway. Current trial policy from scripts/build_me1990_opening_slice.py and scripts/me1990_march.py: 12-mile centres, 30 half-day ticks/month, land2, river4, mountain6, gateway4. Six monthly campaign phases; no winter march assumed. No new speed modifiers for cavalry, Eagles, etc.

## Time ceiling, before logistics or opposition
| Uniform edge type | Edges/month | Miles/month | Miles/6-phase season |
|---|---:|---:|---:|
| Land |15|180|1080|
| River/gateway |7|84|504|
| Mountain |5|60|360|

Maximum all-land range over 1/2/3/4/5/6 months: 180/360/540/720/900/1080 nominal route miles. This is path length, not straight-line radius. Exact mixed routes pack indivisible edges into monthly budgets (not ceil(total ticks/30) if edge packing wastes ticks). In the original abstract baggage mode: one monthly subsistence plus one extra ration per started 10 march ticks. Full 30 ticks consumes four baggage if no forage; with six baggage and zero resupply a second month consumes one subsistence and one travel ration, total 40 movement ticks, all-land upper bound 240 miles (one-way, no return allowance). Physical-supply mode replaces travel ration payments; do not apply both. Physical grain .85kg/person/day = 25.5kg/person/30 days; 600t/edge/month ~23529 person-equivalents, 1000t entry ~39215, before other users, local food, mounts/creatures, camp followers or storage. These are throughput diagnostics, not universal size or range caps. No claim of forage or naval capacity. Attack must stop at first hostile contact; neutral passage and supply permissions separate; gateway, siege, scouting and occupied hex rules still apply.

## Recalculated route timings
Dijkstra label (month, ticks used within month, edge count), start (1,0,0), advance to next month when edge will not fit; all exercise-only graph routes, conditional free transit for geographic travel comparisons. Contact frontier separately permits only own control, or explicitly grants all Good allied/Independent transit (Evil only Mordor/Independent), stops at first hostile destination; no actual grants made. No army banners placed or actual engine simulation. Only named owned origins used in contact results; neutral staging sites are NOT a faction with unrestricted independent transit. Routes below include geographic paths through potentially hostile territory; not orders.

| Origin | Destination | Edges | Miles | Ticks | Earliest phase |
|---|---|---:|---:|---:|---:|
| Imladris | Dagorlad |60|720|170|6|
| Imladris | Morannon |65|780|182|7|
| Imladris | Lorinand |29|348|108|4|
| Lorinand | Dagorlad (base via High Pass detour) |89|1068|278|10|
| East Old Forest Road approach | Dagorlad |40|480|80|3|
| Minas Anor | Dagorlad |19|228|40|2|
| Osgiliath | Morannon |14|168|30|1|
| Osgiliath | Minas Ithil |5|60|14|1|
| Barad-dur | Minas Ithil |11|132|34|2|
| Barad-dur | Dagorlad |17|204|46|2|
| Pelargir | Dagorlad |30|360|64|3|
| Lorinand | Dagorlad (optional ford) |35|420|72|3|

Optional ford variant adds C104-R053/C105-R053 only; independently computed phase3 ticks12, 35 edges; not authorized in base. The alternative changes the southern campaign substantially. Earlier source tests agree High Pass 60/170 and east approach 40/80.

## First hostile contact (initial SA3429 control, no battle victories assumed)
| Start | Own-control only | If neutral/allied passage granted |
|---|---|---|
| Minas Anor | Phase1, Mordor corridor east of Minas Ithil, 96mi | Same; Morannon phase2 192mi |
| Osgiliath | Phase1, east of Ithil, 72mi | Same; Morannon phase1 168mi |
| Minas Ithil | Phase1, adjacent Mordor tile, 12mi | Same; Morannon phase2 156mi |
| Barad-dur | Phase2, Minas Ithil, 132mi | Same; northern Gondor frontier phase2 192mi |
| Morannon | Phase2, Minas Ithil, 180mi | Northern Gondor frontier phase1 48mi; Ithil phase2 180mi |
| Pelargir | Phase2, east of Ithil, 228mi | Same; Morannon phase2 324mi |
| Imladris | No contact (no passage) | Morannon phase7 780mi |
| Lorinand | No contact (no passage) | Morannon phase10 1128mi base; optional ford changes geography |

Contact means the hostile edge is attempted, not occupation or combat won. No hidden opposing banners added. Own-control only uses exercise political map, not actual 3429 boundaries; Minas Ithil starts Good. The map is a 3429 exercise; not back-projected as the 1695 political board. All these distances are nominal path lengths. Cannot assert faction-specific exact attack radii outside board (Lindon, Arnor beyond Imladris, Eregion, Greenwood proper, Harad, Rhun, Khand, Umbar, eastern Dwarves, northern mountains). They have time ceiling but unknown source-to-target distances, corridor rights, convoy/supply and naval links. Do not use geometric contacts of the 22347-cell reference map as legal routes. Need routes and depots before authorizing actual orders.

No CI or main merge; exact artifact checksum verified. The 621 board has 325 Independent cells, 187 Mordor, 107 Gondor, 1 each Imladris/Lorinand. This is explicitly partial world coverage. Existing physical-supply research retains 600t edge and 1000t entry assumptions, not validated actual logistical capacities.
