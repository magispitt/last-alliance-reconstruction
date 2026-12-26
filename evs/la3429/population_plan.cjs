"use strict";
// All scenarios are proposals, not a new opening. Integer micro-person ledger.
const {SCALE}=require("./build_people.cjs");
const YORKSHIRE_KM2=14850;
const U=n=>Math.round(n*SCALE);
const keys=["low","middle","high"];
const evidence={
 recovery:{mark:"source",source:"Broadberry et al., English medieval population, pp. 11–12 (working paper, read directly), https://warwick.ac.uk/fac/soc/economics/seminars/seminars/conferences/venice3/programme/english_medieval_population.pdf",reason:"England 1086 1.71m, 1315 4.69m, 1348 4.81m, 1377 2.50m, 1450 1.90m, 1541 2.83m. Recovery can take centuries; the 1728 years since SA1701 allow recovery, but do not justify compounding an historical rate across the whole period."},
 settlers:{mark:"source",source:"A Population History of the United States, p.44 (read directly), https://ndl.ethernet.edu.et/bitstream/123456789/55664/1/55.pdf#page=60",reason:"New England roughly 30,000 gross immigrants, 20,000 departures, and a late-17th-century population of ~86,000. Southern colonial outcomes differed; small settler numbers can coexist with rapid natural increase."},
 realms:{mark:"source",source:"Tolkien, Akallabêth (nine ships, excerpt via https://www.tednasmith.com/tolkien/the-ships-of-the-faithful/); Gondor and Arnor: https://tolkiengateway.net/wiki/Gondor and https://tolkiengateway.net/wiki/D%C3%BAnedain_of_Arnor; Umbar: https://tolkiengateway.net/wiki/Umbar (read through secondary sites)",reason:"Exiles founded realms in SA3320 amid existing settlements and native populations; Umbar was an older Númenórean colony. No passenger count or census. Do not scale the total population from ship numbers or count a second settler population."},
 iceland:{mark:"source",source:"Iceland's demographic transition, Polar Record (read directly), https://www.cambridge.org/core/journals/polar-record/article/icelands-demographic-transition-from-turf-houses-to-too-many-tourists/A462425B0071EB7BB8686ACB181EB6A5; UNData https://data.un.org/legacy/en/iso/is.html",reason:"Debated early medieval 50–60 thousand population; land area approximately 103,000 km²."},
 durness:{mark:"source",source:"The Oxford Handbook of Modern Scottish History, 'The demographic factor', p.49 (read PDF preview directly), https://api.pageplace.de/preview/DT0400.9780191624322_A24389997/preview-9780191624322_A24389997.pdf",reason:"Durness 1801: 1,208 people over 570 km²."},
 highlands:{mark:"source",source:"Barry A. Vann, Glasgow PhD thesis, p.89 (indexed source, https://theses.gla.ac.uk/699/1/2006vannphd.pdf#page=89; not directly read in full)",reason:"1755 Highland density range 0–19 persons per square mile, from indexed excerpt; upper endpoint is a provisional comparison, not a Tolkien figure."},
 grid:{mark:"derived",source:"docs/ME1990_GRID_AND_MOVEMENT_DIRECTION.md; nominal 12-mile hex grid",reason:"Approximately 323 km² per hex; this approximates land area, not arable area."},
 forests:{mark:"source",source:"Tolkien, Unfinished Tales, History of Galadriel and Celeborn, appendix D (read through https://tolkiengateway.net/wiki/Enedwaith and https://tolkiengateway.net/wiki/Minhiriath)",reason:"Númenórean felling and war destroyed forests, people fled toward Eryn Vorn and Dunland. Later Third Age plague cannot be applied backward."},
 dru:{mark:"source",source:"Tolkien, Unfinished Tales, The Drúedain (indexed via https://tolkiengateway.net/wiki/Dr%C3%BAwaith_Iaur)",reason:"No Númenórean settlement claimed for Drúwaith Iaur. Territorial Dunlending-origin proxy is not an ethnic Drúedain census."},
 cal:{mark:"source",source:"Tolkien, Unfinished Tales, Aldarion and Erendis and History of Galadriel and Celeborn (via https://tolkiengateway.net/wiki/Calenardhon)",reason:"Second Age travel and war; later plague is not evidence of SA3429 depopulation."},
 har:{mark:"source",source:"BRIEF §1 and Tolkien geography (via https://tolkiengateway.net/wiki/South_Gondor)",reason:"Separate neutral Harondor is settled by owner; later desertification and wars are not evidence of the same conditions in SA3429."},
 green:{mark:"source",source:"Tolkien, Unfinished Tales, History of Galadriel and Celeborn (read through https://tolkiengateway.net/wiki/Elves_of_Thranduil)",reason:"Oropher withdrew north in stages; the exact numbers, dates and southern boundary are not measured."},
 refugees:{mark:"source",source:"Tolkien, Unfinished Tales, History of Galadriel and Celeborn; The Lord of the Rings, Appendix B, SA1697 (read through https://tolkiengateway.net/wiki/Sack_of_Eregion and https://tolkiengateway.net/wiki/Second_Age_1697); https://tolkiengateway.net/wiki/Eriador",reason:"Elrond escaped with the remnant of the Noldor of Eregion and established Imladris; others fled through Khazad-dûm toward Lórinand. Men and Elves joined him. No refugee headcounts or proportions."},
 refugeeScenario:{mark:"guess",source:"refugees, recovery",reason:"Use only Eregion-origin cohorts inside Imladris and ruined Eregion as identifiable pool; illustrative survival 2.50/4.81, midpoint to 1, 1; Imladris share 1/4, 1/2, 3/4. English shock amplitude is not an Elven mortality measurement. Other survivors go to Lórinand, unlocated residual explicit; revise with quantitative or geographical evidence."},
 core:{mark:"derived",source:"recovery, settlers, realms",reason:"Analogical recovery scenarios: low 2.83/4.81, middle 1 (no unsupported net change), high 2.83/1.90. Not a measured Tolkien population or an extrapolated growth rate."},
 thin:{mark:"derived",source:"iceland, durness, highlands, grid",reason:"Cap carry-forward residents at 323 km² per hex times densities 50000/103000, 1208/570, 19/2.58998811 persons/km². Not a claim that all thin regions are identical; high may retain baseline. Map's thin designation is itself a reading."},
 longbeards:{mark:"guess",source:"Tolkien, The Peoples of Middle-earth, Of Dwarves and Men (read through https://tolkiengateway.net/wiki/First_Sack_of_Gundabad); evs/reference/la3429_political_map.json",reason:"The register has the Longbeards at Gundabad, where they lived in 1693. The map gives Gundabad to the Orcs and the eastern Grey Mountains to the Longbeards, so they move there. That all of them lived to do so is a guess, in line with their unchanged army."},
 settledFrontier:{mark:"derived",source:"evs/runs/p01r/original-sector-analogues.csv, GO06 (Northeastern England, 1086 and 1290) and GO12; Broadberry et al., English medieval population, table 8B, p. 25 (read directly); Yorkshire's area from https://en.wikipedia.org/wiki/List_of_counties_of_England_by_area_in_1831",reason:"The register's people for these lands were estimated for a thinly settled 3429 frontier in the first place, so a further cap counts the thinness twice. Calenardhon has 6.6 persons/km2 against 24.1 in the rest of Gondor. Its own comparison, northern England, had 3.0 in Yorkshire after the devastation of 1069-70 (44,304 people in 1086) and 27 by 1290 (406,782). No text found says that Calenardhon or Harondor was emptier than this in 3429. Low is Yorkshire in 1086."},
 carry:{mark:"guess",source:"BRIEF §3; territorial register",reason:"No revised evidence in LA1 scope: retain 1693 register diagnostic. Change only with later regional evidence; not an adopted 3429 census."},
 residual:{mark:"guess",source:"recovery, forests, thin",reason:"Unlocated net demographic balance (growth, mortality, migration, or inaccurate original proxy), not a claim of specific deaths or destinations. Replace with evidence of quantitative population movements."},
 relocation:{mark:"guess",source:"forests, green",reason:"All removed source-group share with a named migration direction is preserved in destination; unknown survival and exact recipient capacity. Revise if migration quantities or destination limits become available."}
};
const core=[2.83/4.81,1,2.83/1.90],forest=[1.90/4.81,2.83/4.81,1],density=[50000/103000,1208/570,19/2.58998811],frontier=44304/YORKSHIRE_KM2;
const regionEvidence={
 imladris:["guess","refugees, refugeeScenario, thin","Separate local Men (sparse cap) from Eregion Elven refugee scenario. Density cap applies to Men only; refugee enclave may exceed it."],
 eregion:["guess","refugees, refugeeScenario, thin","Redistribute identified Eregion-origin Elves; remaining human-origin proxy sparse capped, with explicit residual."],
 lorinand:["guess","refugees, refugeeScenario","Unchanged base plus conditional Eregion refugee share; not a measured refugee census."],
 arnor:["derived","core, forests, recovery","Core recovery factors, but Eryn Vorn/Dunlending origin proxy uses forest stress retention 1.90/4.81, 2.83/4.81, 1; not an exact forest boundary."],
 gondor:["derived","core","Existing mainland colony and local population can recover; no separate unknown Ship of the Faithful headcount added."],
 umbar:["derived","core","Older colonial and local population; same recovery envelope as Gondor and Arnor absent quantified differences."],
 enedwaith:["derived","thin, forests, relocation, residual","Sparse cap; removed Dunlending-origin share allocated to Dunland; other shortfall unlocated."],
 "druwaith-iaur":["derived","thin, dru, residual","Sparse cap; ethnic identity and destination unresolved; do not call all the proxy Drúedain."],
 calenardhon:["derived","settledFrontier, cal, residual","Register kept at middle and high: it was already estimated as a thin frontier. Low is Yorkshire after its devastation."],
 harondor:["derived","settledFrontier, har, residual","Register kept at middle and high, as for Calenardhon. Low is Yorkshire after its devastation."],
 "south-greenwood":["derived","thin, green, relocation, residual","Sparse cap; removed Greenwood-origin share goes north, other balance unlocated."],
 dunland:["derived","relocation, forests","Baseline plus conditional Enedwaith migration; not a measured Dunland census."],
 "orc-mountains":["guess","longbeards, carry","Register without the Longbeards, who left."],
 "east-grey-mountains":["guess","longbeards","The Longbeards of Gundabad and the few on the register."],
 greenwood:["derived","relocation, green","Baseline plus conditional northward migration; not a measured northern density."]
};
function scenario(b,i){
 const regions=new Map(b.regions.map(r=>[r.id,r])),p=new Map(b.regions.map(r=>[r.id,U(r.baseline.residents)])),ledger=[];
 const group=(id,name)=>U(regions.get(id).baseline.sourceGroups.find(g=>g.group===name)?.residents||0);
 function move(from,to,n,source,reason,mark="guess"){if(!n)return;if(!Number.isSafeInteger(n)||n<0)throw Error("invalid flow");if(from!==null){if(p.get(from)<n)throw Error("overdraw "+from);p.set(from,p.get(from)-n)}if(to!==null)p.set(to,p.get(to)+n);ledger.push({from,to,residentsMicro:n,mark,source,reason})}
 function target(id,n,source,reason){const d=n-p.get(id);move(d<0?id:null,d<0?null:id,Math.abs(d),source,reason)}
 function cap(id,n=p.get(id)){return Math.min(n,U(regions.get(id).hexCount*323*density[i]))}
 for(const id of ["gondor","umbar"])target(id,Math.round(p.get(id)*core[i]),"core, residual","Net recovery scenario relative to baseline; settlement and native growth not separately counted.");
 const ar=group("arnor","Men of Eryn Vorn")+group("arnor","Dunlending ancestors");
 target("arnor",Math.round((p.get("arnor")-ar)*core[i]+ar*forest[i]),"core, forests, residual","Net forest stress and core recovery; location of other refugees unknown (Eryn Vorn refuge already has baseline residents).");
 for(const id of ["enedwaith","druwaith-iaur","south-greenwood"]){
  const prior=p.get(id),removed=prior-cap(id),dst=id==="enedwaith"?"dunland":id==="south-greenwood"?"greenwood":null;
  if(dst){const named=group(id,id==="enedwaith"?"Dunlending ancestors":"Greenwood");const moved=Math.round(removed*named/prior);move(id,dst,moved,"relocation",id==="enedwaith"?"Conditional eastward migration to Dunland.":"Conditional northward withdrawal.")}
  target(id,prior-removed,"thin, residual","Unlocated part of sparse-settlement adjustment; not silently removed.");
 }
 if(i===0)for(const id of ["calenardhon","harondor"])target(id,Math.min(p.get(id),U(regions.get(id).hexCount*323*frontier)),"settledFrontier, residual","Low case: a frontier still recovering from devastation.");
 move("orc-mountains","east-grey-mountains",group("orc-mountains","Northern Longbeards"),"longbeards","The Longbeards driven from Gundabad live in the eastern Grey Mountains.");
 // Refugee population: source-group assignment is itself a territorial proxy, not proof of ethnicity.
 const pool=["imladris","eregion"].map(id=>[id,group(id,"Eregion")]);
 const menI=p.get("imladris")-pool[0][1],menE=p.get("eregion")-pool[1][1];
 const keptI=cap("imladris",menI),keptE=cap("eregion",menE);
 move("imladris",null,menI-keptI,"thin, residual","Sparse Men adjustment; no evidence of destination.");
 move("eregion",null,menE-keptE,"thin, residual","Remaining human-origin proxy in ruined Eregion.");
 const survival=[2.50/4.81,(1+2.50/4.81)/2,1][i],share=[.25,.50,.75][i];
 let elves=0;
 for(const [id,count] of pool){
  const survivors=Math.round(count*survival),toI=Math.round(survivors*share),toL=survivors-toI;
  move(id,null,count-survivors,"refugeeScenario, residual","Unlocated refugee balance, not asserted deaths.");
  if(id!=="imladris")move(id,"imladris",toI,"refugeeScenario","Conditional Elrond remnant from Eregion.");
  move(id,"lorinand",toL,"refugeeScenario","Conditional refuge through the Dwarf realm.");
  elves+=toI;
 }
 if(p.get("imladris")!==keptI+elves||p.get("eregion")!==keptE)throw Error("refugee balance");
 return {p,ledger,imladrisEthnicity:{elves,men:keptI,poolMicro:pool.reduce((a,[,v])=>a+v,0)}};
}
module.exports={keys,evidence,regionEvidence,scenario,U};
