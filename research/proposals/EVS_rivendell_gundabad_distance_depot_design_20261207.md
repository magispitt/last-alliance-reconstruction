# EVS routes to Rivendell/Gundabad and depot eligibility — 2026-12-07
Append-only research and core rules proposal, not authorized moves or adopted transport coefficients. Owner requested route calculations and reasons for depots, including Mordor building near Isengard before army arrival. Sources: original economic_geometry.zip Actions artifact 15671408213 retrieved without CI; EVS opening orders 40cccd0897fa3568b8fe131af868ee8029e03599; prior northern route audit research/runs/2026-12-06-EVS-Anduin-Rhun-Gundabad-supply.md; annual tax/distance note f6768a8296acee62797a06caf501075f6e8ac5de. Rebuilt independent native 9656.064m lattice, nominal doubled 12-mile spacing; land union nonwater maximal cells excluding four withheld IDs, exclude lakes, repair invalid feature polygons. 26115 nodes, 76941 edges vs prior 26117 nodes/same edge count; independent reconstruction not byte-identical. Terrain open2/forest-hills3/wet4/rugged6, max endpoints, named river crossing+2. Dijkstra minimum MP, pack whole edges at 40MP/30d turn, 6in baseline, no carry-over, excludes activation/assembly/winter/combat/supply/access. Coordinates Rivendell28:127 (5.4mi snap), Gundabad eastern approach24:150 (not fortress), Isengard34:98 (6.5mi snap); geographic locations not evidence of existing infrastructure. Rivendell founded 1697 https://tolkiengateway.net/wiki/Rivendell . Barad-dur named capital added separate from MO01/MO02 staging. 44 origins (43 previous distinct land staging plus named capital), 3 endpoints and 7 forced itineraries; 139 paths compared in this run. Origins unavailable for Central Anduin frontier, delayed off-map fleet; aerial rules unresolved; no claim all factions would actually march there.
## March distances: miles/turns
| Origin | Rivendell | Gundabad approach |
|---|---|---|
| Mithlond | 672/4 | 948/5 |
| Harlond | 792/4 | 1056/5 |
| Ost-in-Edhil | 276/2 | 564/3 |
| Eregion NE06 | 192/1 | 480/3 |
| Lorinand LO01 | 240/2 | 468/3 |
| Lorinand LO02 | 252/2 | 480/3 |
| Khazad-dum | 204/2 | 480/3 |
| Mainland Numenor Lond Daer | 648/3 | 936/4 |
| Native Eriador AR04 | 396/2 | 684/3 |
| Native Eriador AR07 | 612/3 | 900/4 |
| Native Eriador AR05 | 456/3 | 744/4 |
| Northmen NE03 | 204/1 | 144/1 |
| Northmen NE04 | 936/5 | 708/3 |
| Greenwood GW02 | 468/3 | 324/2 |
| Greenwood GW01 | 348/2 | 300/2 |
| Greenwood GW03 | 408/3 | 456/3 |
| Iron Hills both sides | 888/4 | 660/3 |
| Northern mountains both sides | 504/3 | 216/1 |
| Blue Mountains Dwarves | 852/4 | 900/4 |
| Calenardhon allies | 396/3 | 648/4 |
| Mordor MO01 | 900/6 | 996/6 |
| Mordor MO02 | 636/4 | 732/4 |
| Barad-dur | 780/5 | 876/5 |
| Harad HA02 | 1260/6 | 1428/7 |
| Harad HA03 | 1416/8 | 1596/8 |
| Harad HA01 | 1236/6 | 1404/7 |
| Khand KH01 | 1488/7 | 1560/8 |
| Rhun RH04 | 1308/6 | 1080/5 |
| Rhun RH01 | 1200/7 | 1260/6 |
| Dunland | 432/2 | 720/4 |
| Eryn Vorn | 708/4 | 996/5 |
| White Mountains GO07 | 360/2 | 660/3 |
| White Mountains GO08 | 648/3 | 876/5 |
| Dorwinion NE10 staging | 828/5 | 924/4 |
| Lower Anduin Men | 852/4 | 996/5 |
| Anorien/Ithilien Men | 648/4 | 816/4 |
| Western coastal Men | 720/4 | 1020/5 |
| Harondor Men | 1020/5 | 1164/6 |
| Native Men future Umbar | 1476/7 | 1644/8 |
| Bruinen inhabitants | 12/1 | 300/2 |
| Fangorn Ents (ground distance only) | 360/3 | 612/4 |
| Entwives (ground distance only) | 492/3 | 588/3 |
| Druedain | 696/4 | 876/5 |
| Forodwaith | 600/3 | 588/3 |
## Water supply scenarios
Directed graph adds independently mapped connected Gwathlo segments (225.2mi combined); lower Anduin (391.1mi); upper Anduin from north endpoint to above Sarn Gebir (743.5mi candidate); Celduin from Dorwinion to near Long Lake projections (389.9mi). Connect candidate landings to nearest land hex with explicit approach distance; no direct water link over Rauros/Sarn Gebir; portage land, actual banks, navigability, ship availability and permissions unverified. Named locations projected onto river (not automatically existing ports). Gwathlo lore https://tolkiengateway.net/wiki/Gwathlo ; Rauros barrier https://www.encyclopedia-of-arda.com/a/anduin.html ; Celduin Third Age trade and portage https://tolkiengateway.net/wiki/Dorwinion . No sea arc used: attempted sea lattice exterior component yielded unacceptably large port snaps (45–219mi), cannot verify coastal path, maritime options may improve results. All land freight priced road comparator, optimistic road availability. Dijkstra minimize total negative log retention or sum of historical per-hex freight coefficients respectively. Same selected routes for reported cases. Compare compound vs additive through-freight: C=sum(k_i*distance_hex_i) with per hex c road .09501567, upstream .0127460, downstream .0063730; delivered S/(1+C), while compound S*product(1+c_i)^(-d_i). Additive derived from per-delivered-cargo-distance rates, not empirical exact Middle-earth cost. Independent staged deliveries may pay additional real freight on upstream provision for next leg; continuous through-order prices entire route once (no mathematical benefit for adding waypoints). No double charge.
| Origin/destination | Army mi/turns | Supply land/up/down mi | Compound % | Additive % |
|---|---|---|---:|---:|
| Mithlond/Rivendell | 672/4 |660/0/0|0.679|16.06|
| Lond Daer/Rivendell |648/3|452.7/225.2/0|2.568|20.73|
| Ost-in-Edhil/Rivendell |276/2|276/0/0|12.397|31.39|
| Barad-dur/Rivendell |780/5|460.5/700.4/0|1.4665|18.55|
| Barad-dur/Isengard |696/4|583.6/193.5/0|0.9863|17.16|
| Barad-dur/Rivendell via Fords of Isen and Ost-in-Edhil |1128/6|1015.6/193.5/0|0.0376|10.81|
| Barad-dur/Gundabad |876/5|386.9/937/0|1.9926|19.77|
| Harad HA01/Rivendell |1236/6|638.1/898.1/0|0.3106|14.27|
| Khand KH01/Rivendell |1488/7|1084.5/700.4/0|0.0131|9.68|
| Rhun RH04/Gundabad |1080/5|1080/0/0|0.0283|10.47|
| Rhun RH01/Gundabad |1260/6|871.7/540.9/0|0.0774|11.80|
| Dorwinion staging/Gundabad |924/4|511.7/540.9/0|1.1783|17.78|
| Greenwood GW01/Gundabad |300/2|267.8/151/0|11.2498|30.48|
| Iron Hills/Gundabad |660/3|648/0/0|0.7435|16.31|
| Northern mountains/Gundabad |216/1|216/0/0|19.5179|36.90|
For 300000 SP net infantry food, Barad-dur to Isengard requires 30,415,563 SP compound vs 1,748,036 additive; direct Rivendell 20,456,566 vs 1,616,983; via Isen/Eregion 798,413,528 vs 2,774,205; RH04 Gundabad 1,059,134,989 vs 2,865,423. Compare Mordor annual 200.19m, Rhun 283.82m provisional. Compound unsuitable at distances, recommend additive first test, no adoption. Freight-time sensitivity at cart12/upstream15/downstream20 km/day: Barad-dur Isengard 99d (~3.3 elapsed turns), Rivendell direct136.9d, forced157d, no handling. Army routes and freight routes distinct. Northern supply alternative RH01 vs RH04 even though longer journey; local sources/treaties matter. Wages transport decision unresolved; examples only food. If physical food vs wealth remains abstract do not duplicate expense.
## Depot construction and issue rules proposed
No need army nearby on secure home or consenting allied land. Require actual site control, explicit basing/construction rights, uninterrupted authorized route for staff/materials, SP available at site (capital stock can be dispatched but not teleport), actual builders or abstract finite project capacity, and one elapsed turn for permanent100k SP module at15k SP, empty at completion. Temporary dump up to one turn2k/100k trial. Enemy/contested land cannot build until secured/consolidated; army presence alone does not qualify; proposed one-turn consolidation, can be opposed. Remote workers not combat models fabricated, use existing local labor or noncombat staff abstraction. No special per-hex cap; storage/handling, finite workforce and site area. Capital is a depot; armies only draw from operational depot via authorized local route within candidate 4 land hexes (48mi; measure along path, not straight radius; river final mile requires landing), or carry baggage; no remote capital-to-moving-army shipments outside radius. 4-hex candidate relates to historical one-week baggage and previous 3–4 open hex proposal; not calibrated universal. Test 2/4/6, possible travel-time range <=7d instead, and half-turn carried reserve (15d) vs 7/30d alternatives. Consumption as march proceeds; baggage can bridge gaps, no movement indefinitely on annual treasury; emergencies can continue with shortage. Depot-depot transfers unlimited range in principle, route/time and shared capacity; finite stock and receiving capacity, actual in-transit ledger. Strategic transfer can be priced through-route, then actual issue locally paid/charged once, no automatic loss on repeated waypoints; no direct supply to a moving army outside local radius. No requirement to build new depot if suitable captured/authorized one exists. Building does not require army within fixed radius; site ownership/control/treaty, delivery and time are sufficient. Mordor cannot erect remote Isengard site without preexisting rights/control and delivery of construction SP; ally may prepare depot lawfully before army arrives (actual opportunity). Isengard geographic site not later Orthanc assumed present. Land control, no instantaneous resupply, no extra transport currency, storage and time matter. Throughput cap not calibrated; old 600t/edge not adopted. 4 strategic currencies retained. No engine changes, no CI, no main merge, formal M0–M6 unchanged.