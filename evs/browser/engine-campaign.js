// Statically linked from evs/lb; do not edit. See build_browser.cjs.
globalThis.EVSModules["start_1693.cjs"] = (function(){
"use strict";
let api;
"use strict";
// The war of the Elves and Sauron, S.A. 1693: what belongs to this starting point and not to the game.
const ELVES=["Lindon","Eregion"],NUMENOR=["Mainland Númenóreans","Númenórean relief (1700)"];
api={
 year:1693,
 title:"War of the Elves and Sauron",age:"Second Age",
 intro:"It is S.A. 1693, and the war of the Elves and Sauron is beginning.",
 // Its peoples, troops and heroes, and what each costs in the tabletop games (files in evs/reference).
 books:{ledger:"v47a_lb_reconstruction.json",prices:{SBG:"v46b_sbg_points_by_model.csv",WotR:"v46a_wotr_points_by_profile.csv",SBGIndependent:"v46b_sbg_independent_points.csv",WotRIndependent:"v46a_wotr_independent_points.csv"}},
 // The openings a campaign can begin from, the newest first: new campaigns take that one unless another is picked. The
 // older ones stay, because saves name the opening they were made from.
 openings:[
  {id:"p02f-v9",module:"evs_opening_p02f_v9.cjs",label:"Recommended: only Lindon and Eregion begin at war with Mordor"},
  {id:"p02f-v8",module:"evs_opening_p02f_v8.cjs",label:"P02F v8 (Khazad-dûm and the Númenóreans at war from the start)"},
  {id:"p02f-v7",module:"evs_opening_p02f_v7.cjs",label:"P02F v7 (smaller Númenórean relief)"},
  {id:"p02f-v6",module:"evs_opening_p02f_v6.cjs",label:"P02F v6 (smaller fortress storehouses)"},
  {id:"p02f-v5",module:"evs_opening_p02f_v5.cjs",label:"P02F v5 (troop types split between grades)"},
  {id:"p02f-v4",module:"evs_opening_p02f_v4.cjs",label:"P02F v4 (officers packed apart from their troops)"},
  {id:"p02f-v3",module:"evs_opening_p02f_v3.cjs",label:"P02F v3 (clustered free depots)"},
  {id:"p02f-v2",module:"evs_opening_p02f_v2.cjs",label:"P02F v2 (self-sufficient home depots)"},
  {id:"p02f-v1",module:"evs_opening_p02f.cjs",label:"P02F v1 (restationed)"},
  {id:"p02e-v1",module:"evs_opening_p02e.cjs",label:"P02E (full mobilisation)"},
  {id:"v81a",module:"evs_opening_v64a.cjs",label:"v81a (legacy)"}],
 // Home settlements that carry their realm's name on the map.
 anchors:[["home-20","Lindon"],["home-06","Eregion"],["home-18","Khazad-dûm"],["home-27","Mordor"],["home-09","Greenwood"],["home-15","Iron Hills"],["home-37","Rhûn"],["home-17","Khand"],["home-11","Near Harad"],["home-13","Far Harad"],["home-04","Dorwinion"],["home-00","Blue Mountains"]],
 // The Gwathló: Mordor or its allies on one side of that river, and Elves of Eriador, Númenóreans or their allies on the other.
 gwathlo:[["Mordor"],[...ELVES,...NUMENOR]],
 ending:{
  enemy:"Mordor",elves:ELVES,gate:"Khazad-dûm",words:{enemy:"Sauron",west:"the west"},
  // The peoples whose opening land makes up Eriador and the way into it. Khazad-dûm counts as well: while Sauron fights
  // for it he has not left the war.
  west:new Set([...ELVES,"Khazad-dûm",...NUMENOR,"Blue Mountains Dwarves","Native Eriador Men","Men of Minhiriath and Enedwaith","Bruinen valley local inhabitants","Men of Eryn Vorn","Dunlending ancestors","Western woods","Old Forest","Northern Ered Luin depths"]),
  // Canon, from The Tale of Years (The Lord of the Rings, Appendix B) and Unfinished Tales (Galadriel and Celeborn).
  canon:{1693:"War begins between the Elves and Sauron. The Three Rings are hidden.",1695:"Sauron invades Eriador. Gil-galad sends Elrond to Eregion.",1697:"Eregion is laid waste and Celebrimbor is slain. Khazad-dûm shuts its gates. Elrond founds Imladris.",1699:"Sauron has overrun Eriador, except Lindon and besieged Imladris.",1700:"The great fleet of Tar-Minastir reaches Lindon. Sauron is beaten there, and again at the Gwathló.",1701:"Sauron is driven out of Eriador and reaches Mordor with only a small bodyguard. The west has peace for many years."},
  canonEnd:1701,
  source:"Canon follows The Tale of Years in The Lord of the Rings, and Unfinished Tales.",
  // For each ending: its title, what is true in this war since a date, and canon beside it. "gap" says how many years from canon's.
  kinds:{
   "driven-out":{title:"Sauron is driven out of Eriador",now:when=>"No army of Sauron's has set foot in Eriador since "+when+", and he holds none of its towns.",canon:gap=>gap?"In canon this came in 1701, "+gap+".":"In canon it came in the same year."},
   prevails:{title:"Sauron has conquered the Elves of the west",now:when=>"Lindon and Eregion have held no town since "+when+".",canon:()=>"In canon Lindon held out until help came from Númenor in 1700, and Sauron lost everything he had won."},
   peace:{title:"Peace between Sauron and the west",now:when=>"Sauron and the peoples he fought in the west have been at peace since "+when+".",canon:()=>"In canon no treaty was made. Sauron was driven back to Mordor in 1701."}}}
};

return api;
})();
globalThis.EVSModules["start_3429.cjs"] = (function(){
"use strict";
let api;
"use strict";
// The war of the Last Alliance, S.A. 3429: what belongs to this starting point and not to the game. Its land, peoples,
// armies and first relations are worked out in evs/la3429; its reports are in evs/runs/la3429.
api={
 year:3429,
 title:"War of the Last Alliance",age:"Second Age",
 intro:"It is March, S.A. 3429. Sauron has come back to Mordor and is about to strike at Gondor. Isildur holds Minas Ithil and Anárion holds Minas Anor. Elendil, High King of both kingdoms, goes to war from Arnor in the north. Mordor has yet to call in Harad, Umbar, Rhûn and Khand, and no alliance with Gil-galad has been made yet. With those allies his side is much the stronger.",
 // The 1693 tables give the prices of its troops, and lists the peoples and how many they are.
 books:{...globalThis.EVSModules["start_1693.cjs"].books,lists:"la3429/armies.json"},
 // The newest first. Elendil was High King of both realms and needed no asking (The Silmarillion), so Arnor is at war from
 // the first day since v2 (Angus, 28 December 2026). Mordor's allies are not: it has to call them in.
 openings:[
  // v3 has Barad-dûr where the map marks it, beside Mount Doom, and no longer 190 miles further east.
  {id:"la3429-v3",data:"la3429/opening_v3.json",atWar:[["Arnor","Mordor"]],label:"March 3429, before the attack on Minas Ithil"},
  {id:"la3429-v2",data:"la3429/opening.json",atWar:[["Arnor","Mordor"]],label:"March 3429, with Barad-dûr too far east"},
  {id:"la3429-v1",data:"la3429/opening.json",label:"March 3429, with Arnor not yet at war"}],
 ending:{
  enemy:"Mordor",tower:"home-28",kingdoms:["Gondor","Arnor"],elves:["Lindon","Imladris","Lórinand","Greenwood"],words:{enemy:"Sauron",west:"the west"},
  // The peoples of the Last Alliance, and Gondor's sworn allies in the mountains.
  west:new Set(["Gondor","Arnor","Lindon","Imladris","Lórinand","Greenwood","Khazad-dûm","Men of the Mountains"]),
  // Canon, from The Tale of Years (The Lord of the Rings, Appendix B).
  canon:{3429:"Sauron attacks Gondor, takes Minas Ithil and burns the White Tree. Isildur escapes to Elendil in the north. Anárion holds Minas Anor and Osgiliath.",3430:"The Last Alliance of Elves and Men is made.",3431:"Gil-galad and Elendil march east to Imladris.",3434:"The host of the Alliance crosses the Misty Mountains. Sauron is beaten on Dagorlad, and the siege of Barad-dûr begins.",3440:"Anárion is slain.",3441:"Elendil and Gil-galad overthrow Sauron and perish. Isildur takes the One Ring. The Second Age ends."},
  canonEnd:3441,
  source:"Canon follows The Tale of Years in The Lord of the Rings.",
  kinds:{
   "tower-falls":{title:"Barad-dûr has fallen",now:when=>"Sauron lost the Dark Tower in "+when+", and he has no army left that could take it back.",canon:gap=>gap?"In canon this came in 3441, "+gap+".":"In canon it came in the same year."},
   "kingdoms-fall":{title:"Sauron has conquered Gondor and Arnor",now:when=>"The kingdoms of Elendil have held no town since "+when+", and the Elves have been driven back to their own lands.",canon:()=>"In canon both kingdoms held out, and the Alliance overthrew Sauron in 3441."},
   "dies-down":{title:"The war has died down",now:when=>"Sauron and the west last fought in "+when+". Both still stand.",canon:()=>"In canon the war went on until Sauron was overthrown in 3441."}}}
};

return api;
})();
globalThis.EVSModules["starts.cjs"] = (function(){
"use strict";
let api;
"use strict";
// The starting points. What belongs to one war and not to the game stands in its own file: the title and the first words
// of the page, its books (peoples, troops, prices), its openings, the sides of the war, how it can end and what canon
// says of it. Nothing here is saved.
// A new war is its file, a line in STARTS and one in peoples.cjs for each new people. Its opening is a data file with the
// land, towns, armies and first relations (opening_data.cjs), and its army lists are plain numbers in the file that
// books.lists names (ledger_data.cjs); the 1693 openings are older and each has a module. The browser gets a module from
// static_link.cjs and a data file from build_browser.cjs. A start with hidden:true loads and plays, but is not offered
// to the player; one with early (a sentence or two) is offered with that warning.
const STARTS=[globalThis.EVSModules["start_1693.cjs"],globalThis.EVSModules["start_3429.cjs"]];
// The starting point of a campaign is the one whose year its calendar begins in; one without a calendar is of 1693. Null
// for a year that has none.
function of(s){const c=s.genesis.calendarStart;return c?STARTS.find(x=>x.year===c.year&&(x.era??"S.A.")===(c.era??"S.A."))??null:STARTS[0]}
const opening=id=>STARTS.flatMap(x=>x.openings).find(o=>o.id===id)??null,offered=()=>STARTS.filter(x=>!x.hidden);
api={of,opening,offered,STARTS};

return api;
})();
globalThis.EVSModules["peoples.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Every people and realm the game knows, by the name it has in the engine. A new war adds a line for each new people;
// nothing here is saved. All parts are optional:
//  is      its temperament for diplomacy: leaning, ambition, fear, whom it leans towards, what it resents. The first word
//          of the leaning gives its side: Good, Evil, or neither. Provisional, not canonical allegiance.
//  men     true for a people of Men that may end a war by submitting (the Númenóreans never do).
//  name    how the map, reports and lists call it, where that is shorter than its own name.
//  colour  its colour on the map: "#..." or the name it has in the palette of the recovered map.
api={
 "Lindon":{is:["Good","Protect the Eldar and western lands; organize resistance","Sauron's domination","Eregion, Khazad-dûm, Númenóreans","Attack on Elven lands"]},
 "Eregion":{is:["Good","Preserve independence, people and Rings","Destruction or seizure of Rings","Lindon, Khazad-dûm","Sauron's demands"]},
 "Lórinand":{is:["Good","Protect woodland communities","War reaching the forests","Khazad-dûm, Eldar","Forest destruction"],colour:"Lorinand"},
 "Greenwood":{is:["Good","Woodland independence","Costly distant wars","Other woodland peoples","Threats to forests"]},
 "Khazad-dûm":{is:["Good","Protect stronghold, commerce and Eregion ties","Isolation and incursions","Eregion, Dwarves","Threat to gates or trade"],colour:"Longbeard Dwarves"},
 "Blue Mountains Dwarves":{is:["Good","Protect settlements and trade","Loss of ancestral lands","Lindon, Dwarves","Attack on settlements"],name:"Blue Mountains"},
 "Northern Longbeards":{is:["Good","Defend northern strongholds","Mountain Orc incursions","Other Dwarves","Northern raids"],colour:"Longbeard Dwarves"},
 "Iron Hills":{is:["Good","Protect mines and eastern trade","Regional conquest","Other Dwarves","Iron Hills Orc raids"],colour:"Longbeard Dwarves"},
 "Mainland Númenóreans":{is:["Good","Protect settlements, shipping and influence","Loss of coastal footholds","Lindon, Eregion","Sauron's advance; resistance to encroachment"],name:"Númenórean colony",colour:"Mainland Numenoreans"},
 "Númenórean relief (1700)":{name:"Númenórean relief",is:["Good","Relieve allies and defeat Sauron","Collapse of allied resistance","Lindon, mainland Númenóreans","Threat to allies; unavailable before release"]},
 "Native Eriador Men":{is:["Good-leaning","Homeland and independence","Foreign domination","Protective Eldar","Requisition or occupation"],men:true,name:"Eriador peoples"},
 "Calenardhon allies":{is:["Good-leaning","Protect crossings and settlements","Incursion","Protective neighbours","Encroachment"],men:true,name:"Calenardhon"},
 "Northmen":{is:["Good-leaning","Independence and regional security","Foreign domination","Defenders of autonomy","Raids"],men:true},
 "Dorwinion":{is:["Neutral","Preserve trade and prosperity","Interrupted trade and occupation","Reliable trading partners","Trade disruption"],men:true},
 "Bruinen valley local inhabitants":{is:["Neutral","Preserve valley and autonomy","Foreign armies","Protective neighbours","Invasion"],men:true,name:"Bruinen valley",colour:"Native Eriador Men"},
 "Lower Anduin Men":{is:["Neutral","Security and independence","Occupation of river settlements","Local defenders","Forced passage"],men:true,name:"Lower Anduin",colour:"Native Men of the Southern Westlands"},
 "Men of Anórien and Ithilien":{is:["Neutral","Survive beside Mordor","Mordor's expansion","Credible protection","Encroachment"],men:true,name:"Anórien",colour:"Native Men of the Southern Westlands"},
 "Western coastal Men":{is:["Neutral","Coastal security and commerce","Exploitation","Fair traders","Forced labour or requisition"],men:true,name:"Western coast",colour:"Native Men of the Southern Westlands"},
 "Harondor Men":{is:["Neutral","Survive between great powers","Destruction by larger armies","Credible protection","Invasion or coercion"],men:true,name:"Harondor",colour:"Native Men of the Southern Westlands"},
 "Central Anduin frontier Men":{is:["Neutral","Local autonomy","Distant war","Local neighbours","Immediate threats"],men:true,name:"Central Anduin",colour:"Native Men of the Southern Westlands"},
 "Native peoples of future Umbar":{is:["Neutral","Maritime commerce and independence","Foreign domination","Reliable trading partners","Coastal encroachment"],men:true,name:"Umbar peoples",colour:"Native coastal Men of future Umbar"},
 "Mordor":{is:["Evil","Recover Rings and dominate Middle-earth","Defeat of Sauron's power","Willing or subordinate partners","Resistance to demands"]},
 "Rhûn":{is:["Evil-leaning","Regional influence, wealth and autonomy","Subordination or defeat","Beneficial partners","Unfulfilled promises"],men:true,colour:"Rhun"},
 "Khand":{is:["Evil-leaning","Wealth, prestige and security","Costly foreign obligations","Rewarding partners","Broken promises"],men:true},
 "Near Harad":{is:["Evil-leaning","Regional power, trade and independence","Foreign domination","Useful partners","Encroachment"],men:true,colour:"#c99b4d"},
 "Far Harad":{is:["Evil-leaning","Protect resources and regional interests","Distant wars","Beneficial partners","Excessive demands"],men:true,colour:"#b3843f"},
 "Dunlending ancestors":{is:["Evil-leaning","Defend or recover ancestral lands","Númenórean encroachment","Opponents of encroachment","Displacement or exploitation"],men:true,name:"Dunlendings",colour:"Men of Minhiriath and Enedwaith"},
 "Men of Eryn Vorn":{is:["Evil-leaning","Protect forests and autonomy","Foreign exploitation","Partners respecting autonomy","Deforestation"],men:true,name:"Eryn Vorn",colour:"Men of Minhiriath and Enedwaith"},
 "Hostile Mountain Men":{is:["Evil-leaning","Local independence","Outside control","Opportunistic partners","Territorial intrusion"],men:true,name:"Mountain Men",colour:"White Mountains and Calenardhon"},
 "Northern mountain Orcs":{is:["Evil-leaning","Expansion, plunder, survival","Dwarven retaliation","Mordor when useful","Regional conflict"],colour:"Northern Orcs"},
 "Iron Hills Orcs":{is:["Evil-leaning","Local expansion and survival","Dwarven retaliation","Mordor when useful","Regional conflict"],colour:"Northern Orcs"},
 "Fangorn":{is:["Independent","Preserve forests; local intervention","Destruction of trees","Forest protectors","Forest damage"]},
 "Western woods":{is:["Independent","Protect woodland inhabitants","Destruction of woods","Local protectors","Deforestation"]},
 "Gardens east of Anduin":{is:["Independent","Preserve gardens","Destruction of cultivated land","Local protectors","Threat to gardens"]},
 "Western Drúedain refuge":{is:["Independent","Protect homes and community","Displacement","Trusted local allies","Threat to refuge"],men:true},
 "Eastern Drúedain refuge":{is:["Independent","Protect homes and community","Displacement","Trusted local allies","Threat to refuge"],men:true},
 "Northwestern Forodwaith":{is:["Independent","Protect remote homes; avoid distant war","Invasion","Local kin","Encroachment"],men:true},
 "Northern Misty Mountains":{is:["Independent","Protect lairs, territory or local nests","Displacement","Case-specific local cooperation","Intrusion"]},
 "Númenor off-map":{is:["Independent","Preserve homeland and exceptional local assets","Loss of homeland","Númenóreans","Threat to homeland"]},
 "Western Ephel Dúath":{is:["Independent","Protect local lairs and feeding grounds","Expulsion or destruction","Case-specific; not automatic Mordor allegiance","Intrusion"]},
 "Northern Greenwood":{is:["Independent","Protect lairs and hunting grounds","Expulsion or destruction","Case-specific; not automatic woodland allegiance","Intrusion"]},
 "Southern Greenwood":{is:["Independent","Protect lairs and hunting grounds","Expulsion or destruction","Case-specific; not automatic woodland allegiance","Intrusion"]},
 "Central/southern Misty Mountains":{is:["Independent","Defend lairs and mountain territory","Displacement","Case-specific","Intrusion"]},
 "Grey Mountains":{is:["Independent","Protect mountain territory and lairs","Displacement","Case-specific","Intrusion"]},
 "Southern Misty Mountains":{is:["Independent","Protect mountain territory and lairs","Displacement","Case-specific","Intrusion"]},
 "Grey Mountains / Withered Heath":{is:["Independent","Seek treasure and preserve lairs; individual ambition","Loss of hoards","Only exceptional bargains","Intrusion or tempting rewards"]},
 "Khazad-dûm depths":{is:["Independent","Remain hidden or defend individual lairs","Discovery or expulsion","No presumption of allegiance","Intrusion"]},
 "Northern Ered Luin depths":{is:["Independent","Preserve hidden lairs","Discovery","No presumption of allegiance","Intrusion"]},
 "Grey Mountains depths":{is:["Independent","Preserve hidden lairs","Discovery","No presumption of allegiance","Intrusion"]},
 "Northern Misty Mountains caves":{is:["Independent","Protect caves and local assets","Expulsion","Case-specific","Intrusion"]},
 "Ered Lithui":{is:["Independent","Preserve local lairs or individual interests","Destruction","Case-specific","Threat or opportunity"]},
 "Mordor / Núrn":{is:["Independent","Preserve local assets and interests","Destruction or coercion","Case-specific","Threat or opportunity"]},
 "Sauron external networks":{is:["Independent","Exceptional mission-specific interests","Loss of access or exposure","Case-specific links to Sauron","Threat or opportunity"]},
 "Barad-dûr":{is:["Independent","Exceptional site-specific interests","Destruction or exposure","Case-specific","Threat to stronghold"]},
 "Morannon":{is:["Independent","Exceptional site-specific interests","Destruction or displacement","Case-specific","Threat to site"]},
 "Sammath Naur":{is:["Independent","Exceptional site-specific interests","Destruction","Case-specific","Threat to site"]},
 "Old Forest":{is:["Independent","Protect forest and local inhabitants; no expedition presumed","Forest destruction","Local protectors","Threat to woods"]},
 "Beyond mapped Middle-earth":{is:["Independent","Pursue individual interests outside mapped theatre","Uncertain","Case-specific","Exceptional encounter"]},
 "Harad trade network":{is:["Independent","Preserve local trade or asset availability","Disrupted trade","Beneficial trading partners","Disruption"]},
 // S.A. 3429, the Last Alliance; the peoples both wars know stand above.
 "Gondor":{is:["Good","Hold the south against Mordor","Mordor at its border","Arnor, faithful Númenóreans, Elves","Sauron's assaults"],colour:"Mainland Numenoreans"},
 "Arnor":{is:["Good","Guard the north and the bond with Gondor","Loss of the southern kingdom","Gondor, Lindon, Imladris","Sauron's return"],colour:"Native Eriador Men"},
 "Imladris":{is:["Good","Keep the valley as a refuge of the Eldar","Siege of the valley","Lindon, Arnor","Attack on Elven lands"],colour:"Eregion"},
 "Umbar":{is:["Evil-leaning","Sea power and revenge on the Faithful","Subordination to Gondor","Sauron, the King's Men","Elendil's kingdoms"],colour:"#6d5576"},
 "Dunlendings":{is:["Evil-leaning","Defend or recover ancestral lands","Númenórean encroachment","Opponents of encroachment","Displacement or exploitation"],men:true,colour:"Men of Minhiriath and Enedwaith"},
 "Men of the Mountains":{is:["Neutral","Keep their valleys","War between Gondor and Mordor","Whoever is stronger","Service under oath"],men:true,colour:"White Mountains and Calenardhon"},
 "Hill-men of the North":{is:["Neutral","Local independence","Outside control","Opportunistic partners","Territorial intrusion"],men:true,name:"Hill-men",colour:"#a08f86"},
 "Drúedain":{is:["Independent","Protect homes and community","Displacement","Trusted local allies","Threat to refuge"],men:true,colour:"Druedain"},
 "Men of the Vales of Anduin":{is:["Good-leaning","Independence and regional security","Foreign domination","Elves and Dwarves nearby","Raids"],men:true,name:"Vales of Anduin",colour:"#9ccf9a"},
 "Northmen of Rhovanion":{is:["Good-leaning","Independence and regional security","Foreign domination","Defenders of autonomy","Raids"],men:true,name:"Rhovanion",colour:"Northmen"},
 "Mountain Orcs":{is:["Evil-leaning","Expansion, plunder, survival","Dwarven retaliation","Mordor when useful","Regional conflict"],colour:"Northern Orcs"},
 "Entwives":{is:["Independent","Preserve gardens","Destruction of cultivated land","Local protectors","Threat to gardens"],colour:"Entwives of the gardens and Dagorlad"},
 "Men of Minhiriath and Enedwaith":{men:true,name:"Minhiriath / Enedwaith"},
 "Native Men of the Southern Westlands":{men:true,name:"Southern Westlands"},
 "Druedain":{men:true,name:"Drúedain"},
 "Forodwaith":{men:true,name:"Forodwaith"},
 "Entwives of the gardens and Dagorlad":{name:"Entwives’ gardens"},
 "Native coastal Men of future Umbar":{name:"Umbar peoples"},
 "Mainland Numenoreans":{name:"Númenórean colony"},
 "White Mountains and Calenardhon":{name:"Hostile Mountain Men"},
 "Fangorn Ents":{name:"Fangorn"},
 "Rhun":{name:"Rhûn"},
 "Lorinand":{name:"Lórinand"}
};

return api;
})();
globalThis.EVSModules["relief_size.cjs"] = (function(){
"use strict";
let api;
"use strict";
// The size of the Númenórean relief of S.A. 1700 (owner decision 2026-12-24).
// The source ledger holds 9,733 people: what the relief's War of the Ring points bought when a third of them went on
// 396 siege engines. The engines were cut to 36 later and the head count stayed. Every other people was raised to the
// full number its population and mobilisation rate give; this rule does the same for the relief:
//   Númenor in S.A. 1693, about 3,580,507 (interpolated between 2 million c. S.A. 1032 and 15 million in 3319, after The
//   Nature of Middle-earth as reported by Tolkien Gateway) x 0.8066667% (the Byzantine expedition rate of the western
//   Men) = 28,883, less 2,750 already on the mainland = 26,133. Conditional, not an attested number: Tolkien gives none.
// The approved make-up stays: 55% warriors, 40% archers, 5% guards, with officers and engines in the old proportion and
// 10 people to a bolt thrower and 3 to a stone engine, counted inside the 26,133.
// A campaign names its rule in genesis.roster.relief; without one the ledger stands, so older openings and saves are
// untouched. A published rule must never change: add a new one instead.
const RELIEF="Númenórean relief (1700)",FULL="relief-26133-2026-12-24";
const RULES={[FULL]:{people:26133,troops:{num:{all:13968,officers:[199,199,140]},numa:{all:10158,officers:[145,145,102]},fountain:{all:1270,officers:[19,19,13]}},engines:{avenger:64,treb:32},crew:{avenger:10,treb:3}}};
const cache=new WeakMap(),sum=a=>a.reduce((n,x)=>n+x,0);
function resize(ledger,{people,troops,engines,crew}){
 const old=ledger.factions.find(f=>f.faction===RELIEF);if(!old)throw Error("No relief in the ledger");
 const f=JSON.parse(JSON.stringify(old)),count=new Map();
 for(const [id,{all,officers}] of Object.entries(troops)){
  const g=f.sourceGroups[id],rows=[...officers,all-sum(officers)];if(!g||g.sourceRows.length!==rows.length||Object.keys(g.quality).length!==1)throw Error("Unexpected relief rows");
  g.quantity=all;g.quality={[Object.keys(g.quality)[0]]:all};g.sourceRows.forEach((r,i)=>{r.quantity=rows[i];count.set(r.row,rows[i])})}
 for(const a of f.attachments)a.quantity=count.get(a.row);
 for(const a of f.specialAssets)a.quantity=engines[a.id];
 f.groups={VHI:troops.num.all+troops.fountain.all,VAR:troops.numa.all};
 const ordinary=sum(Object.values(troops).map(x=>x.all)),support=sum(Object.keys(engines).map(k=>engines[k]*crew[k])),machines=sum(Object.values(engines));
 if(ordinary+support+f.audit.namedHeroesAndChampions!==people)throw Error("Relief does not add up");
 Object.assign(f.audit,{grossPeople:people,ordinaryPeople:ordinary,otherPersonnelResidual:support,engines:machines,grossEngines:machines});
 const auditSum={...ledger.auditSum};for(const k of ["grossPeople","ordinaryPeople","otherPersonnelResidual","engines","grossEngines"])auditSum[k]+=f.audit[k]-old.audit[k];
 // Valuations of the old army; nothing in play reads them.
 for(const k of ["wotrPoints","sbgPoints","rawFV","rawUnits","referenceFV","referenceUnits"])delete f[k];
 return Object.freeze({...ledger,auditSum,factions:ledger.factions.map(x=>x===old?f:x)});
}
// The ledger as a campaign with this rule reads it.
function sized(ledger,rule){
 if(rule===undefined||ledger.relief===rule)return ledger;
 if(ledger.relief!==undefined||ledger.grades!==undefined||!Object.hasOwn(RULES,rule))throw Error("Unknown relief size rule: "+rule);
 let known=cache.get(ledger);if(!known)cache.set(ledger,known={});
 return known[rule]??=Object.freeze({...resize(ledger,RULES[rule]),relief:rule});
}
api={sized,RELIEF,FULL,RULES};

return api;
})();
globalThis.EVSModules["dwarf_size.cjs"] = (function(){
"use strict";
let api;
"use strict";
// The Iron Hills Dwarves with Erebor (owner decision 2026-12-24). The Longbeards held the mountain from at least the
// early Second Age (The Peoples of Middle-earth, Of Dwarves and Men, as reported by Tolkien Gateway); the town came in
// T.A. 1999. evs/runs/2026-12-24-erebor-dwarves.md has the calculation, by the project's own rates for the Iron Hills:
//   2 hexes, 645.98 km2, x 3.68993567 people per km2 = 2,384 people more, 99,753 in all; x 5.7987555% = 5,784 soldiers,
//   138 more than the 5,646 in the source ledger. Conditional, not an attested number: Tolkien gives none.
// The 138 are ordinary soldiers in the ledger's own proportions of troop types and grades; officers and engines stay.
// A campaign names its rule in genesis.roster.dwarves; without one the ledger stands, so older openings and saves are
// untouched. A published rule must never change: add a new one instead.
const OWNER="Iron Hills",EREBOR="erebor-5784-2026-12-24";
const RULES={[EREBOR]:{people:5784,added:{dw:{A:22,V:22},dw2h:{A:22,V:22},dwa:{A:2,V:1},dwr:{A:10,V:4},dwrbase:{A:5,V:2},dwr2h:{A:5,V:2},khaz:{V:6},iron:{V:7},anc:{V:3},vault:{V:3}}}};
const cache=new WeakMap();
function resize(ledger,{people,added}){
 const old=ledger.factions.find(f=>f.faction===OWNER);if(!old)throw Error("No Iron Hills Dwarves in the ledger");
 const f=JSON.parse(JSON.stringify(old));let more=0;
 for(const [id,grades] of Object.entries(added)){const g=f.sourceGroups[id];if(!g)throw Error("Unexpected Iron Hills rows");
  for(const [grade,n] of Object.entries(grades)){const code=grade+g.role;if(!(g.quality[grade]>0)||!(f.groups[code]>0))throw Error("Unexpected Iron Hills grades");
   g.quality[grade]+=n;g.quantity+=n;g.sourceRows.at(-1).quantity+=n;f.groups[code]+=n;more+=n}}
 f.audit.grossPeople+=more;f.audit.ordinaryPeople+=more;if(f.audit.grossPeople!==people)throw Error("The Iron Hills Dwarves do not add up");
 // Valuations of the old army; nothing in play reads them.
 for(const k of ["wotrPoints","sbgPoints","rawFV","rawUnits","referenceFV","referenceUnits"])delete f[k];
 return Object.freeze({...ledger,auditSum:{...ledger.auditSum,grossPeople:ledger.auditSum.grossPeople+more,ordinaryPeople:ledger.auditSum.ordinaryPeople+more},factions:ledger.factions.map(x=>x===old?f:x)});
}
// The ledger as a campaign with this rule reads it.
function sized(ledger,rule){
 if(rule===undefined||ledger.dwarves===rule)return ledger;
 if(ledger.dwarves!==undefined||ledger.grades!==undefined||!Object.hasOwn(RULES,rule))throw Error("Unknown Iron Hills size rule: "+rule);
 let known=cache.get(ledger);if(!known)cache.set(ledger,known={});
 return known[rule]??=Object.freeze({...resize(ledger,RULES[rule]),dwarves:rule});
}
api={sized,OWNER,EREBOR,RULES};

return api;
})();
globalThis.EVSModules["troop_grades.cjs"] = (function(){
"use strict";
let api;
"use strict";
// One grade for each troop type (owner 2026-12-23), the same rule for every faction: guards, household retainers and
// knights are veteran; militia and Wild Men are levy; everyone else is ordinary, Orcs included. A gameplay rating of
// who the soldiers are, not a historical finding. The source ledger splits some types between two grades; its stocks
// keep their names (they are identities), and only the grade the game plays them at changes.
// A campaign names its rule in genesis.roster.grades; without one the ledger's own grades stand, so older openings and
// saves are untouched. A published rule must never change: add a new one instead.
const Relief=globalThis.EVSModules["relief_size.cjs"],Dwarves=globalThis.EVSModules["dwarf_size.cjs"];
const VETERAN=["hc","westknight","sent","galguard","galk","galkbow","khaz","iron","anc","vault","fountain","husc","huscshield","huscbow","serp","serpc","serpcbow","watch","watchbow","half"];
const LEVY=["mil","milbow","wild"];
const RULES={"one-grade-2026-12-23":profile=>VETERAN.includes(profile)?"V":LEVY.includes(profile)?"L":"A"};
const cache=new WeakMap();
// The ledger as a campaign with this rule reads it.
function graded(ledger,rule){
 if(rule===undefined||ledger.grades===rule)return ledger;
 if(ledger.grades!==undefined||!Object.hasOwn(RULES,rule))throw Error("Unknown troop grade rule: "+rule);
 let known=cache.get(ledger);if(!known)cache.set(ledger,known={});
 return known[rule]??=Object.freeze({...ledger,grades:rule});
}
// The ledger as a campaign reads it: with the relief (relief_size.cjs) and the Iron Hills Dwarves (dwarf_size.cjs)
// at the size and everyone at the grades its roster names.
const forRoster=(ledger,roster)=>ledger.grades!==undefined&&ledger.grades===roster.grades&&ledger.relief===roster.relief&&ledger.dwarves===roster.dwarves?ledger:graded(Dwarves.sized(Relief.sized(ledger,roster.relief),roster.dwarves),roster.grades);
const forCampaign=(ledger,state)=>forRoster(ledger,state.genesis.roster);
const code=(ledger,profile,quality,role)=>(ledger.grades===undefined?quality:RULES[ledger.grades](profile))+role;
api={graded,forRoster,forCampaign,code,VETERAN,LEVY,ONE_GRADE:"one-grade-2026-12-23"};

return api;
})();
globalThis.EVSModules["campaign_commitment.cjs"] = (function(){
"use strict";
let api;
"use strict";
const G=globalThis.EVSModules["troop_grades.cjs"];
function buildCampaign(){
 const ok=(v,m)=>{if(!v)throw Error(m)},int=n=>Number.isSafeInteger(n)&&n>=0,clone=x=>JSON.parse(JSON.stringify(x));
 const statuses=["ready","committed","regrouping","wounded","captured","missing","unassessed","disabled","dead"];
 const empty=()=>Object.fromEntries(statuses.map(k=>[k,0]));
 const mounted=c=>["HC","LC","CA"].includes(c.slice(1));
 const nominal=(code,M)=>M*(mounted(code)?{V:125,A:250,L:500}:{V:250,A:500,L:1000})[code[0]];
 function create(source,{day=0,assumption}={}){
  ok(int(day)&&typeof assumption==="string"&&assumption.trim(),"explicit baseline readiness assumption required");
  let stocks=[];for(let f of source.factions)for(let g of Object.values(f.sourceGroups)){
   ok(Object.values(g.quality).reduce((n,x)=>n+x,0)===g.quantity,"quality partition mismatch");
   for(let [q,n] of Object.entries(g.quality)){ok(int(n)&&["V","A","L"].includes(q)&&["HI","LI","AR","HO","PH","LE","HC","LC","CA"].includes(g.role),"unsupported ordinary profile");if(n)stocks.push({id:JSON.stringify([f.faction,g.id,q+g.role]),faction:f.faction,profile:g.id,code:G.code(source,g.id,q,g.role),input:n,counts:{...empty(),ready:n},sourceRows:g.sourceRows,sourceScope:"source rows pooled before quality partition; no row-level quality inference"})}
  }
  ok(stocks.reduce((n,r)=>n+r.input,0)===source.auditSum.ordinaryPeople,"ordinary establishment mismatch");
  let s={schema:"EVS campaign commitment research v1",day,assumption,stocks,battles:[],events:[],excluded:{...source.auditSum,ordinaryPeople:0},notes:["Ready is an explicit scenario baseline, not proof of historical mobilisation or fit mounts.","Only conventional personnel tracked; native special packages, named heroes, mounts, engines and independent creatures remain outside this ledger.","No location or allegiance inferred from faction name."]};validate(s);return s
 }
 function validate(s){
  ok(int(s.day)&&new Set(s.stocks.map(r=>r.id)).size===s.stocks.length&&new Set(s.battles.map(b=>b.id)).size===s.battles.length,"invalid state identity");
  let reserved=new Map();for(let b of s.battles.filter(b=>b.status==="reserved"))for(let r of b.commitments)reserved.set(r.stockId,(reserved.get(r.stockId)??0)+r.quantity);
  for(let r of s.stocks){ok(int(r.input)&&statuses.every(k=>int(r.counts[k]))&&statuses.reduce((n,k)=>n+r.counts[k],0)===r.input,"nonconserved stock");ok(r.counts.committed===(reserved.get(r.id)??0),"commitment balance mismatch")}
  ok(new Set(s.events.map(e=>e.id)).size===s.events.length,"duplicate event");return true
 }
 function reserve(s,req){
  validate(s);ok(typeof req.id==="string"&&req.id&&!s.battles.some(b=>b.id===req.id)&&int(req.day)&&req.day>=s.day&&typeof req.location==="string"&&req.location.trim()&&typeof req.reason==="string"&&req.reason.trim(),"invalid battle identity or provenance");
  ok(Array.isArray(req.commitments)&&req.commitments.length&&new Set(req.commitments.map(r=>r.stockId)).size===req.commitments.length,"duplicate or missing commitments");
  let t=clone(s),index=new Map(t.stocks.map(r=>[r.id,r]));
  for(let r of req.commitments){let x=index.get(r.stockId);ok(x&&int(r.quantity)&&r.quantity>0&&r.quantity<=x.counts.ready&&[0,1].includes(r.side),"invalid or unavailable commitment");ok(!mounted(x.code)||r.mountReadinessConfirmed===true,"mounted stock requires explicit mount readiness");x.counts.ready-=r.quantity;x.counts.committed+=r.quantity}
  ok([0,1].every(side=>req.commitments.some(r=>r.side===side)),"both sides required");
  t.day=req.day;t.battles.push({id:req.id,day:req.day,location:req.location,reason:req.reason,status:"reserved",commitments:clone(req.commitments)});validate(t);return t
 }
 function allocate(s,id,{M,rounding="strict",maxDistortion=.2}={}){
  validate(s);let b=s.battles.find(b=>b.id===id);ok(b?.status==="reserved"&&Number.isFinite(M)&&M>=1&&["strict","nearest"].includes(rounding)&&Number.isFinite(maxDistortion)&&maxDistortion>=0&&maxDistortion<1,"invalid allocation parameters");
  let units=[],membership={},reserves=[],audit=[];let ix=new Map(s.stocks.map(r=>[r.id,r]));
  for(let side of [0,1]){
   let groups=new Map();for(let c of b.commitments.filter(r=>r.side===side)){let r=ix.get(c.stockId);let list=groups.get(r.code)??[];list.push({stockId:r.id,faction:r.faction,profile:r.profile,left:c.quantity});groups.set(r.code,list)}
   for(let [code,rows] of groups){let n=rows.reduce((n,r)=>n+r.left,0),cap=nominal(code,M);ok(Number.isSafeInteger(cap)&&cap>0,"noninteger nominal capacity");
    let k=Math.floor(n/cap),nearest=Math.round(n/cap),rounded=rounding==="nearest"&&nearest>0&&Math.abs(n/nearest/cap-1)<=maxDistortion;
    if(rounded)k=nearest;
    for(let i=0;i<k;i++){let qty=rounded?Math.floor(n/k)+(i<n%k?1:0):cap,remaining=qty,members=[];
     for(let r of rows){let x=Math.min(remaining,r.left);if(x)members.push({stockId:r.stockId,faction:r.faction,profile:r.profile,quantity:x});r.left-=x;remaining-=x;if(!remaining)break}
     ok(remaining===0,"packet overdraw");let uid=side+":"+code+":"+(i+1);units.push({id:uid,code,side,zone:null,facing:null});membership[uid]={code,capacity:qty,members,nominal:cap,ratio:qty/cap};
    }
    for(let r of rows.filter(r=>r.left))reserves.push({side,code,stockId:r.stockId,faction:r.faction,profile:r.profile,quantity:r.left});
    audit.push({side,code,committed:n,allocated:rows.reduce((a,r)=>a,0)+units.filter(u=>u.side===side&&u.code===code).reduce((a,u)=>a+membership[u.id].capacity,0),unrepresented:rows.reduce((a,r)=>a+r.left,0),nominal:cap,rounded});
   }
  }
  let by=new Map();for(let r of [...Object.values(membership).flatMap(c=>c.members),...reserves])by.set(r.stockId,(by.get(r.stockId)??0)+r.quantity);
  ok(b.commitments.every(r=>by.get(r.stockId)===r.quantity),"allocation not conserved");
  let sides=[0,1].map(side=>({side,units:units.filter(u=>u.side===side).length,weighted:units.filter(u=>u.side===side).reduce((n,u)=>n+(u.code[0]==="L"?.5:1),0),FV:units.filter(u=>u.side===side).reduce((n,u)=>n+({L:2,A:3,V:4})[u.code[0]],0)}));
  return {battleId:id,M,extrapolated:M>8,rounding,maxDistortion,units,membership,reserves,audit,sides,eligible:sides.every(r=>r.weighted>=3),notes:["Counter rounding per troop class, not globally optimized. Compatible allied personnel may share a counter; faction provenance retained.","Unrepresented committed troops are not deployed automatically or classified as casualties.","Mounted personnel require confirmed mounts at commitment; no animal ledger yet."]};
 }
 function settle(s,{battleId,eventId,day,reason,reports}){
  validate(s);let b=s.battles.find(b=>b.id===battleId);ok(b?.status==="reserved"&&typeof eventId==="string"&&eventId&&!s.events.some(e=>e.id===eventId)&&int(day)&&day>=s.day&&typeof reason==="string"&&reason.trim(),"invalid settlement");
  ok(Array.isArray(reports)&&reports.length===b.commitments.length&&new Set(reports.map(r=>r.stockId)).size===reports.length,"one report per stock required");
  let t=clone(s),ix=new Map(t.stocks.map(r=>[r.id,r]));
  for(let c of b.commitments){let r=reports.find(r=>r.stockId===c.stockId);ok(r&&r.counts&&Object.entries(r.counts).every(([k,n])=>statuses.includes(k)&&k!=="committed"&&k!=="unassessed"&&int(n)),"invalid report");let total=Object.values(r.counts).reduce((n,v)=>n+v,0);ok(total<=c.quantity,"report overdraw");let x=ix.get(c.stockId);x.counts.committed-=c.quantity;for(let [k,n] of Object.entries(r.counts))x.counts[k]+=n;x.counts.unassessed+=c.quantity-total}
  t.battles.find(b=>b.id===battleId).status="settled";t.day=day;t.events.push({id:eventId,kind:"settlement",battleId,day,reason,reports:clone(reports)});validate(t);return t
 }
 function transfer(s,{eventId,day,reason,moves}){
  validate(s);ok(typeof eventId==="string"&&eventId&&!s.events.some(e=>e.id===eventId)&&int(day)&&day>=s.day&&typeof reason==="string"&&reason.trim()&&Array.isArray(moves)&&moves.length,"invalid transfer event");
  let allowed={ready:["regrouping","wounded","captured","missing","disabled","dead"],regrouping:["ready","wounded","captured","missing","disabled","dead"],wounded:["regrouping","disabled","dead"],captured:["regrouping","wounded","disabled","dead"],missing:["regrouping","wounded","captured","disabled","dead"],unassessed:["ready","regrouping","wounded","captured","missing","disabled","dead"],disabled:["dead"],dead:[]};
  let t=clone(s),ix=new Map(t.stocks.map(r=>[r.id,r])),debits=new Map();for(let m of moves){let r=ix.get(m.stockId);ok(r&&allowed[m.from]?.includes(m.to)&&int(m.quantity)&&m.quantity>0,"invalid status transfer");let key=JSON.stringify([m.stockId,m.from]);debits.set(key,(debits.get(key)??0)+m.quantity);ok(debits.get(key)<=r.counts[m.from],"transfer overdraw")}
  for(let m of moves){let r=ix.get(m.stockId);r.counts[m.from]-=m.quantity;r.counts[m.to]+=m.quantity}t.day=day;t.events.push({id:eventId,kind:"transfer",day,reason,moves:clone(moves)});validate(t);return t
 }
 return {create,validate,reserve,allocate,settle,transfer,nominal,statuses}
}
api=buildCampaign();

return api;
})();
globalThis.EVSModules["battle_components.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Battle-scoped physical accounting. Campaign-wide availability/ownership is Step 5.
const K=globalThis.EVSModules["campaign_commitment.cjs"],C=globalThis.EVSModules["native_core.cjs"],T=globalThis.EVSModules["evs_tactical_manifest.cjs"];
const copy=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,positive=n=>nat(n)&&n>0,txt=x=>typeof x==="string"&&x.trim().length>0,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),mounted=c=>["HC","LC","CA"].includes(c.slice(1));
const statuses=["ready","regrouping","wounded","captured","missing","disabled","dead","damaged","destroyed","unassessed"];
const personKinds=["ordinary","hero","crew","administrative","marauderCrew","embedded","magic"];
const hardwareKinds=["artillery","ram","chariot"];
const domain=p=>personKinds.includes(p.kind)?"personnel":hardwareKinds.includes(p.kind)?"hardware":p.kind==="nonfield"?"nonfield":"creature";
const allowed=d=>d==="hardware"?["ready","damaged","captured","missing","destroyed","unassessed"]:d==="nonfield"?["ready","unassessed"]:["ready","regrouping","wounded","captured","missing","disabled","dead","unassessed"];
function build(ledger,campaign,battleId,scale,config,opt={}){
 K.validate(campaign);
 let reservation=campaign.battles.find(b=>b.id===battleId);ok(reservation?.status==="reserved","active ordinary reservation required");
 let tabletopOnly=opt.tabletopOnly===true;
 let a=tabletopOnly?{battleId,M:null,units:[],membership:{},reserves:reservation.commitments.map(x=>({...x}))}:K.allocate(campaign,battleId,scale),rows=[],ids=new Set(),catalog=new Map(T.catalog(ledger).map(p=>[p.id,p])),assignments=config.evsTactical?.assignments??[],packetIds=new Set(assignments.filter(x=>x.mode==="counter").map(x=>x.target)),generalIds=new Set(assignments.filter(x=>x.mode==="general").map(x=>x.target)),ordinary=new Map(campaign.stocks.map(x=>[x.id,x]));
 const mainSystem=opt.mainSystem??"LB";ok(["LB","SBG","WotR"].includes(mainSystem)&&(!tabletopOnly||mainSystem!=="LB"),"unknown main system");
 // Ensure that the campaign stock definitions still agree with the source ledger.
 let source=K.create(ledger,{assumption:"Source identity check"}),si=new Map(source.stocks.map(x=>[x.id,x]));
 for(let c of reservation.commitments){let p=ordinary.get(c.stockId),q=si.get(c.stockId);ok(q&&p.input===q.input&&p.code===q.code&&p.faction===q.faction&&p.profile===q.profile,"ordinary source mismatch")}
 ok(config.units.length===a.units.length+packetIds.size&&new Set(config.units.map(u=>u.id)).size===config.units.length&&a.units.every(u=>config.units.some(v=>v.id===u.id&&v.side===u.side&&v.code===u.code&&!v.evsAsset))&&config.units.every(u=>a.membership[u.id]||packetIds.has(u.id)),"ordinary counter membership mismatch");
 ok((config.generals??[]).every(g=>generalIds.has(g.id))&&generalIds.size===(config.generals??[]).length,"every general needs a separate source identity");
 if(tabletopOnly){ok(!config.units.length&&!(config.generals??[]).length&&assignments.every(x=>["encounter","siege","reserve"].includes(x.mode)&&(!x.system||x.system===mainSystem)),"tabletop-only special assignments must be encounter/reserve");}
 else if(config.evsTactical){
  ok(config.evsTactical.M===scale.M,"special and ordinary scale mismatch");
  globalThis.EVSModules["native_game.cjs"].withExperiment(globalThis.EVSModules["evs_tactical_rules.cjs"]).create(config);
 }else globalThis.EVSModules["native_game.cjs"].create(config);
 function add(x){ok(positive(x.quantity)&&[0,1].includes(x.side)&&!ids.has(x.id),"invalid/duplicate component "+x.id);ids.add(x.id);rows.push(x);return x}
 function ordinaryRow(m,side,scope,target,seq){
  let p=ordinary.get(m.stockId);ok(p&&positive(m.quantity),"invalid ordinary membership");
  return add({id:JSON.stringify(["ordinary",target,m.stockId,seq]),stockId:m.stockId,side,scope,target,quantity:m.quantity,faction:p.faction,profile:p.profile,code:p.code,kind:"ordinary",domain:"personnel",origin:"ordinary",sourceRows:copy(p.sourceRows)});
 }
 for(let u of a.units)for(let [i,m] of a.membership[u.id].members.entries())ordinaryRow(m,u.side,"main",u.id,i);
 for(let [i,m] of a.reserves.entries())ordinaryRow(m,m.side,tabletopOnly?"main":"reserve",null,i);
 const baseOrdinary=()=>rows.filter(x=>x.origin==="ordinary");
 const roleUsage=new Map(),usedSpecial=new Map(),usedMounts=new Map();
 function partCheck(p,side){
  let ref=catalog.get(p.id);ok(ref&&positive(p.quantity)&&p.quantity<=ref.quantity&&Object.keys(ref).filter(k=>k!=="quantity").every(k=>same(p[k],ref[k])),"special source metadata mismatch "+p.id);
  let n=(usedSpecial.get(p.id)??0)+p.quantity;usedSpecial.set(p.id,n);ok(n<=ref.quantity,"source overallocated "+p.id);return ref
 }
 function split(row,n,metadata){ok(row&&row.kind==="ordinary"&&positive(n)&&row.quantity>=n,"ordinary link overdraw");row.quantity-=n;return add({...copy(row),...metadata,quantity:n})}
 // Embedded personnel must be allocated out of the correct ordinary membership;
 // role-to-quality partition is explicit, never inferred from the source.
 const links=opt.embeddedLinks??{},escorts=opt.escortLinks??{},draft=opt.draftTeams??{};
 let seenLinks=new Set(),seenEscort=new Set(),seenDraft=new Set(),mountDeclarations=[];
 for(let x of assignments){
  let scope=x.mode==="reserve"?"reserve":tabletopOnly?"main":["encounter","siege"].includes(x.mode)?"handoff:"+x.id:"main",target=x.target??null;
  for(let [i,p] of [...x.parts,...(x.packageParts??[])].entries()){
   let ref=partCheck(p,x.side),key=JSON.stringify([x.id,p.id]);
   if(ref.includedInOrdinary){
    let ls=links[key];ok(Array.isArray(ls)&&sum(ls,l=>l.quantity)===p.quantity,"explicit embedded membership required "+key);seenLinks.add(key);
    for(let [j,l] of ls.entries()){let row=rows.find(r=>r.id===l.componentId);ok(row&&row.side===x.side&&row.faction===ref.faction&&row.profile===ref.profile&&((scope==="main"&&row.target===target&&row.scope==="main")||(scope.startsWith("handoff:")&&row.scope==="reserve")),"embedded role must link matching ordinary host/reserve");
     let source=ledger.factions.find(f=>f.faction===ref.faction)?.attachments.find(a=>("personnel:"+ref.faction+":"+(a.source??"main")+":"+a.row)===p.id);
     ok(source,"embedded source row missing");
     split(row,l.quantity,{id:JSON.stringify(["embedded",x.id,p.id,j]),kind:ref.kind,role:ref.label,roleStockId:p.id,sourceRolePool:source.pool??source.id,assignment:x.id,scope,target});
    }
    roleUsage.set(p.id,(roleUsage.get(p.id)??0)+p.quantity);
   }else if(ref.kind==="pairedMount"){
    ok(x.mode==="embedded","paired mount must be embedded");mountDeclarations.push({target,side:x.side,faction:p.faction,quantity:p.quantity,id:p.id});
   }else add({id:JSON.stringify(["special",x.id,p.id,i]),stockId:p.id,side:x.side,scope,target,assignment:x.id,quantity:p.quantity,kind:ref.kind,domain:domain(ref),faction:ref.faction,profile:ref.profile??ref.label,label:ref.label,sourceRow:ref.sourceRow,origin:"special",part:i<x.parts.length?"primary":"companion"});
  }
  if(x.escort){let ls=escorts[x.id];ok(Array.isArray(ls)&&sum(ls,l=>l.quantity)===x.escort,"explicit detached escort membership required");seenEscort.add(x.id);
   for(let [j,l] of ls.entries()){let row=rows.find(r=>r.id===l.componentId);ok(row&&row.side===x.side&&row.scope==="reserve"&&row.code==="ALI","escort must come from reserved average LI");split(row,l.quantity,{id:JSON.stringify(["escort",x.id,j]),assignment:x.id,target,scope,role:"Mûmak escort"});}
  }
  if(x.draught){let d=draft[x.id];ok(d&&txt(d.stockId)&&positive(d.quantity)&&d.quantity===x.draught&&txt(d.evidence)&&!catalog.has(d.stockId)&&!ordinary.has(d.stockId),"explicit separate draft stock required");seenDraft.add(x.id);
   add({id:JSON.stringify(["draft",x.id]),stockId:d.stockId,side:x.side,scope,target,assignment:x.id,quantity:d.quantity,domain:"creature",kind:"draft",origin:"external",faction:d.faction??x.parts[0].faction,profile:"draft horse",evidence:d.evidence});
  }
 }
 ok(Object.keys(links).every(k=>seenLinks.has(k))&&Object.keys(escorts).every(k=>seenEscort.has(k))&&Object.keys(draft).every(k=>seenDraft.has(k)),"unused membership or draft link");
 // Any unallocated special commitment remains a distinct reserve, except ordinary
 // embedded roles (already included) and mounts (paired below).
 for(let p of config.evsTactical?.audit??[]){
  let ref=catalog.get(p.stockId);ok(ref&&p.sourceQuantity===ref.quantity&&p.assigned===(usedSpecial.get(p.stockId)??0)&&p.committed<=ref.quantity&&p.unrepresented===p.committed-p.assigned,"special commitment mismatch");
  if(p.unrepresented){ok(!ref.includedInOrdinary&&ref.kind!=="pairedMount","unallocated embedded/mount commitment must be released or assigned");
   add({id:JSON.stringify(["specialReserve",ref.id]),stockId:ref.id,side:p.side,scope:"reserve",target:null,quantity:p.unrepresented,kind:ref.kind,domain:domain(ref),faction:ref.faction,profile:ref.profile??ref.label,label:ref.label,origin:"special"});}
 }
 // A secondary tabletop encounter may combine several package assignments and
 // detached ordinary participants. Detached ordinary membership must come from
 // unrepresented reserves, never an LB counter that also fights in the main battle.
 let declaredHandoffs=assignments.filter(x=>["encounter","siege"].includes(x.mode)),groups=opt.handoffGroups??{},handoffLinks=opt.handoffLinks??{};
 for(let [id,leader] of Object.entries(groups)){let x=declaredHandoffs.find(a=>a.id===id),y=declaredHandoffs.find(a=>a.id===leader);ok(!tabletopOnly&&x&&y&&x.system===y.system&&!x.parentEncounter&&!y.parentEncounter&&!groups[leader]&&id!==leader,"invalid handoff grouping");for(let row of rows.filter(r=>r.scope==="handoff:"+id))row.scope="handoff:"+leader;}
 for(let [id,ls] of Object.entries(handoffLinks)){let x=declaredHandoffs.find(a=>a.id===id);ok(!tabletopOnly&&x&&!x.parentEncounter&&!groups[id]&&Array.isArray(ls)&&ls.length,"invalid detached encounter links");
  for(let [j,l] of ls.entries()){let row=rows.find(r=>r.id===l.componentId);ok(row&&row.scope==="reserve","secondary engagement requires detached reserve membership");split(row,l.quantity,{id:JSON.stringify(["handoffOrdinary",id,j]),scope:"handoff:"+id,target:null});}
 }
 // Mounts are a separate physical row per ordinary rider component, including
 // reserves. Existing reservation explicitly confirmed readiness. Declared v50a
 // mount allocations must match rider faction and host exactly when supplied.
 let mountGroups=new Map();
 for(let r of baseOrdinary().filter(r=>r.quantity&&mounted(r.code))){
  let stockId="mounts:"+r.faction,ref=catalog.get(stockId),key=JSON.stringify([r.target,r.side,r.faction]);
  ok(ref&&reservation.commitments.find(c=>c.stockId===r.stockId)?.mountReadinessConfirmed===true,"mount readiness missing");
  let q=(usedMounts.get(stockId)??0)+r.quantity;usedMounts.set(stockId,q);ok(q<=ref.quantity,"mount stock overdraw");
  mountGroups.set(key,(mountGroups.get(key)??0)+r.quantity);
  add({id:JSON.stringify(["mount",r.id]),stockId,side:r.side,scope:r.scope,target:r.target,assignment:r.assignment??null,quantity:r.quantity,kind:"pairedMount",domain:"creature",origin:"paired",faction:r.faction,profile:r.profile,riderComponent:r.id});
 }
 for(let d of mountDeclarations)ok(mountGroups.get(JSON.stringify([d.target,d.side,d.faction]))===d.quantity,"declared mount count does not equal exact riders");
 for(let c of reservation.commitments)ok(sum(baseOrdinary().filter(r=>r.stockId===c.stockId),r=>r.quantity)===c.quantity,"ordinary commitment not conserved");
 let components=rows.filter(r=>r.quantity);
 // An external draft stock may pull several chariot counters of one side, never both sides;
 // persistent draft availability is not established by this check.
 for(let r of components.filter(r=>r.origin==="external"))ok(components.every(x=>x.stockId!==r.stockId||x.origin==="external"&&x.side===r.side&&x.faction===r.faction),"duplicate external draft stock ID");
 let scopes=[{id:"main",system:mainSystem},...assignments.filter(x=>!tabletopOnly&&["encounter","siege"].includes(x.mode)).map(x=>({id:"handoff:"+x.id,system:x.system,reason:x.reason,parent:x.parentEncounter?"handoff:"+(groups[x.parentEncounter]??x.parentEncounter):groups[x.id]?"handoff:"+groups[x.id]:null}))];
 // A broodling encounter is part of its parent engagement, not a second battle.
 for(let h of scopes.filter(x=>x.parent)){ok(scopes.some(x=>x.id===h.parent&&!x.parent&&x.system===h.system),"invalid parent scope");for(let r of components.filter(r=>r.scope===h.id))r.scope=h.parent}
 scopes=scopes.filter(x=>!x.parent);
 ok([0,1].every(side=>components.some(r=>r.side===side&&r.scope==="main")),"both sides need main-battle components");
 return {schema:"EVS-battle-components-v1",battleId,day:reservation.day,location:reservation.location,scopes,components,config:tabletopOnly?null:copy(config),specialAssignments:copy(assignments),ordinaryAllocation:copy(a),notes:["Battle-local only: draft pools are caller supplied, ordinary quality/role identity and paired mount readiness explicitly linked.","No combat state is a medical diagnosis. Other-system encounters require separate results."]};
}
// Small tabletop engagements do not need to meet LB's minimum counter count.
// Build a local, source-checked reservation without claiming campaign availability.
function buildTabletop(ledger,request,opt={}){
 ok(["SBG","WotR"].includes(request.system)&&txt(request.id)&&nat(request.day)&&txt(request.location)&&Array.isArray(request.ordinary),"invalid tabletop request");
 let s=K.create(ledger,{day:request.day,assumption:"Local tabletop scenario, no persistent availability claim"}),seen=new Set();
 for(let c of request.ordinary){let p=s.stocks.find(x=>x.id===c.stockId);ok(p&&!seen.has(c.stockId)&&positive(c.quantity)&&c.quantity<=p.counts.ready&&[0,1].includes(c.side)&&(!mounted(p.code)||c.mountReadinessConfirmed===true),"invalid local ordinary commitment");seen.add(c.stockId);p.counts.ready-=c.quantity;p.counts.committed+=c.quantity}
 s.battles.push({id:request.id,day:request.day,location:request.location,reason:"Local tabletop engagement",status:"reserved",commitments:copy(request.ordinary)});K.validate(s);
 const cfg=T.prepare(ledger,{units:[],generals:[]},{M:1,commitments:request.specialCommitments??[],allocations:request.specialAllocations??[]});
 return build(ledger,s,request.id,{M:1},cfg,{...opt,mainSystem:request.system,tabletopOnly:true});
}
function validate(m){
 ok(m?.schema==="EVS-battle-components-v1"&&txt(m.battleId)&&nat(m.day)&&Array.isArray(m.components)&&m.components.length&&Array.isArray(m.scopes)&&m.scopes.some(s=>s.id==="main"),"invalid battle manifest");
 ok(new Set(m.scopes.map(s=>s.id)).size===m.scopes.length&&m.scopes.every(s=>txt(s.id)&&["LB","WotR","SBG"].includes(s.system)),"invalid battle scopes");
 ok(new Set(m.components.map(r=>r.id)).size===m.components.length&&m.components.every(r=>txt(r.id)&&txt(r.stockId)&&positive(r.quantity)&&[0,1].includes(r.side)&&["personnel","creature","hardware","nonfield"].includes(r.domain)&&(r.scope==="reserve"||m.scopes.some(s=>s.id===r.scope))),"invalid battle components");return true;
}
function physicalTotals(m){validate(m);return Object.fromEntries(["personnel","creature","hardware","nonfield"].map(k=>[k,sum(m.components.filter(r=>r.domain===k),r=>r.quantity)]))}
api={build,buildTabletop,validate,physicalTotals,allowed,statuses};

return api;
})();
globalThis.EVSModules["battle_scenario.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Turns a campaign meeting into a full Lost Battles scenario: battlefield terrain, camps, surprise, fatigue, weather,
// who moves first, generals, and the heroes, creatures, beasts, chariots and engines present. The native rules decide
// what each of these does. Where they stand on the board, and which campaign facts trigger them, are gameplay choices,
// not historical claims; the heroes, creatures and engines follow the provisional v50a adaptation.
const T=globalThis.EVSModules["evs_tactical_manifest.cjs"],R=globalThis.EVSModules["native_troop_ratio.cjs"],C=globalThis.EVSModules["native_core.cjs"];
const WEATHER=Object.freeze({dry:{},overcast:{overcast:true},wet:{wet:true},dust:{dust:true}});
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
// A small repeatable stream of numbers, so that the same meeting always has the same battlefield.
function stream(text){let h=2166136261;for(const c of String(text))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return n=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return Math.floor(h/4294967296*n)}}
// Side 0 deploys on row 0 and fights towards row 3; side 1 the reverse. front(0,c) and front(1,c) mirror each other.
const front=(side,col)=>side===0?5+col:10+4-col,rear=side=>side===0?2:17,column=c=>[c,c+5,c+10,c+15];
// ground: {terrain, water:"river"|"stream"|null, coast:boolean}; defender: 0, 1 or null; camps: per side null, "camp" or "fortifiedCamp".
function battlefield({ground={},defender=null,camps=[null,null],seed="field"}={}){
 const r=stream(seed),map={},text=[],flank=r(2)*4,inner=1+2*r(2),put=(zs,tag)=>{for(const z of zs)map[z]=[tag]};
 switch(ground.terrain){
 case "hills":if(defender!==null){put([front(defender,2),front(defender,inner)],"hill");text.push({kind:"hill",side:defender})}else{put([front(0,inner),front(1,inner)],"hill");text.push({kind:"hill",side:null})}break;
 case "mountain":put([...column(0),...column(4)],"impassable");if(defender!==null)put([front(defender,inner)],"hill");text.push({kind:"pass",side:defender});break;
 case "forest":put([5,9,10,14,front(0,inner),front(1,inner)],"woods");text.push({kind:"woods",side:null});break;
 case "wetland":put([...column(flank),front(0,inner),front(1,inner)],"marsh");text.push({kind:"marsh",side:null});break;
 }
 // Defenders put running water in front of them: the attackers form up in it. With no defender it covers one flank.
 if(ground.water&&ground.terrain!=="mountain"){const w=ground.water;if(defender!==null)put([0,1,2,3,4].map(c=>front(1-defender,c)),w);else put(column(4-flank),w);text.push({kind:w,side:defender})}
 if(ground.coast&&ground.terrain!=="mountain"){const c=ground.terrain==="wetland"||ground.water&&defender===null?null:flank;if(c!==null){put(column(c),"shoreline");text.push({kind:"shoreline",side:null})}}
 for(const side of [0,1])if(camps[side]){map[rear(side)]=[camps[side]];text.push({kind:camps[side],side})}
 return {terrain:map,text};
}
const GRADE={V:4,A:2,L:0};
// assets: [{side, stockId, quantity, name?, draft?}] ready beside the troops. membership tells whose soldiers a counter holds.
// Returns the special request the canonical adapter checks and what stays out, with the reason.
function specials({ledger,M,units,membership={},assets=[]}){
 const rows=new Map(T.catalog(ledger).map(r=>[r.id,r])),pool=assets.map(a=>({...a,left:a.quantity,row:rows.get(a.stockId)??null})),out={units:[],generals:[],commitments:new Map(),allocations:[],draftTeams:{},skipped:[],roles:[]};
 const homes=u=>new Set((membership[u.id]?.members??[]).map(m=>m.faction)),hosted=new Map(),guards=new Set();
 const evidence="Ready with the armies in this meeting";
 const commit=(side,a,n)=>{a.left-=n;const c=out.commitments.get(a.stockId);if(c)c.quantity+=n;else out.commitments.set(a.stockId,{stockId:a.stockId,quantity:n,side,locationEvidence:evidence,mobilizationConfirmed:true});return {stockId:a.stockId,quantity:n}};
 const skip=(a,n,reason)=>{if(n>0)out.skipped.push({side:a.side,stockId:a.stockId,name:a.name??a.row?.label??a.stockId,quantity:n,reason})};
 const role=(x)=>out.roles.push(x);
 for(const side of [0,1]){
  const mine=pool.filter(a=>a.side===side),own=units.filter(u=>u.side===side),kind=k=>mine.filter(a=>a.row?.kind===k&&a.left>0);let serial=0;const id=k=>side+"-"+k+"-"+(++serial);
  // The best counter to stand beside: the same people first, then the better troops, spread out before doubling up.
  const host=(faction,fits,busy=hosted)=>own.filter(fits).map(u=>({u,score:(faction&&homes(u).has(faction)?8:0)+GRADE[u.code[0]]+(C.type(u)==="HI"?1:0)-6*(busy===guards?(guards.has(u.id)?99:0):hosted.get(u.id)??0)})).sort((a,b)=>b.score-a.score||a.u.id.localeCompare(b.u.id))[0]?.u??null;
  const stand=u=>hosted.set(u.id,(hosted.get(u.id)??0)+1),foot=u=>C.type(u)==="HI",any=()=>true;
  // Up to two generals (the rule), the ablest first. Other heroes fight beside a counter.
  const heroes=kind("hero"),able=heroes.filter(a=>a.row.generalCode).sort((a,b)=>C.generalValue({code:b.row.generalCode})-C.generalValue({code:a.row.generalCode})||a.stockId.localeCompare(b.stockId));
  for(const a of able.slice(0,2)){
   const code=a.row.generalCode,g=id("general"),leader=code[1]==="L",guard=leader?host(a.row.faction,u=>C.moveAllowance(u)===2||foot(u),guards):null;if(leader&&!guard){skip(a,1,"no formed troops for a guard");continue}
   const by=guard??host(a.row.faction,foot)??host(a.row.faction,any);if(!by)continue;if(guard)guards.add(guard.id);stand(by);
   out.generals.push({id:g,side,code,zone:null,...(guard?{guardId:guard.id}:{})});
   out.allocations.push({id:id("command"),side,mode:"general",target:g,parts:[commit(side,a,1)],...(a.row.magic?{magicHost:by.id}:{heroicHost:by.id})});role({side,kind:"general",id:g,code,name:a.name??a.row.label,host:by.id,guard:guard?.id??null,magic:!!a.row.magic});
  }
  for(const a of heroes)while(a.left>0){const by=host(a.row.faction,any);if(!by)break;stand(by);const x=id("hero");out.allocations.push({id:x,side,mode:"support",target:by.id,parts:[commit(side,a,1)]});role({side,kind:"hero",id:x,name:a.name??a.row.label,host:by.id,magic:!!a.row.magic})}
  // Draw n from the lots of one kind; crews come from the pool that serves each engine or beast.
  const draw=(list,n)=>{const parts=[];for(const a of list){const q=Math.min(n,a.left);if(q>0){parts.push([a,q]);n-=q}if(!n)break}return n?null:parts};
  const crewFor=parts=>{const need=new Map();for(const [a,q] of parts){const k=JSON.stringify([a.row.faction,a.row.kind==="mumak"?"mumcrew":a.row.sourceRow]);need.set(k,(need.get(k)??0)+q*a.row.crewPer)}
   const got=[];for(const [k,n] of need){const [f,s]=JSON.parse(k),p=draw(kind("crew").filter(c=>c.row.faction===f&&(s==="mumcrew"?c.row.profile==="mumcrew":c.row.sourceRow===s)),n);if(!p)return null;got.push(...p)}return got};
  const put=ps=>{const by=new Map();for(const [a,q] of ps){const p=commit(side,a,q),old=by.get(p.stockId);if(old)old.quantity+=q;else by.set(p.stockId,p)}return [...by.values()]};
  // A counter of its own when there are enough of them for this battle's scale.
  function counters(k,code,nominal,most,extra=()=>({})){
   const list=kind(k);let n=Math.floor(nominal*.8+1e-9)>0?Math.min(most,Math.round(sum(list,a=>a.left)/nominal)):0;const total=Math.min(sum(list,a=>a.left),Math.floor(n*nominal*1.2+1e-9));if(n<1||total/n<nominal*.8-1e-9)return 0;
   for(let i=0;i<n;i++){const q=Math.floor(total/n)+(i<total%n?1:0),parts=draw(kind(k),q),more=parts&&extra(parts,q);if(!parts||!more)return i;const u=side+":"+k+":"+(i+1),x=id(k);
    out.units.push({id:u,code,side,zone:null,facing:null});out.allocations.push({id:x,side,mode:"counter",target:u,parts:put(parts),...more.fields?.(x)});role({side,kind:k,id:x,unit:u,quantity:q,name:parts[0][0].name??parts[0][0].row.label})}
   return n;
  }
  // Too few for a counter: they help the counter they stand with, up to four times in a battle.
  function support(k,list,per,fits,most,extra=()=>({})){
   const q=sum(list,a=>a.left),charges=per===null?q:Math.floor(4*q/(per*M));if(charges<1)return;const hosts=own.filter(fits).length,n=Math.min(most,hosts,Math.ceil(charges/4),q);if(!n)return;
   for(let i=0;i<n;i++){const amount=Math.floor(q/n)+(i<q%n?1:0),parts=draw(list.filter(a=>a.left>0),amount),more=parts&&extra(parts,amount);if(!parts||!more)return;const by=host(parts[0][0].row.faction,fits),x=id(k);stand(by);
    out.allocations.push({id:x,side,mode:"support",target:by.id,parts:put(parts),...more.fields?.(x)});role({side,kind:k,id:x,quantity:amount,host:by.id,name:parts[0][0].name??parts[0][0].row.label})}
  }
  const engine=trolls=>(parts,q)=>{const crew=crewFor(parts),t=trolls?draw(kind("giant").filter(a=>a.row.profile==="troll"),q):[];if(!crew||!t)return null;return {fields:()=>({crewParts:put(crew),crewConfirmed:sum(crew,x=>x[1]),crewEvidence:evidence,...(trolls?{trollParts:put(t)}:{})})}};
  // Catapults first, because each needs a troll of its own.
  support("artillery",kind("artillery").filter(a=>a.row.requiresTroll),T.effects.artillery.perM,foot,2,engine(true));
  support("artillery",kind("artillery").filter(a=>!a.row.requiresTroll),T.effects.artillery.perM,foot,3,engine(false));
  counters("mumak","IEL",R.ratio("IEL",M,{allowExtrapolation:true,escorted:false}).elephants,6,parts=>{const crew=crewFor(parts);return crew&&{fields:()=>({crewParts:put(crew),crewConfirmed:sum(crew,x=>x[1]),crewEvidence:evidence})}});
  counters("chariot","ACH",R.ratio("ACH",M,{allowExtrapolation:true,horsesPerVehicle:2}).chariots,12,(parts,q)=>{const crew=crewFor(parts),d=mine.find(a=>a.draft&&a.left>=2*q);return crew&&d&&{fields:x=>{d.left-=2*q;out.draftTeams[x]={stockId:d.stockId,quantity:2*q,faction:d.draft,evidence};return {crewParts:put(crew),crewConfirmed:sum(crew,y=>y[1]),crewEvidence:evidence,horsesPerVehicle:2,draughtConfirmed:2*q,draughtEvidence:evidence}}}});
  for(const [k,code,fits] of [["giant","AHI",foot],["beast","ALC",any]]){counters(k,code,T.effects[k].perM*M,6,()=>({fields:()=>({})}));support(k,kind(k),T.effects[k].perM,fits,2,()=>({fields:()=>({})}))}
  for(const k of ["unique","dragon","magicDragon","flyer","swarm","eliteBeast"])support(k,kind(k),T.effects[k].perM,any,2,()=>({fields:()=>({})}));
  for(const a of mine)if(a.left>0&&!a.draft&&a.row?.kind!=="crew")skip(a,a.left,["ram","marauder"].includes(a.row?.kind)?"has no part in an open Lost Battles field":a.row?.kind==="hero"?"no counter to stand with":["mumak","chariot"].includes(a.row?.kind)?"too few for a counter at this scale, or no crew":"too few to matter at this scale, or no crew");
 }
 return {units:out.units,generals:out.generals,specialRequest:out.allocations.length?{M,commitments:[...out.commitments.values()],allocations:out.allocations,maxDistortion:.2}:null,options:Object.keys(out.draftTeams).length?{draftTeams:out.draftTeams}:{},skipped:out.skipped,roles:out.roles};
}
// sides: [{aware, stance, tired, camp}]. An army standing its ground, or holding the place, against one that comes at it is the defender.
function conditions({sides,holder=null,walls=false}){
 const held=walls&&holder!==null,surprised=[0,1].map(i=>!held&&sides[i].aware===false&&sides[1-i].aware!==false),offensive=i=>sides[i].stance==="offensive";
 let defender=held?holder:surprised[0]||surprised[1]?null:offensive(0)!==offensive(1)?(offensive(0)?1:0):holder;
 return {surprised,fatigued:sides.map(x=>!!x.tired),defender,first:surprised[0]?1:surprised[1]?0:defender!==null?1-defender:null};
}
function plan({ledger,M,units,membership,assets,ground,sides,holder=null,walls=false,seed,weather="dry",first=null,terrain=true,AL=4}){
 if(!WEATHER[weather])throw Error("unknown weather");const c=conditions({sides,holder,walls}),f=battlefield({ground:terrain?ground:{},defender:c.defender,camps:terrain?sides.map(x=>x.camp??null):[null,null],seed}),x=specials({ledger,M,units,membership,assets});
 const lead=first??c.first??stream(seed+"|first")(2);
 return {config:{startTurn:1,AL,order:[lead,1-lead],terrain:f.terrain,surprised:c.surprised,fatigued:c.fatigued,...WEATHER[weather],units:[...units,...x.units],...(x.generals.length?{generals:x.generals}:{})},
  specialRequest:x.specialRequest,options:x.options,skipped:x.skipped,roles:x.roles,scene:{ground:f.text,defender:c.defender,surprised:c.surprised,fatigued:c.fatigued,first:lead,weather}};
}
// What became of heroes, creatures, beasts, engines and their crews: they share the fate of the counter they fought in or
// beside, at the same estimated rates as the soldiers. A general the rules killed is dead; Sauron's spirit gathers again.
function fates(manifest,state,policy){
 const status=new Map(state.units.map(u=>[u.id,u.status])),general=new Map(state.generals.map(g=>[g.id,g])),B=globalThis.EVSModules["battle_components.cjs"],byId=new Map((manifest.specialAssignments??[]).map(a=>[a.id,a])),out=[];
 for(const c of manifest.components){
  if(c.scope!=="main"||c.origin!=="special"&&c.kind!=="draft"&&c.role!=="Mûmak escort")continue;const a=byId.get(c.assignment),g=a?.mode==="general"?general.get(a.target):null;let k=g?status.get(g.guardId??a.magicHost??a.heroicHost):status.get(c.target);k??="fresh";
  let counts;
  if(c.kind==="hero"){const broke=["routed","shattered"].includes(k)||g&&g.status!=="active";counts=g?.status==="killed"&&c.label!=="Sauron"?{dead:c.quantity}:g?.status==="killed"||broke?{regrouping:c.quantity}:{ready:c.quantity}}
  else{const rate=(policy.ratesBySide?.[c.side]??policy.rates)[k],dead=Math.round(c.quantity*((rate.dead??0)+(c.domain==="hardware"?rate.missing??0:0))),lost=c.domain==="hardware"?"destroyed":"dead";counts=dead?{[lost]:dead,...(c.quantity>dead?{ready:c.quantity-dead}:{})}:{ready:c.quantity}}
  if(!Object.keys(counts).every(x=>B.allowed(c.domain).includes(x)))throw Error("unsupported fate for "+c.id);
  out.push({componentId:c.id,counts,evidence:"Shared the fate of its counter ("+k+")"});
 }
 return out;
}
api={WEATHER,battlefield,specials,conditions,plan,fates};

return api;
})();
globalThis.EVSModules["tabletop_roster.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Source-backed physical roster conversion; formation legality remains a tabletop decision.
const B=globalThis.EVSModules["battle_components.cjs"];
const ok=(v,m)=>{if(!v)throw Error(m)},pos=n=>Number.isSafeInteger(n)&&n>0,txt=x=>typeof x==="string"&&x.trim().length>0,copy=x=>JSON.parse(JSON.stringify(x)),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
function parse(csv){
 let rows=[],row=[],field="",quoted=false;
 for(let i=0;i<csv.length;i++){let c=csv[i];if(c==='"'){if(quoted&&csv[i+1]==='"'){field+='"';i++}else quoted=!quoted;}else if(c===","&&!quoted){row.push(field);field=""}else if(c==="\n"&&!quoted){row.push(field.replace(/\r$/,""));rows.push(row);row=[];field=""}else field+=c}
 if(field||row.length){row.push(field.replace(/\r$/,""));rows.push(row)}ok(!quoted&&rows.length>1,"invalid CSV");
 let head=rows.shift();return rows.map((r,i)=>{ok(r.length===head.length,"CSV field mismatch "+(i+2));return {line:i+2,...Object.fromEntries(head.map((h,j)=>[h,r[j]]))}})
}
function references(files){
 let out=[];
 for(let [table,csv] of Object.entries(files)){let rows=parse(csv);
  for(let r of rows){let ref={table,line:r.line};
   if(table==="SBG"){
    let n=Number(r.Quantity);if(!pos(n))continue;
    let count={personnel:Number(r["Personnel accounted"])/n,creature:Number(r["Animals accounted"])/n,hardware:(Number(r["Engines accounted"])+Number(r["Vehicles accounted"]))/n};
    out.push({...ref,system:"SBG",faction:r.Faction,pool:r["Original pool ID"],role:r["Model role"],profile:r["SBG profile"],options:r["Purchased options"],unit:r["Valuation unit"],maxItems:n,dimensions:count,points:Number(r["Unit points"]),priced:r.Status==="priced",notes:r.Notes});
   }else if(table==="WotR"){
    let unit=r["Valuation unit"],size=Number(r["Models per company or item"]),maxItems=Number(r["Companies or items"]);if(unit==="premium"||!pos(size)||!pos(maxItems))continue;
    let primaryDomain=["foot","mounted","hero","support personnel"].includes(unit)?"personnel":["engine","chariot"].includes(unit)?"hardware":"creature";
    out.push({...ref,system:"WotR",faction:r.Faction,pool:r["WotR ID"],profile:r["Printed profile or analogue"],host:r.Battlehost,unit,size,maxItems,primaryDomain,points:Number(r["Price each"]),priced:true,notes:r.Notes});
   }else if(table==="SBGIndependent"){
    let n=Number(r.Quantity);if(!pos(n))continue;out.push({...ref,system:"SBG",faction:r.Region,pool:r.Asset,profile:r["SBG profile"],options:r.Options,unit:r.Unit,maxItems:n,dimensions:{personnel:0,creature:1,hardware:0},points:Number(r["Unit points"]),priced:r.Status==="priced",notes:r.Notes,independent:true});
   }else if(table==="WotRIndependent"){
    let size=Number(r["Models per item (0 if no price)"]),maxItems=Number(r["Companies or items"]);if(!pos(size)||!pos(maxItems))continue;
    out.push({...ref,system:"WotR",faction:r.Region,pool:r.Asset,profile:r.Asset,unit:"independent item",size,maxItems,primaryDomain:"creature",points:Number(r["Price each"]),priced:true,notes:r.Notes,independent:true});
   }else throw Error("unknown reference table "+table)
  }
 }
 return out;
}
const match=(r,x)=>r.faction===x.faction&&(r.pool===x.profile||r.pool===x.label||r.system==="SBG"&&x.roleStockId&&r.pool===x.sourceRolePool)&&(!r.independent||x.stockId.startsWith("independent:"));
const roleMatch=(role,refRole)=>role===refRole||role==="Royal Shieldbearers (WotR)"&&refRole==="Separate royal Shieldbearers";
function options(manifest,scope,refs){B.validate(manifest);let system=manifest.scopes.find(s=>s.id===scope)?.system;ok(["SBG","WotR"].includes(system),"tabletop scope required");return manifest.components.filter(x=>x.scope===scope).map(x=>({componentId:x.id,quantity:x.quantity,kind:x.kind,profile:x.profile,choices:refs.filter(r=>r.system===system&&match(r,x)).map(r=>({table:r.table,line:r.line,profile:r.profile,role:r.role??null,options:r.options??null,unit:r.unit,itemsAvailable:r.maxItems,points:r.priced?r.points:null,companySize:r.size??1}))}))}
function pack(manifest,scope,refs,plan){
 B.validate(manifest);let system=manifest.scopes.find(s=>s.id===scope)?.system;ok(["SBG","WotR"].includes(system)&&Array.isArray(plan),"invalid tabletop scope/plan");
 let components=manifest.components.filter(x=>x.scope===scope),index=new Map(components.map(x=>[x.id,x])),remaining=new Map(components.map(x=>[x.id,x.quantity])),refUsage=new Map(),ids=new Set(),lines=[];
 for(let g of plan){
  ok(txt(g.id)&&!ids.has(g.id)&&pos(g.items)&&Array.isArray(g.members)&&g.members.length&&new Set(g.members.map(x=>x.componentId)).size===g.members.length,"invalid roster group");ids.add(g.id);
  let members=g.members.map(p=>{let x=index.get(p.componentId);ok(x&&pos(p.quantity)&&remaining.get(x.id)>=p.quantity,"roster member overdraw or wrong scope");remaining.set(x.id,remaining.get(x.id)-p.quantity);return {...x,quantity:p.quantity,componentId:x.id}});
  let side=members[0].side;ok(members.every(x=>x.side===side),"mixed enemy roster group");
  let dims=Object.fromEntries(["personnel","creature","hardware","nonfield"].map(k=>[k,sum(members.filter(x=>x.domain===k),x=>x.quantity)])),ref;
  if(g.reference){
   ref=refs.find(x=>x.table===g.reference.table&&x.line===g.reference.line&&x.system===system);ok(ref,"unknown reference row");
   let key=ref.table+":"+ref.line,n=(refUsage.get(key)??0)+g.items;ok(n<=ref.maxItems,"reference role/item capacity exceeded");refUsage.set(key,n);
   let primary=members.filter(x=>match(ref,x)&&x.kind!=="pairedMount"&&x.kind!=="draft");
   ok(primary.length>0,"no source-compatible principal component");
   // A role/quality split was not established by the inventory valuation. Selecting
   // a role is explicit; known linked specialists must match that role.
   if(system==="SBG"){
    ok(ref.priced,"unpriced source row requires manual support record");
    ok(primary.every(x=>!x.role||roleMatch(x.role,ref.role)||x.role==="Mûmak escort"&&!/Captain|Banner bearer|Musician|Shaman|Stormcaller/i.test(ref.role)),"known role does not match SBG profile");
    if(primary.some(x=>x.kind==="ordinary"&&!x.role))ok(txt(g.roleEvidence),"explicit ordinary role/equipment selection required");
    ok(Object.entries(ref.dimensions).every(([k,v])=>Number.isSafeInteger(v*g.items)&&dims[k]===v*g.items)&&dims.nonfield===0,"SBG physical package dimensions mismatch");
   }else{
    let main=primary.filter(x=>x.domain===ref.primaryDomain);
    ok(sum(main,x=>x.quantity)===ref.size*g.items,"WotR incomplete company/item");
    if(ref.unit==="mounted")ok(dims.creature===g.items*ref.size&&dims.personnel===g.items*ref.size&&dims.hardware===0,"mounted company must contain matching mounts");
    if(ref.unit==="foot")ok(dims.personnel===g.items*ref.size&&dims.creature===0&&dims.hardware===0,"foot company physical mismatch");
    if(["engine","chariot","animal"].includes(ref.unit)){
     let assignments=new Set(main.filter(x=>x.part==="primary").map(x=>x.assignment));
     for(let id of assignments){let a=manifest.specialAssignments.find(x=>x.id===id);ok(a,"missing special package assignment");
      let selected=main.filter(x=>x.assignment===id&&x.part==="primary"),q=sum(selected,x=>x.quantity),companions=members.filter(x=>x.assignment===id&&x.part==="companion");
      for(let x of selected){let p=a.parts.find(p=>p.id===x.stockId);if(p.crewPer){
       let expected=sum(selected.filter(y=>y.faction===x.faction&&(p.kind==="mumak"||y.sourceRow===x.sourceRow)),y=>y.quantity*p.crewPer);
       let actual=sum(companions.filter(y=>y.kind==="crew"&&y.faction===x.faction&&(p.kind==="mumak"?y.profile==="mumcrew":y.sourceRow===x.sourceRow)),y=>y.quantity);
       ok(actual===expected,"incomplete WotR source-matched crew package");
      }}
      let trolls=sum(selected.filter(x=>a.parts.some(p=>p.id===x.stockId&&p.requiresTroll)),x=>x.quantity);
      if(trolls)ok(sum(companions.filter(x=>x.kind==="giant"),x=>x.quantity)===trolls,"missing WotR catapult Troll operators");
      if(a.draught)ok(sum(members.filter(x=>x.assignment===id&&x.kind==="draft"),x=>x.quantity)===q*a.draught/a.quantity,"missing WotR draft teams");
     }
    }
    if(main.some(x=>x.kind==="embedded"||x.kind==="magic"))ok(txt(g.roleEvidence),"explicit WotR command/role representation required");
    // WotR points are base-company/item only; role upgrades and battlehost legality not inferred.
   }
   let principalAssignments=new Set(primary.map(x=>x.assignment).filter(Boolean));
   for(let x of members.filter(x=>!primary.includes(x))){
    let paired=x.kind==="pairedMount"&&primary.some(y=>y.componentId===x.riderComponent);
    let companion=x.assignment&&principalAssignments.has(x.assignment)&&["crew","draft","giant","marauderCrew","mount"].includes(x.kind);
    let herald=system==="SBG"&&ref.unit==="three-person package"&&x.domain==="personnel"&&x.faction===ref.faction&&/shieldbearer/i.test(x.profile+" "+(x.role??""));
    ok(paired||companion||herald,"unrelated component in source-backed package");
   }
   for(let x of members.filter(x=>x.kind==="pairedMount"))ok(members.some(y=>y.componentId===x.riderComponent&&y.quantity===x.quantity),"mount/rider quantity mismatch in roster group");
  }else{
   ok(txt(g.profile)&&txt(g.reason)&&Array.isArray(g.perItem)&&g.perItem.length&&new Set(g.perItem.map(x=>x.componentId)).size===g.perItem.length,"manual profile requires explicit per-item recipe and provenance");
   ok(g.perItem.length===members.length&&g.perItem.every(x=>pos(x.quantity)&&members.some(y=>y.componentId===x.componentId&&y.quantity===g.items*x.quantity)),"manual recipe mismatch");
  }
  // Manual/unpriced support groups may separately track non-fighting retained mounts; they are not extra riders or priced fighting units.
  lines.push({id:g.id,side,items:g.items,profile:ref?.profile??g.profile,options:ref?.options??g.options??null,reference:g.reference??null,points:ref?ref.points*g.items:null,pointScope:ref?(system==="WotR"?"base only; upgrades/hosts excluded":"reference valuation"):"manual/unpriced",roleEvidence:g.roleEvidence??null,reason:g.reason??null,members:members.map(x=>({componentId:x.componentId,quantity:x.quantity})),dimensions:dims});
 }
 let residuals=components.filter(x=>remaining.get(x.id)>0).map(x=>({componentId:x.id,quantity:remaining.get(x.id)}));
 return {schema:"EVS-tabletop-roster-v1",battleId:manifest.battleId,scope,system,lines,residuals,points: [0,1].map(i=>({side:i,known:sum(lines.filter(x=>x.side===i&&x.points!==null),x=>x.points),unpricedGroups:lines.filter(x=>x.side===i&&x.points===null).length})),notes:["Explicit physical roster, not certified army-list, formation, warband or equipment legality. No extra campaign models created.","Unrepresented residuals retain their identity and need explicit assessment. WotR base values exclude upgrade and battlehost premiums."]};
}
function validate(manifest,roster){
 B.validate(manifest);ok(roster?.schema==="EVS-tabletop-roster-v1"&&roster.battleId===manifest.battleId&&manifest.scopes.some(s=>s.id===roster.scope&&s.system===roster.system)&&["SBG","WotR"].includes(roster.system),"roster scope mismatch");
 let rows=manifest.components.filter(r=>r.scope===roster.scope),used=new Map(),index=new Map(rows.map(x=>[x.id,x])),ids=new Set();
 function take(x,side){let r=index.get(x.componentId);ok(r&&pos(x.quantity)&&(side===undefined||r.side===side),"roster component mismatch");let q=(used.get(r.id)??0)+x.quantity;ok(q<=r.quantity,"roster overdraw");used.set(r.id,q)}
 for(let l of roster.lines){ok(txt(l.id)&&!ids.has(l.id)&&pos(l.items)&&[0,1].includes(l.side)&&l.members.length&&new Set(l.members.map(p=>p.componentId)).size===l.members.length,"invalid roster line");ids.add(l.id);for(let p of l.members)take(p,l.side);let dims=Object.fromEntries(["personnel","creature","hardware","nonfield"].map(k=>[k,sum(l.members.filter(p=>index.get(p.componentId).domain===k),p=>p.quantity)]));ok(JSON.stringify(dims)===JSON.stringify(l.dimensions),"roster physical dimensions changed")}
 ok(new Set(roster.residuals.map(p=>p.componentId)).size===roster.residuals.length,"duplicate roster residual");
 for(let p of roster.residuals)take(p);ok(rows.every(r=>used.get(r.id)===r.quantity),"roster not conserved");return true;
}
api={parse,references,options,pack,validate,roleMatch};

return api;
})();
globalThis.EVSModules["tabletop_packet.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Tabletop setup packets (roadmap P14). Turns a validated physical battle manifest plus its
// packed SBG/WotR roster (tabletop_roster.pack) or its native LB counter allocation into one
// printable / exportable packet per scope. The campaign roster stays 1:1; the table scale is an
// explicit gameplay parameter applied to the packet only. No profiles, prices or rules text are
// invented or copied: every line carries the source reference row it came from, unpriced and
// unrepresented troops are listed with the reason they are off the table.
const plural=u=>u==="company"?"companies":u+"s",ok=(v,m)=>{if(!v)throw Error(m)},sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),pos=n=>Number.isSafeInteger(n)&&n>0;

// Largest-remainder apportionment of a side's on-table count (round(items/scale)) across its lines,
// ties broken by line order. With keepEveryProfile a line that would vanish keeps one figure, so a
// lone hero or engine is never dropped.
function apportion(lines,scale,keepEveryProfile){
 const exact=lines.map(l=>l.items/scale),table=exact.map(Math.floor);
 let left=Math.round(sum(exact,x=>x))-sum(table,x=>x);
 const order=lines.map((l,i)=>i).sort((a,b)=>(exact[b]-table[b])-(exact[a]-table[a])||a-b);
 for(const i of order){if(left<=0)break;if(exact[i]>table[i]){table[i]++;left--}}
 // A kept profile that rounds to nothing gets one figure on top, rather than taking a seat from another line.
 return keepEveryProfile?table.map(n=>Math.max(1,n)):table;
}
function describe(manifest,componentId){const c=manifest.components.find(x=>x.id===componentId);return c?{profile:c.profile,faction:c.faction,kind:c.kind,domain:c.domain,side:c.side}:{profile:componentId,faction:null,kind:null,domain:null,side:null}}

function tabletopSides(manifest,roster,scale,keepEveryProfile){
 return [0,1].map(side=>{
  const raw=roster.lines.filter(l=>l.side===side),grouped=new Map();
  for(const l of raw){const key=l.profile+"|"+(l.options??"")+"|"+(l.reference?l.reference.table+":"+l.reference.line:"manual");
   const g=grouped.get(key)??{profile:l.profile,options:l.options??null,reference:l.reference??null,pointScope:l.pointScope,items:0,points:l.points===null?null:0,lineIds:[],personnel:0,creatures:0,hardware:0};
   g.items+=l.items;g.points=g.points===null||l.points===null?null:g.points+l.points;g.lineIds.push(l.id);g.personnel+=l.dimensions.personnel;g.creatures+=l.dimensions.creature;g.hardware+=l.dimensions.hardware;grouped.set(key,g)}
  const lines=[...grouped.values()],table=apportion(lines,scale,keepEveryProfile);
  const out=lines.map((l,i)=>({...l,unitPoints:l.points===null?null:l.points/l.items,tableItems:table[i],tablePoints:l.points===null?null:Math.round(l.points/l.items*table[i]),exactShare:+(l.items/scale).toFixed(3)}));
  const residuals=roster.residuals.map(r=>({...describe(manifest,r.componentId),componentId:r.componentId,quantity:r.quantity})).filter(r=>r.side===side).map(r=>({...r,reason:"not packed into a whole priced "+(roster.system==="SBG"?"model":"company")+"; referee ruling needed"}));
  return {side,lines:out,totals:{campaignItems:sum(out,l=>l.items),tableItems:sum(out,l=>l.tableItems),knownPoints:sum(out.filter(l=>l.points!==null),l=>l.points),tablePoints:sum(out.filter(l=>l.tablePoints!==null),l=>l.tablePoints),unpricedLines:out.filter(l=>l.points===null).length,personnel:sum(out,l=>l.personnel),creatures:sum(out,l=>l.creatures),hardware:sum(out,l=>l.hardware),residualTroops:sum(residuals,r=>r.quantity)},residuals};
 });
}
// Smallest whole scale whose larger side fits within the points target. One scale for both
// sides, so the campaign's force ratio survives the trip to the table.
function scaleForPoints(manifest,roster,targetPoints,keepEveryProfile=true){
 ok(pos(targetPoints),"target points must be a positive whole number");
 const fits=k=>Math.max(...tabletopSides(manifest,roster,k,keepEveryProfile).map(s=>s.totals.tablePoints))<=targetPoints;
 const maxItems=Math.max(1,...[0,1].map(i=>sum(roster.lines.filter(l=>l.side===i),l=>l.items)));
 if(fits(1))return 1;
 let lo=1,hi=maxItems;if(!fits(hi))return hi; // even one item per profile exceeds the target; report rather than invent
 while(hi-lo>1){const mid=Math.floor((lo+hi)/2);if(fits(mid))hi=mid;else lo=mid}
 return hi;
}
function tabletop(manifest,roster,opt={}){
 ok(roster&&["SBG","WotR"].includes(roster.system)&&roster.battleId===manifest.battleId,"packed SBG/WotR roster for this battle required");
 const keep=opt.keepEveryProfile!==false;
 const scale=opt.targetPoints?scaleForPoints(manifest,roster,opt.targetPoints,keep):(opt.scale??1);
 ok(pos(scale),"table scale must be a positive whole number");
 const sides=tabletopSides(manifest,roster,scale,keep),unit=roster.system==="SBG"?"model":"company";
 // An impossible target is reported, never claimed: even the smallest table (one per profile) may exceed it.
 const largest=Math.max(...sides.map(s=>s.totals.tablePoints)),targetFits=opt.targetPoints?largest<=opt.targetPoints:null;
 const notes=[
  "Table scale 1:"+scale+" (1 "+unit+" on the table per "+scale+" campaign "+plural(unit)+"); a gameplay parameter for this packet only. The campaign roster stays 1:1: record outcomes against campaign lines, not scaled counts.",
  "On-table counts use largest-remainder rounding per side"+(keep?", at least one per profile":"")+"; points scale with the counts.",
  ...(opt.targetPoints?[targetFits?"Scale chosen as the smallest whole scale keeping the larger side within "+opt.targetPoints+" points; both sides share it so the campaign force ratio is kept.":"The "+opt.targetPoints+"-point target cannot be met: at the largest useful scale (1:"+scale+") the larger side is still "+largest+" points, "+(largest-opt.targetPoints)+" over"+(keep?", because every profile keeps at least one "+unit+". Raise the target, or allow profiles to drop out (keepEveryProfile false)":"")+". No cheaper units are invented."]:[]),
  ...(roster.system==="WotR"?["WotR values are base company/item points only; upgrades, formations and battlehost premiums are not included."]:[]),
  "Profiles and points come from the project's reference tables (see each line's source row). Use your own rulebooks for statlines and special rules.",
  ...roster.notes
 ];
 return {schema:"EVS-tabletop-packet-v1",battleId:manifest.battleId,scope:roster.scope,system:roster.system,day:manifest.day,location:manifest.location,context:opt.context??null,scale,targetPoints:opt.targetPoints??null,targetFits,...(targetFits===false?{targetOverage:largest-opt.targetPoints,smallestTablePoints:largest}:{}),unit,sides,notes};
}
// Native LB packet: the counters already placed by the campaign allocation, at scale M.
function lb(manifest,opt={}){
 const main=manifest.scopes.find(s=>s.id==="main");ok(main?.system==="LB"&&manifest.config,"LB main scope with native counter configuration required");
 const a=manifest.ordinaryAllocation??{},members=a.membership??{},M=a.M??null;
 const sides=[0,1].map(side=>{
  const units=manifest.config.units.filter(u=>u.side===side),byCode=new Map();
  for(const u of units){const g=byCode.get(u.code)??{code:u.code,counters:0,personnel:0,placed:0,ids:[]};g.counters++;g.personnel+=members[u.id]?.capacity??0;if(u.zone!==null&&u.zone!==undefined)g.placed++;g.ids.push(u.id);byCode.set(u.code,g)}
  const generals=(manifest.config.generals??[]).filter(g=>g.side===side).map(g=>({id:g.id,code:g.code??null,zone:g.zone??null}));
  const unrepresented=(a.audit??[]).filter(r=>r.side===side&&r.unrepresented>0).map(r=>({code:r.code,committed:r.committed,unrepresented:r.unrepresented,reason:"rounding below one counter at this scale"}));
  const reserves=manifest.components.filter(c=>c.scope==="reserve"&&c.side===side).map(c=>({profile:c.profile,faction:c.faction,kind:c.kind,quantity:c.quantity}));
  return {side,counters:[...byCode.values()].sort((x,y)=>x.code.localeCompare(y.code)),generals,totals:{counters:units.length,personnel:sum([...byCode.values()],g=>g.personnel),generals:generals.length,unrepresented:sum(unrepresented,r=>r.unrepresented)},unrepresented,reserves};
 });
 return {schema:"EVS-tabletop-packet-v1",battleId:manifest.battleId,scope:"main",system:"LB",day:manifest.day,location:manifest.location,context:opt.context??null,scale:M,unit:"counter",sides,
  notes:["Lost Battles counters at M = "+M+" personnel per nominal counter strength (campaign allocation). Placement zones are shown where already set.",...(a.extrapolated?["Scale extrapolated beyond the source game's range (M > 8)."]:[]),...(a.notes??[])]};
}
function packet(manifest,roster,opt={}){return manifest.scopes.find(s=>s.id===(roster?.scope??"main"))?.system==="LB"?lb(manifest,opt):tabletop(manifest,roster,opt)}

const esc=x=>String(x??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]),fmt=n=>n===null||n===undefined?"—":Number(n).toLocaleString("en-US");
function sideName(p,i){return p.context?.sides?.[i]??("Side "+i)}
function html(p){
 const head="<!doctype html><meta charset=utf-8><title>"+esc(p.battleId)+" · "+esc(p.system)+" setup</title><style>body{font:13px system-ui,sans-serif;margin:24px;color:#111}h1{font-size:19px;margin:0 0 4px}h2{font-size:15px;margin:18px 0 6px}table{border-collapse:collapse;width:100%;margin-bottom:10px}th,td{border:1px solid #999;padding:3px 6px;text-align:left;vertical-align:top}.n{text-align:right}tfoot td{font-weight:700}.meta,.note{color:#444}.warn{color:#8a2b0b}@media print{h2{break-after:avoid}table{break-inside:auto}}</style>";
 const ctx=p.context??{},meta=[["Battle",p.battleId],["System",p.system],["Location (hex)",p.location],["Campaign day",p.day],...(ctx.date?[["Date",ctx.date]]:[]),...(ctx.terrain?[["Terrain",ctx.terrain]]:[]),...(ctx.encounter?[["Encounter",ctx.encounter]]:[]),["Scale",p.system==="LB"?"M = "+p.scale:"1:"+p.scale+(p.targetPoints?(p.targetFits===false?" (cannot fit "+p.targetPoints+" pts: smallest table "+p.smallestTablePoints+" pts)":" (fits "+p.targetPoints+" pts)"):"")]];
 let body="<h1>"+esc(p.system)+" setup · "+esc(p.battleId)+"</h1><p class=meta>"+meta.map(([k,v])=>esc(k)+": <b>"+esc(v)+"</b>").join(" · ")+"</p>";
 if(ctx.objectives?.length)body+="<h2>Objectives</h2><ul>"+ctx.objectives.map(o=>"<li>"+esc(o)+"</li>").join("")+"</ul>"+(ctx.objectivesNote?"<p class=note>"+esc(ctx.objectivesNote)+"</p>":"");
 if(ctx.reinforcements?.length)body+="<p class=note>Possible reinforcements (not on the table): "+ctx.reinforcements.map(r=>esc(sideName(p,r.side))+": "+esc(r.id)+(r.days!=null?" in about "+r.days+" day(s)":" cannot arrive")).join("; ")+"</p>";
 for(const s of p.sides){
  body+="<h2>"+esc(sideName(p,s.side))+"</h2>"+(ctx.sideNotes?.[s.side]?"<p class=note>"+esc(ctx.sideNotes[s.side])+"</p>":"");
  if(p.system==="LB"){
   body+="<table><thead><tr><th>Counter</th><th class=n>Counters</th><th class=n>Personnel</th><th class=n>Placed</th></tr></thead><tbody>"+s.counters.map(c=>"<tr><td>"+esc(c.code)+"</td><td class=n>"+c.counters+"</td><td class=n>"+fmt(c.personnel)+"</td><td class=n>"+c.placed+"</td></tr>").join("")+"</tbody><tfoot><tr><td>Total</td><td class=n>"+s.totals.counters+"</td><td class=n>"+fmt(s.totals.personnel)+"</td><td></td></tr></tfoot></table>";
   if(s.generals.length)body+="<p>Generals: "+s.generals.map(g=>esc(g.id)+(g.code?" ("+esc(g.code)+")":"")).join(", ")+"</p>";
   if(s.unrepresented.length)body+="<p class=warn>Not on the board: "+s.unrepresented.map(r=>fmt(r.unrepresented)+" "+esc(r.code)+" ("+esc(r.reason)+")").join("; ")+"</p>";
   if(s.reserves.length)body+="<p class=note>In reserve: "+s.reserves.map(r=>fmt(r.quantity)+" "+esc(r.profile)+" ("+esc(r.faction)+")").join("; ")+"</p>";
   continue;
  }
  body+="<table><thead><tr><th>Profile</th><th>Options</th><th class=n>Campaign "+plural(p.unit)+" (1:1)</th><th class=n>On table</th><th class=n>Pts each</th><th class=n>Pts on table</th><th>Source row</th></tr></thead><tbody>"+s.lines.map(l=>"<tr><td>"+esc(l.profile)+"</td><td>"+esc(l.options??"")+"</td><td class=n>"+fmt(l.items)+"</td><td class=n><b>"+fmt(l.tableItems)+"</b></td><td class=n>"+fmt(l.unitPoints===null?null:Math.round(l.unitPoints*100)/100)+"</td><td class=n>"+fmt(l.tablePoints)+"</td><td>"+esc(l.reference?l.reference.table+" #"+l.reference.line:"manual (unpriced)")+"</td></tr>").join("")+"</tbody><tfoot><tr><td colspan=2>Total</td><td class=n>"+fmt(s.totals.campaignItems)+"</td><td class=n>"+fmt(s.totals.tableItems)+"</td><td></td><td class=n>"+fmt(s.totals.tablePoints)+(s.totals.unpricedLines?" + "+s.totals.unpricedLines+" unpriced":"")+"</td><td></td></tr></tfoot></table>";
  body+="<p class=note>Physical troops represented: "+fmt(s.totals.personnel)+" personnel, "+fmt(s.totals.creatures)+" creatures, "+fmt(s.totals.hardware)+" hardware.</p>";
  if(s.residuals.length)body+="<p class=warn>Not on the table ("+fmt(s.totals.residualTroops)+"): "+s.residuals.map(r=>fmt(r.quantity)+" "+esc(r.profile)+(r.faction?" ("+esc(r.faction)+")":"")).join("; ")+". Referee ruling needed.</p>";
 }
 return head+body+"<h2>Notes</h2><ul class=note>"+p.notes.map(n=>"<li>"+esc(n)+"</li>").join("")+"</ul>";
}
function csv(p){
 const q=x=>{const s=String(x??"");return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
 const rows=p.system==="LB"?[["side","counter","counters","personnel","placed"],...p.sides.flatMap(s=>s.counters.map(c=>[sideName(p,s.side),c.code,c.counters,c.personnel,c.placed]))]
  :[["side","profile","options","campaign_items","table_items","points_each","table_points","source_table","source_line"],...p.sides.flatMap(s=>s.lines.map(l=>[sideName(p,s.side),l.profile,l.options??"",l.items,l.tableItems,l.unitPoints??"",l.tablePoints??"",l.reference?.table??"manual",l.reference?.line??""]))];
 return rows.map(r=>r.map(q).join(",")).join("\n")+"\n";
}
api={plural,apportion,scaleForPoints,tabletop,lb,packet,html,csv};

return api;
})();
globalThis.EVSModules["battle_result.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Quick tabletop result (roadmap P15). The referee enters per-side totals from the table: personnel
// dead, wounded, captured and missing, mounts/creatures killed, hardware destroyed, and what the
// rest of each side's engaged troops become (ready or regrouping). These totals are allocated to the
// engaged campaign components in proportion to what each still has (largest remainder, by id), and
// returned as the explicit per-component reports the existing battle-fates pipeline records. Nothing
// is estimated: every count comes from the referee's totals, and anything not entered stays as the
// referee's chosen survivor status. Reserves are handled by the existing reserve assessment.
const B=globalThis.EVSModules["battle_components.cjs"];
const ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const LOSSES={personnel:["dead","wounded","captured","missing"],creature:["dead","wounded","captured","missing"],hardware:["destroyed","damaged","captured","missing"],nonfield:[]};
const FIELDS={personnel:{dead:"dead",wounded:"wounded",captured:"captured",missing:"missing"},creature:{dead:"creaturesDead"},mount:{dead:"mountsDead"},beast:{dead:"beastsDead"},hardware:{destroyed:"hardwareDestroyed",damaged:"hardwareDamaged"}};

function parts(manifest,roster){
 const comp=new Map(manifest.components.map(c=>[c.id,c]));
 const out=[...roster.lines.flatMap(l=>l.members.map(m=>({lineId:l.id,componentId:m.componentId,quantity:m.quantity}))),...roster.residuals.map(r=>({lineId:null,componentId:r.componentId,quantity:r.quantity}))];
 return out.filter(p=>p.quantity>0).map(p=>{const c=comp.get(p.componentId);ok(c,"unknown component "+p.componentId);return {...p,side:c.side,domain:c.domain,kind:c.kind}});
}
// Mounts and beasts can be entered apart from each other, or together as creatures.
const within=(p,domain)=>domain==="mount"?p.kind==="pairedMount":domain==="beast"?p.domain==="creature"&&p.kind!=="pairedMount":p.domain===domain;
// Largest-remainder split of n over capacities, ties by key; never exceeds a capacity.
function allocate(n,items){
 const total=sum(items,x=>x.cap);ok(n<=total,"more losses entered than engaged ("+n+" > "+total+")");if(!n)return items.map(()=>0);
 const raw=items.map(x=>n*x.cap/total),base=raw.map(Math.floor);let left=n-sum(base,x=>x);
 const order=items.map((x,i)=>i).sort((a,b)=>(raw[b]-base[b])-(raw[a]-base[a])||items[a].key.localeCompare(items[b].key));
 for(const i of order){if(!left)break;if(base[i]<items[i].cap){base[i]++;left--}}ok(!left,"allocation failed");return base;
}
function totals(manifest,roster){
 const ps=parts(manifest,roster),t=[0,1].map(()=>({}));for(const p of ps)t[p.side][p.domain]=(t[p.side][p.domain]??0)+p.quantity;return t;
}
// fates: {componentId: status} for named heroes, whose end the table decides. They take no share of the totals.
function quick(manifest,roster,{sides,survivors=["ready","ready"],fates={},evidence="Quick tabletop result: referee totals allocated in proportion to engaged quantity"}={}){
 ok(Array.isArray(sides)&&sides.length===2&&survivors.length===2&&survivors.every(x=>["ready","regrouping","unassessed"].includes(x)),"two sides of totals and survivor statuses required");
 const ps=parts(manifest,roster),reports=[],residualReports=[];
 for(const [id,status] of Object.entries(fates)){const p=ps.find(p=>p.componentId===id);ok(p&&B.allowed(p.domain).includes(status),"unknown fate for "+id)}
 for(const side of [0,1]){const given=sides[side]??{};
  for(const [domain,map] of Object.entries(FIELDS))for(const [status,field] of Object.entries(map))ok(given[field]===undefined||nat(given[field]),"whole numbers only: "+field);
  const mine=ps.filter(p=>p.side===side),left=new Map(mine.map(p=>[p,p.quantity])),counts=new Map(mine.map(p=>[p,{}]));
  for(const [domain,map] of Object.entries(FIELDS)){const pool=mine.filter(p=>within(p,domain)&&!fates[p.componentId]);
   for(const [status,field] of Object.entries(map)){const n=given[field]??0;if(!n)continue;ok(pool.length,"side "+side+" has no engaged "+domain+" for "+field);
    const share=allocate(n,pool.map(p=>({cap:left.get(p),key:(p.lineId??"~")+"|"+p.componentId})));pool.forEach((p,i)=>{if(share[i]){counts.get(p)[status]=(counts.get(p)[status]??0)+share[i];left.set(p,left.get(p)-share[i])}})}}
  for(const p of mine){const c=counts.get(p),rest=left.get(p),s=fates[p.componentId]??survivors[side];
   if(rest&&s!=="unassessed"){const status=fates[p.componentId]||B.allowed(p.domain).includes(s)?s:"ready";c[status]=(c[status]??0)+rest}
   if(!Object.keys(c).length)continue;const r={componentId:p.componentId,counts:c,evidence};if(p.lineId)reports.push({lineId:p.lineId,...r});else residualReports.push(r)}
 }
 return {reports,residualReports};
}
// A table game gives one number, the models lost. Of those, the shares killed, wounded and missing follow the rates
// given (the estimate a Lost Battles game uses for a side that held the field or was routed); the rest is the caller's.
function share(lost,rates){const keys=["dead","wounded","missing"],n=allocate(lost,keys.map(key=>({cap:Math.round(rates[key]*1e9),key})));return Object.fromEntries(keys.map((k,i)=>[k,n[i]]))}
api={quick,totals,parts,allocate,share};

return api;
})();
globalThis.EVSModules["battle_fates.cjs"] = (function(){
"use strict";
let api;
"use strict";
const B=globalThis.EVSModules["battle_components.cjs"],P=globalThis.EVSModules["tabletop_roster.cjs"],O=globalThis.EVSModules["campaign_outcome.cjs"];
const copy=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,pos=n=>nat(n)&&n>0,txt=x=>typeof x==="string"&&x.trim().length>0,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const states=["fresh","spent","withdrawn","routed","shattered"];
const empty=()=>Object.fromEntries(B.statuses.map(k=>[k,0]));
const split=(n,rates)=>{
 let parts=Object.entries(rates).map(([k,p])=>({k,p,n:Math.floor(n*p),fraction:n*p-Math.floor(n*p)}));
 let left=n-sum(parts,x=>x.n);ok(left>=0&&left<=parts.length,"invalid rounded total");
 let ranked=[...parts].sort((a,b)=>b.fraction-a.fraction||a.k.localeCompare(b.k));for(let i=0;i<left;i++)ranked[i].n++;
 return Object.fromEntries(parts.map(x=>[x.k,x.n]));
};
// Discretionary play presets, NOT empirical calibration. Explicit opt-in, editable.
// Split only ordinary personnel; survivors of a disrupted formation regroup.
const presets=Object.fromEntries(Object.entries(O.policies).map(([name,policy])=>[name,Object.fromEntries(states.map(k=>{
 let [dead,wounded,missing]=policy[k],remain=1-dead-wounded-missing;
 return [k,{dead,wounded,missing,[k==="fresh"?"ready":"regrouping"]:remain}];
}))]));
function policy(name){ok(presets[name],"unknown provisional policy");return {id:"illustrative-"+name,provenance:"Uncalibrated gameplay assumption, derived from old illustrative LB policy; not historical casualty evidence.",rates:copy(presets[name])}}
// Historical calibration estimates fatalities only. All nonfatal dispositions
// are deliberately unassessed unless a separate explicit policy is chosen.
function fatalityPolicy(rates,{id="historical-fatality-diagnostic",provenance,pursuitBySide=[1,1],pursuitShare={routed:.5,shattered:.5}}={}){
 ok(txt(provenance)&&Array.isArray(pursuitBySide)&&pursuitBySide.length===2&&pursuitBySide.every(x=>Number.isFinite(x)&&x>=0&&x<=3)&&["routed","shattered"].every(k=>Number.isFinite(pursuitShare[k])&&pursuitShare[k]>=0&&pursuitShare[k]<=1),"explicit fatality provenance/pursuit assumptions required");
 let ratesBySide=[0,1].map(side=>Object.fromEntries(states.map(k=>{let base=rates[k],share=pursuitShare[k]??0,dead=base*(1-share+share*pursuitBySide[side]);ok(Number.isFinite(base)&&base>=0&&base<=1&&dead<=1,"invalid fatality rate");return [k,{dead,unassessed:1-dead}]})));
 return {id,provenance,pursuitBySide:copy(pursuitBySide),pursuitShare:copy(pursuitShare),ratesBySide};
}
function forecast(manifest,state,policy){
 B.validate(manifest);ok(state.ended&&manifest.scopes.find(s=>s.id==="main").system==="LB"&&txt(policy?.id)&&txt(policy.provenance),"terminal LB and explicit estimate policy required");
 const ratesFor=side=>policy.ratesBySide?.[side]??policy.rates;
 for(let side of [0,1])for(let k of states){let r=ratesFor(side)?.[k];ok(r&&Object.entries(r).every(([s,p])=>B.allowed("personnel").includes(s)&&Number.isFinite(p)&&p>=0&&p<=1)&&Math.abs(Object.values(r).reduce((n,p)=>n+p,0)-1)<1e-9,"invalid explicit policy "+k)}
 let status=new Map(state.units.map(u=>[u.id,u.status])),rows=[],eligible=manifest.components.filter(r=>r.scope==="main"&&r.origin==="ordinary"&&r.role!=="Mûmak escort"&&status.has(r.target));
 // Round once per side/status then distribute to exact source components with
 // largest remainder, avoiding independent rounding of tiny stock fragments.
 for(let side of [0,1])for(let k of states){
  let a=eligible.filter(r=>r.side===side&&status.get(r.target)===k);if(!a.length)continue;
  let total=sum(a,r=>r.quantity),counts=split(total,ratesFor(side)[k]),left=a.map(r=>({r,n:r.quantity,counts:{}}));
  // Sequential proportional allocation, stable largest remainder by ID.
  for(let [fate,n] of Object.entries(counts)){if(!n)continue;let avail=sum(left,x=>x.n),r=left.map(x=>({x,n:Math.floor(n*x.n/avail),frac:n*x.n/avail-Math.floor(n*x.n/avail)})),delta=n-sum(r,x=>x.n);r.sort((a,b)=>b.frac-a.frac||a.x.r.id.localeCompare(b.x.r.id));for(let i=0;i<delta;i++)r[i].n++;
   for(let {x,n} of r){ok(n<=x.n,"estimate distribution overdraw");x.n-=n;if(n)x.counts[fate]=n}
  }
  for(let x of left){ok(x.n===0,"estimate not conserved");rows.push({componentId:x.r.id,counts:x.counts,tacticalStatus:k,evidence:"Estimate "+policy.id})}
 }
 return {status:"estimate only; not posted without explicit approval",policy:copy(policy),rows,excluded:manifest.components.filter(x=>!eligible.includes(x)).map(x=>x.id)};
}
function start(manifest){
 B.validate(manifest);let s={schema:"EVS-battle-fates-v1",manifest:copy(manifest),day:manifest.day,scopes:manifest.scopes.map(x=>({...x,status:"open"})),rows:manifest.components.map(r=>({componentId:r.id,counts:{...empty(),unassessed:r.quantity}})),events:[],plans:[],musters:[],reserveAssessed:false,finalized:false};validate(s);return s
}
function validate(s){
 B.validate(s.manifest);ok(s.schema==="EVS-battle-fates-v1"&&nat(s.day)&&s.day>=s.manifest.day&&s.rows.length===s.manifest.components.length&&new Set(s.rows.map(r=>r.componentId)).size===s.rows.length,"invalid fate state");
 let index=new Map(s.manifest.components.map(r=>[r.id,r]));
 for(let row of s.rows){let r=index.get(row.componentId);ok(r&&Object.keys(row.counts).length===B.statuses.length&&B.statuses.every(k=>nat(row.counts[k])&&(B.allowed(r.domain).includes(k)||row.counts[k]===0))&&sum(B.statuses,k=>row.counts[k])===r.quantity,"nonconserved fate row")}
 ok(s.scopes.length===s.manifest.scopes.length&&new Set(s.scopes.map(x=>x.id)).size===s.scopes.length&&s.scopes.every(x=>s.manifest.scopes.some(y=>x.id===y.id&&x.system===y.system)&&["open","recorded","cancelled"].includes(x.status)),"bad scope state");
 ok(new Set(s.events.map(e=>e.id)).size===s.events.length&&s.events.every((e,i)=>txt(e.id)&&nat(e.day)&&e.day<=s.day&&(!i||e.day>=s.events[i-1].day)),"invalid event journal");
 ok(new Set(s.plans.map(p=>p.id)).size===s.plans.length&&s.plans.every(p=>txt(p.id)&&nat(p.due)&&["pending","applied","cancelled"].includes(p.status)&&index.has(p.componentId)&&pos(p.quantity)),"invalid recovery plan");
 let reserved=new Map();for(let p of s.plans.filter(p=>p.status==="pending")){let key=JSON.stringify([p.componentId,p.from]),q=(reserved.get(key)??0)+p.quantity;reserved.set(key,q);ok(p.due>=s.day&&q<=s.rows.find(r=>r.componentId===p.componentId).counts[p.from],"recovery plan overdraw or overdue")}
 ok(Array.isArray(s.musters)&&new Set(s.musters.map(x=>x.id)).size===s.musters.length&&s.musters.every(x=>txt(x.id)&&nat(x.day)&&x.day<=s.day&&nat(x.pairedReady)&&txt(x.packageId)),"invalid muster journal");
 ok(!s.finalized||s.reserveAssessed&&s.scopes.every(x=>x.status!=="open"),"unfinished battle finalized");return true
}
function event(s,e,kind){validate(s);ok(txt(e.id)&&!s.events.some(x=>x.id===e.id)&&nat(e.day)&&e.day>=s.day&&txt(e.reason),"invalid event identity/date/reason");let t=copy(s);t.day=e.day;t.events.push({id:e.id,day:e.day,kind,reason:e.reason});return t}
function assessment(r,a){
 ok(a&&a.counts&&txt(a.evidence)&&Object.entries(a.counts).every(([k,n])=>B.allowed(r.domain).includes(k)&&nat(n))&&sum(Object.values(a.counts),x=>x)<=r.quantity,"invalid disposition "+r.id);
 let counts={...empty(),...a.counts};counts.unassessed+=r.quantity-sum(Object.values(counts),x=>x);return counts
}
function setRows(s,rows,reports){
 let seen=new Set(),ix=new Map(rows.map(r=>[r.id,r]));ok(Array.isArray(reports),"reports must be an array");
 for(let a of reports){let r=ix.get(a.componentId);ok(r&&!seen.has(r.id),"duplicate or wrong-scope disposition");seen.add(r.id);let x=s.rows.find(x=>x.componentId===r.id);x.counts=assessment(r,a)}
}
function replayLB(m,document){
 ok(m.config&&same(m.config,document?.config),"LB transcript must match battle config");
 let G=globalThis.EVSModules["native_game.cjs"];if(m.config.evsTactical)G=G.withExperiment(globalThis.EVSModules["evs_tactical_rules.cjs"]);
 let S=globalThis.EVSModules["manual_session.cjs"].withGame(G),s=S.replay(document).state;ok(s.ended,"LB transcript is not terminal");return s
}
function withdrawalRecords(e){
 let w=e.withdrawals??[];ok(Array.isArray(w)&&new Set(w.map(x=>x.side)).size===w.length&&w.every(x=>[0,1].includes(x.side)&&["withdrawal","rout","surrender","remained","unknown"].includes(x.kind)&&txt(x.evidence)&&(x.destination===undefined||x.destination===null||txt(x.destination))),"invalid withdrawal adjudication");return copy(w);
}
function recordLB(s,document,e){
 let m=s.manifest,scope=s.scopes.find(x=>x.id==="main");ok(scope?.system==="LB"&&scope.status==="open","LB main scope not open");
 let terminal=replayLB(m,document),t=event(s,e,"LB-result"),rows=m.components.filter(x=>x.scope==="main"),reports=copy(e.reports??[]),est=null;
 if(e.estimatePolicy){ok(e.acceptEstimatedFates===true,"explicit approval required to post estimated fates");est=forecast(m,terminal,e.estimatePolicy);let explicit=new Set(reports.map(r=>r.componentId));reports.push(...est.rows.filter(r=>!explicit.has(r.componentId)))}
 // Native killed is literal for ordinary mortal heroes, but Sauron's bodily
 // destruction is not permanent spiritual death. Keep it explicitly unresolved.
 for(let r of rows.filter(r=>r.kind==="hero"&&r.assignment)){
  let a=m.config.evsTactical?.assignments.find(a=>a.id===r.assignment);
  if(a?.mode==="general"&&terminal.generals.find(g=>g.id===a.target)?.status==="killed"&&r.label!=="Sauron"){
   let explicit=reports.find(x=>x.componentId===r.id);ok(!explicit||explicit.counts.dead===r.quantity,"confirmed native general death cannot be reversed by report");
   if(!explicit)reports.push({componentId:r.id,counts:{dead:r.quantity},evidence:"Native general killed; linked bodily death."})
  }
 }
 setRows(t,rows,reports);let out=O.metrics(terminal);let adjudicated=e.fieldAdjudication;if(adjudicated)ok(out.fieldPossession===null&&[0,1,null].includes(adjudicated.fieldPossession)&&txt(adjudicated.reason),"only unresolved LB field may be explicitly adjudicated");
 Object.assign(t.scopes.find(x=>x.id==="main"),{status:"recorded",fieldPossession:adjudicated?adjudicated.fieldPossession:out.fieldPossession,fieldStatus:adjudicated?adjudicated.reason:out.fieldStatus,withdrawals:withdrawalRecords(e),turn:out.turn,resultEvent:e.id});
 Object.assign(t.events.at(-1),{scope:"main",reports,estimate:est,terminal:out,fieldAdjudication:copy(adjudicated??null),withdrawals:withdrawalRecords(e),transcript:copy(document)});validate(t);return t
}
function recordTabletop(s,roster,e){
 P.validate(s.manifest,roster);ok([0,1].every(side=>roster.lines.some(l=>l.side===side)),"tabletop battle needs represented participants on both sides; cancel non-fought scopes");let scope=s.scopes.find(x=>x.id===roster.scope);ok(scope?.status==="open"&&[0,1,null].includes(e.fieldPossession)&&txt(e.fieldStatus),"tabletop scope not open or missing field adjudication");
 let t=event(s,e,"tabletop-result"),rows=s.manifest.components.filter(x=>x.scope===scope.id),index=new Map(rows.map(r=>[r.id,r])),aggregate=new Map(),seen=new Set(),removals=e.removals??[];
 ok(Array.isArray(removals)&&new Set(removals.map(r=>r.lineId)).size===removals.length&&removals.every(r=>roster.lines.some(l=>l.id===r.lineId&&nat(r.removed)&&r.removed<=l.items)),"invalid tabletop removal counts");
 function take(slot,part,a){let r=index.get(part.componentId),key=JSON.stringify([slot,r.id]);ok(!seen.has(key),"duplicate tabletop component assessment");seen.add(key);let counts=assessment({...r,quantity:part.quantity},a),x=aggregate.get(r.id)??empty();for(let k of B.statuses)x[k]+=counts[k];aggregate.set(r.id,x)}
 for(let a of e.reports??[]){let l=roster.lines.find(l=>l.id===a.lineId),p=l?.members.find(p=>p.componentId===a.componentId);ok(p,"invalid tabletop member report");take(l.id,p,a)}
 for(let a of e.residualReports??[]){let p=roster.residuals.find(p=>p.componentId===a.componentId);ok(p,"invalid residual report");take(null,p,a)}
 // Unreported components and unused roster remainder stay unassessed; a
 // removed multi-part model is not automatically a dead rider and dead mount.
 for(let [id,c] of aggregate){let r=index.get(id),n=sum(Object.values(c),x=>x);c.unassessed+=r.quantity-n;t.rows.find(x=>x.componentId===id).counts=c}
 Object.assign(t.scopes.find(x=>x.id===scope.id),{status:"recorded",fieldPossession:e.fieldPossession,fieldStatus:e.fieldStatus,withdrawals:withdrawalRecords(e),resultEvent:e.id});
 Object.assign(t.events.at(-1),{scope:scope.id,roster:copy(roster),removals:copy(removals),reports:copy(e.reports??[]),residualReports:copy(e.residualReports??[]),withdrawals:withdrawalRecords(e),fieldPossession:e.fieldPossession,fieldStatus:e.fieldStatus});validate(t);return t
}
// A game played away from the board here is a cancelled scope with entered losses; it can say who held the field.
function cancel(s,scopeId,e){let scope=s.scopes.find(x=>x.id===scopeId);ok(scope?.status==="open","only open scope may be cancelled");ok(e.fieldPossession===undefined||[0,1].includes(e.fieldPossession)&&txt(e.reason),"invalid field holder");let t=event(s,e,"cancelled-scope");Object.assign(t.scopes.find(x=>x.id===scopeId),{status:"cancelled",resultEvent:e.id,...(e.fieldPossession===undefined?{}:{fieldPossession:e.fieldPossession,fieldStatus:e.reason})});setRows(t,s.manifest.components.filter(r=>r.scope===scopeId),e.reports??[]);t.events.at(-1).scope=scopeId;if(e.fieldPossession!==undefined)t.events.at(-1).fieldPossession=e.fieldPossession;t.events.at(-1).reports=copy(e.reports??[]);validate(t);return t}
function assessReserves(s,e){ok(!s.reserveAssessed&&!s.finalized,"reserve assessment already recorded");let t=event(s,e,"reserve-assessment");setRows(t,s.manifest.components.filter(r=>r.scope==="reserve"),e.reports??[]);t.reserveAssessed=true;t.events.at(-1).reports=copy(e.reports??[]);validate(t);return t}
function finalize(s,e){ok(!s.finalized&&s.reserveAssessed&&s.scopes.every(x=>x.status!=="open"),"all scopes and reserves need adjudication");let t=event(s,e,"finalize");t.finalized=true;validate(t);return t}
const transitions={
 ready:["regrouping","wounded","captured","missing","disabled","dead","damaged","destroyed"],regrouping:["ready","wounded","captured","missing","disabled","dead"],
 wounded:["regrouping","disabled","dead"],captured:["regrouping","wounded","damaged","ready","disabled","dead","destroyed"],
 missing:["regrouping","wounded","captured","damaged","ready","disabled","dead","destroyed"],unassessed:["ready","regrouping","wounded","captured","missing","disabled","dead","damaged","destroyed"],
 disabled:["dead"],damaged:["ready","destroyed","captured","missing"],dead:[],destroyed:[]
};
function checkMove(s,m){let r=s.manifest.components.find(r=>r.id===m.componentId);ok(r&&pos(m.quantity)&&B.allowed(r.domain).includes(m.from)&&B.allowed(r.domain).includes(m.to)&&transitions[m.from]?.includes(m.to),"invalid recovery transition");ok(!(["captured","missing"].includes(m.from)&&m.to==="ready"&&r.domain!=="hardware"),"living prisoners/missing return through regrouping");return r}
function transfer(s,e){ok(s.finalized&&Array.isArray(e.moves)&&e.moves.length,"finalized battle and explicit moves required");let t=event(s,e,"transfer"),debits=new Map();
 for(let m of e.moves){checkMove(s,m);let key=JSON.stringify([m.componentId,m.from]),n=(debits.get(key)??0)+m.quantity;debits.set(key,n);let held=sum(s.plans.filter(p=>p.status==="pending"&&p.componentId===m.componentId&&p.from===m.from),p=>p.quantity);ok(n+held<=s.rows.find(r=>r.componentId===m.componentId).counts[m.from],"recovery overdraw")}
 for(let m of e.moves){let r=t.rows.find(r=>r.componentId===m.componentId);r.counts[m.from]-=m.quantity;r.counts[m.to]+=m.quantity}t.events.at(-1).moves=copy(e.moves);validate(t);return t
}
function schedule(s,e){ok(s.finalized&&Array.isArray(e.plans)&&e.plans.length,"finalized battle and recovery plan required");let t=event(s,e,"schedule");
 for(let p of e.plans){checkMove(s,p);ok(txt(p.id)&&!t.plans.some(x=>x.id===p.id)&&nat(p.due)&&p.due>=e.day&&txt(p.evidence)&&[["wounded","regrouping"],["regrouping","ready"],["damaged","ready"]].some(x=>x[0]===p.from&&x[1]===p.to),"invalid dated recovery plan");t.plans.push({...copy(p),status:"pending"})}
 t.events.at(-1).plans=copy(e.plans);validate(t);return t
}
function cancelPlan(s,e){let p=s.plans.find(p=>p.id===e.planId);ok(p?.status==="pending","pending plan required");let t=event(s,e,"cancel-plan");t.plans.find(p=>p.id===e.planId).status="cancelled";t.events.at(-1).planId=e.planId;validate(t);return t}
function advance(s,e){ok(s.finalized,"finalized battle required");validate(s);ok(nat(e.day)&&e.day>=s.day&&txt(e.id)&&txt(e.reason)&&!s.events.some(x=>x.id===e.id),"invalid time advance");let t=copy(s);
 let due=t.plans.filter(p=>p.status==="pending"&&p.due<=e.day).sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id));
 for(let p of due){let r=t.rows.find(r=>r.componentId===p.componentId);ok(r.counts[p.from]>=p.quantity,"scheduled recovery unavailable");r.counts[p.from]-=p.quantity;r.counts[p.to]+=p.quantity;p.status="applied";p.appliedDay=p.due;}
 t.day=e.day;t.events.push({id:e.id,day:e.day,kind:"advance",reason:e.reason,appliedPlans:due.map(p=>p.id)});validate(t);return t
}
function readiness(s){
 let result=[],ready=r=>s.rows.find(x=>x.componentId===r.id).counts.ready;
 for(let a of s.manifest.specialAssignments??[]){
  let rs=s.manifest.components.filter(r=>r.assignment===a.id),primary=rs.filter(r=>r.part==="primary"),companions=rs.filter(r=>r.part==="companion"||r.kind==="draft"||r.role==="Mûmak escort");
  if(!primary.length||!companions.length)continue;
  let q=sum(primary,r=>r.quantity),bound=sum(primary,ready),groups=new Map();
  // Crew tied to specific engines or vehicles; Mûmak crew pooled by faction.
  let crew=companions.filter(r=>r.kind==="crew");
  if(crew.length){let pools=new Map();for(let p of a.parts.filter(p=>p.crewPer)){
   let key=JSON.stringify([p.faction,p.kind==="mumak"?"mumcrew":p.sourceRow]),x=pools.get(key)??{parts:[],per:p.crewPer};x.parts.push(p);pools.set(key,x)
  }
  let crewBound=0;for(let [key,x] of pools){let [f,k]=JSON.parse(key),available=sum(primary.filter(r=>x.parts.some(p=>p.id===r.stockId)),ready),crewReady=sum(crew.filter(r=>r.faction===f&&(k==="mumcrew"?r.profile==="mumcrew":r.sourceRow===k)),ready);crewBound+=Math.min(available,Math.floor(crewReady/x.per))}
  if(pools.size)bound=Math.min(bound,crewBound);
  }
  for(let r of companions.filter(r=>r.kind!=="crew")){let k=r.role==="Mûmak escort"?"escort":r.kind;let z=groups.get(k)??{quantity:0,ready:0};z.quantity+=r.quantity;z.ready+=ready(r);groups.set(k,z)}
  // Troll operators are needed only by the catapult subpool, not other engines.
  if(groups.has("giant")&&a.parts.some(p=>p.requiresTroll)){let g=groups.get("giant"),other=sum(primary.filter(r=>!a.parts.some(p=>p.id===r.stockId&&p.requiresTroll)),ready);bound=Math.min(bound,other+g.ready);groups.delete("giant")}
  for(let x of groups.values())bound=Math.min(bound,Math.floor(x.ready*q/x.quantity));
  result.push({packageId:"assignment:"+a.id,assignment:a.id,primaryQuantity:q,readyUpperBound:bound,components:rs.map(r=>r.id)});
 }
 for(let m of s.manifest.components.filter(r=>r.riderComponent)){let p=s.manifest.components.find(r=>r.id===m.riderComponent);result.push({packageId:"rider:"+p.id,assignment:null,primaryQuantity:p.quantity,readyUpperBound:Math.min(ready(p),ready(m)),components:[p.id,m.id]})}
 // A muster is a dated confirmation, invalidated by any subsequent status
 // change to one of the involved components; it cannot establish readiness forever.
 return result.map(x=>{let m=s.musters.filter(m=>m.packageId===x.packageId).at(-1),later=m?s.events.slice(m.eventIndex+1):[];
  let changed=later.some(e=>e.kind==="transfer"&&e.moves.some(p=>x.components.includes(p.componentId))||e.kind==="advance"&&e.appliedPlans.some(id=>s.plans.some(p=>p.id===id&&x.components.includes(p.componentId))));
  return {...x,pairedReady:m&&!changed&&m.pairedReady<=x.readyUpperBound?m.pairedReady:null,requiresMuster:!m||changed||m.pairedReady>x.readyUpperBound,musterDay:m?.day??null}
 });
}
function muster(s,e){ok(s.finalized&&txt(e.packageId)&&nat(e.pairedReady),"finalized battle and explicit paired muster required");let p=readiness(s).find(x=>x.packageId===e.packageId);ok(p&&e.pairedReady<=p.readyUpperBound,"paired muster exceeds confirmed ready components");let t=event(s,e,"muster");t.musters.push({id:e.id,day:e.day,packageId:e.packageId,pairedReady:e.pairedReady,eventIndex:t.events.length-1});Object.assign(t.events.at(-1),{packageId:e.packageId,pairedReady:e.pairedReady});validate(t);return t}
function exportSettlement(s){
 validate(s);ok(s.finalized,"finalize before settlement export");let by=new Map();
 for(let r of s.manifest.components){let x=by.get(r.stockId)??{stockId:r.stockId,domain:r.domain,side:r.side,quantity:0,counts:empty()};ok(x.domain===r.domain&&x.side===r.side,"source identity conflict");x.quantity+=r.quantity;let c=s.rows.find(x=>x.componentId===r.id).counts;for(let k of B.statuses)x.counts[k]+=c[k];by.set(r.stockId,x)}
 let packageReadiness=readiness(s);
 return {schema:"EVS-settlement-v1",battleId:s.manifest.battleId,day:s.day,location:s.manifest.location,scopes:copy(s.scopes),stocks:[...by.values()],components:s.manifest.components.map(r=>({...r,counts:copy(s.rows.find(x=>x.componentId===r.id).counts)})),packageReadiness,recoveryPlans:copy(s.plans),musters:copy(s.musters),events:copy(s.events),note:"Battle-local report; apply once to the persistent campaign ledger in Step 5. No territory change or captured ownership transfer inferred."}
}
api={start,validate,policy,fatalityPolicy,forecast,recordLB,recordTabletop,cancel,assessReserves,finalize,transfer,schedule,cancelPlan,advance,muster,readiness,exportSettlement};

return api;
})();
globalThis.EVSModules["unified_roster.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Persistent physical roster. Source faction/profile is immutable; owner and custody
// are campaign state. Role cohorts partition ordinary people, not extra people.
const K=globalThis.EVSModules["campaign_commitment.cjs"],T=globalThis.EVSModules["evs_tactical_manifest.cjs"],B=globalThis.EVSModules["battle_components.cjs"],F=globalThis.EVSModules["battle_fates.cjs"],P=globalThis.EVSModules["tabletop_roster.cjs"],G=globalThis.EVSModules["troop_grades.cjs"];
const cp=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,pos=n=>nat(n)&&n>0,txt=x=>typeof x==="string"&&x.trim().length>0,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),key=(...a)=>JSON.stringify(a);
const person=["hero","crew","administrative","marauderCrew"],hardware=["artillery","ram","chariot"],domain=p=>person.includes(p.kind)?"personnel":hardware.includes(p.kind)?"hardware":p.kind==="nonfield"?"nonfield":"creature";
const cid=(stockId,roleStockId=null)=>key(stockId,roleStockId);
const componentCohort=c=>cid(c.stockId,c.kind==="pairedMount"?"mount-profile:"+c.profile:c.roleStockId??null);
function partition(ledger,options){
 ledger=G.forRoster(ledger,options);
 let s=K.create(ledger,{assumption:options.assumption}),cat=T.catalog(ledger),ordinary=s.stocks,roles=cat.filter(x=>x.includedInOrdinary),left=new Map(ordinary.map(x=>[x.id,x.input])),out=[],overrides=options.roleQuality??{},seen=new Set();
 // Reserve explicitly specified partitions before assigning unspecified roles.
 for(let role of [...roles.filter(x=>Object.hasOwn(overrides,x.id)),...roles.filter(x=>!Object.hasOwn(overrides,x.id))]){
  let candidates=ordinary.filter(x=>x.faction===role.faction&&x.profile===role.profile),n=sum(candidates,x=>left.get(x.id));ok(n>=role.quantity,"role exceeds parent pool "+role.id);
  let allocation=overrides[role.id];
  if(allocation!==undefined){ok(Array.isArray(allocation)&&new Set(allocation.map(x=>x.stockId)).size===allocation.length&&sum(allocation,x=>x.quantity)===role.quantity&&allocation.every(x=>candidates.some(c=>c.id===x.stockId)&&pos(x.quantity)&&x.quantity<=left.get(x.stockId)),"invalid explicit role/quality partition "+role.id);seen.add(role.id)}
  else{
   // Deterministic proportional partition across remaining quality buckets.
   // A gameplay assumption, not a historical row-level quality inference.
   let a=candidates.map(c=>{let exact=role.quantity*left.get(c.id)/n;return {stockId:c.id,quantity:Math.floor(exact),frac:exact-Math.floor(exact)}});
   let rem=role.quantity-sum(a,x=>x.quantity);a.sort((a,b)=>b.frac-a.frac||a.stockId.localeCompare(b.stockId));for(let i=0;i<rem;i++)a[i].quantity++;allocation=a.filter(x=>x.quantity);
  }
  for(let a of allocation){let p=ordinary.find(x=>x.id===a.stockId);left.set(p.id,left.get(p.id)-a.quantity);out.push({id:cid(p.id,role.id),stockId:p.id,roleStockId:role.id,faction:p.faction,profile:p.profile,code:p.code,label:role.label,kind:role.kind,domain:"personnel",quantity:a.quantity,conditional:false,sourceRows:cp(p.sourceRows),roleSourceRow:role.sourceRow,sourceRolePool:ledger.factions.find(f=>f.faction===role.faction)?.attachments.find(a=>("personnel:"+role.faction+":"+(a.source??"main")+":"+a.row)===role.id)?.pool??(role.faction==="Dunlending ancestors"&&role.id.endsWith(":remainder:8")?"rider":role.profile)})}
 }
 ok(Object.keys(overrides).every(k=>seen.has(k)),"unknown role override");
 for(let p of ordinary)if(left.get(p.id))out.push({id:cid(p.id),stockId:p.id,roleStockId:null,faction:p.faction,profile:p.profile,code:p.code,label:"ordinary remainder",kind:"ordinary",domain:"personnel",quantity:left.get(p.id),conditional:false,sourceRows:cp(p.sourceRows)});
 for(let p of cat.filter(x=>!x.includedInOrdinary)){
  if(p.kind==="pairedMount"){
   let groups=new Map();for(let x of ordinary.filter(x=>x.faction===p.faction&&["HC","LC","CA"].includes(x.code.slice(1))))groups.set(x.profile,(groups.get(x.profile)??0)+x.input);
   ok(sum([...groups.values()],x=>x)===p.quantity,"paired mount profile partition mismatch");
   for(let [profile,quantity] of groups)out.push({id:cid(p.id,"mount-profile:"+profile),stockId:p.id,roleStockId:null,faction:p.faction,profile,label:"mount pool for "+profile,kind:p.kind,domain:"creature",quantity,conditional:false,sourceRow:null,mountProfile:profile});
  }else out.push({id:cid(p.id),stockId:p.id,roleStockId:null,faction:p.faction,profile:p.profile??p.label,label:p.label,kind:p.kind,domain:domain(p),quantity:p.quantity,conditional:p.conditional,sourceRow:p.sourceRow??null});
 }
 ok(sum(out.filter(x=>x.domain==="personnel"&&!x.conditional),x=>x.quantity)===ledger.auditSum.grossPeople,"gross personnel changed");
 ok(sum(out.filter(x=>x.domain==="creature"&&!x.conditional),x=>x.quantity)===ledger.auditSum.grossAnimals,"gross animal stock changed");
 ok(sum(out.filter(x=>x.domain==="hardware"&&!x.conditional),x=>x.quantity)===ledger.auditSum.grossEngines+ledger.auditSum.grossVehicles,"gross hardware changed");
 return out;
}
function create(ledger,options){
 ok(txt(options?.assumption)&&["inactive","ready"].includes(options.baseline)&&nat(options.day??0),"explicit baseline readiness assumption required");
 let cohorts=partition(ledger,options),s={schema:"EVS-unified-roster-v1",day:options.day??0,genesis:cp(options),cohorts,lots:cohorts.map(c=>({id:key("baseline",c.id),cohortId:c.id,owner:c.faction,custodian:c.faction,status:c.conditional||c.kind==="administrative"||options.baseline==="inactive"?"inactive":"ready",quantity:c.quantity,origin:"baseline"})),battles:[],plans:[],events:[]};
 if(options.openingDeployment)deployOpening(s,options.openingDeployment);
 validate(s);return s
}
// P02E projection: preserve every baseline cohort, and audit every source-lot
// allocation independently. No existing ordinary mount funds the draught purchase.
function deployOpening(s,d){
 const x=d.draft; // an opening without a purchase of draught animals names none
 if(x){
  ok(x.owner==="Khand"&&x.quantity===2348&&x.priceSP===720&&txt(x.evidence),"unapproved external team");
  const c={id:cid(x.stockId),stockId:x.stockId,roleStockId:null,faction:x.owner,profile:"draft horse",label:"external draft team",kind:"draft",domain:"creature",quantity:x.quantity,conditional:false,external:true,evidence:x.evidence};
  ok(!s.cohorts.some(y=>y.id===c.id),"draft already exists");s.cohorts.push(c);
 }
 const by=new Map(s.cohorts.map(c=>[c.id,c])),used=d.refs.map(()=>0);
 s.lots=[];
 function add(rows,location,status){
  for(const r of rows){ok(txt(r.owner)&&txt(r[location]),"bad P02E deployment");for(const [i,n] of r.parts){
   const ref=d.refs[i];ok(ref&&pos(n)&&r.owner===ref[1],"bad source deployment");
   const id=ref[0]===x?.stockId?cid(ref[0]):ref[0],co=by.get(id);ok(co&&co.faction===r.owner,"unknown source cohort");
   ok(status!=="ready"||(!co.conditional&&co.domain!=="nonfield"&&co.kind!=="administrative"),"conditional/nonfield stock activated");
   used[i]+=n;s.lots.push({id:key("p02e",i,s.lots.length),cohortId:id,owner:r.owner,custodian:r.owner,status,quantity:n,origin:"p02e-source:"+i,place:(location==="id"?"group:":"site:")+r[location]});
  }}
 }
 add(d.groups,"id","ready");add(d.fixed,"site","ready");add(d.reserves,"site","inactive");
 ok(used.every((n,i)=>n===d.refs[i][2]),"source lot not conserved");
}
const cohort=(s,id)=>s.cohorts.find(c=>c.id===id);
function validate(s){
 ok(s?.schema==="EVS-unified-roster-v1"&&nat(s.day)&&txt(s.genesis?.assumption),"invalid persistent state");
 for(let a of [s.cohorts,s.lots,s.battles,s.plans,s.events])ok(Array.isArray(a)&&new Set(a.map(x=>x.id)).size===a.length&&a.every(x=>txt(x.id)),"invalid or duplicate identities");
 let totals=new Map(),reserved=new Set(),cohortIx=new Map(s.cohorts.map(c=>[c.id,c])),lotIx=new Map(s.lots.map(l=>[l.id,l]));
 for(let b of s.battles){B.validate(b.manifest);ok(b.id===b.manifest.battleId&&["reserved","settled","cancelled"].includes(b.status),"bad battle reservation");if(b.status==="reserved"){ok(b.allocations.length===b.manifest.components.length&&new Set(b.allocations.map(a=>a.componentId)).size===b.allocations.length,"bad reservation components");for(let a of b.allocations){let c=b.manifest.components.find(c=>c.id===a.componentId),l=lotIx.get(a.lotId);ok(c&&l&&l.status==="committed"&&l.quantity===c.quantity&&l.cohortId===componentCohort(c)&&l.battleId===b.id&&!reserved.has(l.id),"reservation mismatch");reserved.add(l.id)}}}
 for(let l of s.lots){let c=cohortIx.get(l.cohortId);ok(c&&pos(l.quantity)&&txt(l.owner)&&txt(l.custodian)&&(["inactive","committed"].includes(l.status)||B.allowed(c.domain).includes(l.status)),"invalid physical lot");ok((l.status==="committed")===reserved.has(l.id),"orphan commitment");ok(l.status==="captured"||l.owner===l.custodian,"noncaptured custody mismatch");totals.set(c.id,(totals.get(c.id)??0)+l.quantity)}
 for(let c of s.cohorts)ok(pos(c.quantity)&&totals.get(c.id)===c.quantity,"cohort not conserved "+c.id);
 let pending=new Map();for(let p of s.plans){ok(["pending","applied","cancelled"].includes(p.status)&&pos(p.quantity)&&nat(p.due),"bad recovery plan");if(p.status==="pending"){let l=lotIx.get(p.lotId);ok(l&&["wounded","regrouping","damaged"].includes(l.status)&&l.status===p.from&&p.due>=s.day,"invalid pending recovery");pending.set(l.id,(pending.get(l.id)??0)+p.quantity);ok(pending.get(l.id)<=l.quantity,"scheduled cohort overdraw")}}
 ok(s.events.every((e,i)=>nat(e.day)&&e.day<=s.day&&(!i||e.day>=s.events[i-1].day)&&txt(e.reason)),"invalid journal");return true
}
// Only entries copied or created by this module can be reused. Caller-supplied frozen
// arrays or shallow-frozen events are not proof of recursive immutability.
const trustedJournalEntries=new WeakSet();
function freezeJournalEntry(x){function freeze(v){if(v&&typeof v==="object"){for(const child of Object.values(v))freeze(child);Object.freeze(v)}}freeze(x);trustedJournalEntries.add(x);return x}
function safeJournalEntry(x){return trustedJournalEntries.has(x)?x:freezeJournalEntry(cp(x))}
function deepFrozen(o){if(!o||typeof o!=="object")return true;if(!Object.isFrozen(o))return false;for(const k in o)if(!deepFrozen(o[k]))return false;return true}
// A battle that is over never changes again: it is copied and frozen once, then shared. An open one is always copied.
const closedBattles=new WeakSet();
function ownBattle(b){if(closedBattles.has(b))return b;const y=cp(b);if(y.status==="reserved")return y;freezeJournalEntry(y);closedBattles.add(y);return y}
// Replaying a saved journal, or trying a march out, goes through thousands of steps whose results nobody keeps. Within
// lightly(f) the whole-roster checks and copies around each step are left out; every step's own checks stay, the input is
// still never changed, and the caller validates what it keeps.
let light=false;function lightly(f){const was=light;light=true;try{return f()}finally{light=was}}
const FIGHTS=new Set(["reserve","settle","cancel"]);
function begin(s,e,kind){
 if(!light)validate(s);ok(txt(e.id)&&!s.events.some(x=>x.id===e.id)&&nat(e.day)&&e.day>=s.day&&txt(e.reason),"invalid event identity/date/reason");
 ok(kind==="advance"||!s.plans.some(p=>p.status==="pending"&&p.due<e.day),"advance due recoveries first");
 // Keep fresh arrays and privately trusted, recursively frozen entries. Copy external
 // entries before freezing, so an input snapshot is never mutated or aliased.
 // P17: cohorts are never mutated here; a recursively frozen cohort (strategic snapshots) is shared, any other is copied.
 if(light){const t={...s,cohorts:s.cohorts.slice(),lots:s.lots.map(l=>({...l})),plans:s.plans.map(p=>({...p})),battles:FIGHTS.has(kind)?s.battles.map(b=>b.status==="reserved"?cp(b):b):s.battles.slice(),events:s.events.slice(),day:e.day};t.events.push(freezeJournalEntry({id:e.id,day:e.day,reason:e.reason,kind,input:cp(e)}));return t}
 let t=cp({...s,events:[],cohorts:[],battles:[]});t.battles=s.battles.map(ownBattle);t.cohorts=s.cohorts.map(c=>deepFrozen(c)?c:cp(c));t.events=s.events.map(safeJournalEntry);t.day=e.day;t.events.push(freezeJournalEntry({id:e.id,day:e.day,reason:e.reason,kind,input:cp(e)}));return t
}
function finish(t){working.delete(t);t.lots=t.lots.filter(l=>l.quantity);if(!light)validate(t);return t}
// The working copy of one step, by lot id and by what its pending recoveries hold. Late in a long war there are thousands
// of both, and looking through them all for every lot moved made each month, and opening a save, slower and slower.
// Only the steps below change a working copy: lots are added through add() alone, and plans through plan() and close().
const working=new WeakMap();
function index(t){let x=working.get(t);if(!x){x={lots:new Map(),held:new Map(),plans:new Map()};for(const l of t.lots)if(!x.lots.has(l.id))x.lots.set(l.id,l);for(const p of t.plans){if(!x.plans.has(p.id))x.plans.set(p.id,p);if(p.status==="pending")x.held.set(p.lotId,(x.held.get(p.lotId)??0)+p.quantity)}working.set(t,x)}return x}
const lot=(t,id)=>index(t).lots.get(id),held=(t,id)=>index(t).held.get(id)??0;
function add(t,l){const x=index(t);ok(pos(l.quantity)&&!x.lots.has(l.id),"invalid/new lot identity");t.lots.push(l);x.lots.set(l.id,l);return l}
function plan(t,p){const x=index(t);t.plans.push(p);x.plans.set(p.id,p);x.held.set(p.lotId,(x.held.get(p.lotId)??0)+p.quantity)}
function close(t,p,status){const x=index(t);p.status=status;x.held.set(p.lotId,x.held.get(p.lotId)-p.quantity)}
function debit(t,l,n){ok(pos(n)&&n<=l.quantity-held(t,l.id),"lot unavailable or scheduled");l.quantity-=n}
// Physical location is optional for the standalone roster. Strategic mode
// uses this same property on every lot, not a parallel inventory.
function place(s,e){
 let t=begin(s,e,"place");ok(Array.isArray(e.moves)&&e.moves.length,"placement moves required");
 for(let [i,m] of e.moves.entries()){
  let l=lot(t,m.lotId);ok(l&&l.status!=="committed"&&txt(m.place)&&m.place!==l.place,"invalid placement");
  // Whole-lot relocation preserves pending recovery identity.
  if(m.quantity===l.quantity){l.place=m.place;continue}
  debit(t,l,m.quantity);add(t,{...l,id:key(e.id,i),place:m.place,quantity:m.quantity,origin:e.id});
 }return finish(t)
}
function surrender(s,e){
 let t=begin(s,e,"surrender");ok(Array.isArray(e.moves)&&e.moves.length&&new Set(e.moves.map(m=>m.lotId)).size===e.moves.length&&txt(e.evidence),"explicit surrender evidence required");
 for(let [i,m] of e.moves.entries()){let l=lot(t,m.lotId),c=l&&cohort(t,l.cohortId);ok(l&&["ready","inactive","regrouping","wounded","damaged","disabled"].includes(l.status)&&B.allowed(c.domain).includes("captured")&&c.kind!=="administrative"&&txt(m.custodian)&&m.custodian!==l.owner,"invalid surrender lot");
  debit(t,l,m.quantity);add(t,{...l,id:key(e.id,i),status:"captured",custodian:m.custodian,quantity:m.quantity,origin:e.id})}return finish(t)
}
function registerDraft(s,e){
 let t=begin(s,e,"draft");ok(txt(e.stockId)&&!t.cohorts.some(c=>c.stockId===e.stockId)&&txt(e.faction)&&pos(e.quantity)&&txt(e.evidence),"explicit external draft stock required");
 let c={id:cid(e.stockId),stockId:e.stockId,roleStockId:null,faction:e.faction,profile:"draft horse",label:"external draft team",kind:"draft",domain:"creature",quantity:e.quantity,conditional:false,external:true,evidence:e.evidence};t.cohorts.push(c);add(t,{id:key(e.id,c.id),cohortId:c.id,owner:c.faction,custodian:c.faction,status:"inactive",quantity:c.quantity,origin:e.id});return finish(t)
}
function activate(s,e){
 let t=begin(s,e,"activate");ok(Array.isArray(e.moves)&&e.moves.length&&txt(e.evidence),"explicit mobilisation evidence required");
 for(let [i,m] of e.moves.entries()){let l=lot(t,m.lotId),c=l&&cohort(t,l.cohortId);ok(l?.status==="inactive"&&c.domain!=="nonfield"&&c.kind!=="administrative","nonfield/administrative or unavailable lot");debit(t,l,m.quantity);add(t,{...l,id:key(e.id,i),status:"ready",quantity:m.quantity,origin:e.id})}return finish(t)
}
// Build the exact Step 4 manifest from source inputs, never trust arbitrary
// external component claims. A local builder's source availability is superseded
// by the persistent lot reservation below.
function buildManifest(ledger,request){
 if(["SBG","WotR"].includes(request.system))return B.buildTabletop(ledger,request,request.options??{});
 ok(request.system==="LB"&&request.reservation&&request.config&&request.scale,"invalid LB request");
 let s=K.create(ledger,{day:request.reservation.day,assumption:"Local source allocation only"});s=K.reserve(s,request.reservation);
 let cfg=request.specialRequest?T.prepare(ledger,request.config,request.specialRequest):request.config;
 ok(!request.config.evsTactical,"supply original config and specialRequest, not precompiled manifest");
 return B.build(ledger,s,request.reservation.id,request.scale,cfg,request.options??{})
}
function reserve(s,ledger,e){
 let t=begin(s,e,"reserve"),m=buildManifest(G.forRoster(ledger,s.genesis),e.request);ok(m.day===e.day&&!t.battles.some(b=>b.id===m.battleId),"duplicate or misdated battle");
 ok(Array.isArray(e.sides)&&e.sides.length===2&&e.sides.every(a=>Array.isArray(a)&&a.length&&a.every(txt))&&new Set(e.sides.flat()).size===e.sides.flat().length,"explicit disjoint side owners required");
 ok(e.lotPicks==null||Array.isArray(e.lotPicks)&&e.lotPicks.every(p=>txt(p?.lotId)&&pos(p.quantity)),"invalid designated lots");
 let picks=e.lotPicks?new Map():null;if(picks)e.lotPicks.forEach((p,i)=>{const x=picks.get(p.lotId);if(x){x.left+=p.quantity}else picks.set(p.lotId,{left:p.quantity,order:i})});
 // Canonical designation is strict: every named lot must exist, be ready in its owner's custody and hold
 // the whole named quantity; afterwards every named quantity must have been debited exactly.
 if(picks)for(const [id,p] of picks){const l=lot(t,id);ok(l&&l.status==="ready"&&l.owner===l.custodian&&p.left<=l.quantity-held(t,id),"designated lot "+id+" is missing, not ready or smaller than the named quantity")}
 let overrides=e.owners??{},locations=e.locations??{},usedLocations=new Set(),usedOwners=new Set(),allocations=[];
 // A current muster attests exact selected physical package and rider pairing;
 // no stale per-battle readiness certificate is reusable.
 let packages=(m.specialAssignments??[]).filter(a=>a.parts.some(p=>p.crewPer||p.kind==="marauder")||a.packageParts?.length||a.escort||a.draught).map(a=>a.id);
 ok((!m.components.some(c=>c.riderComponent)&&!packages.length)||txt(e.musterEvidence),"current rider/package muster required");
 for(let c of m.components){
  let id=componentCohort(c),p=cohort(t,id);ok(p&&p.domain===c.domain&&p.faction===c.faction&&p.profile===c.profile,"unknown or incompatible physical cohort "+c.stockId);
  let owner=overrides[c.id]??p.faction;if(Object.hasOwn(overrides,c.id))usedOwners.add(c.id);
  ok(e.sides[c.side].includes(owner)&&p.kind!=="nonfield"&&p.kind!=="administrative","owner/side or nonfield commitment mismatch");
  let location=locations[c.id];if(Object.hasOwn(locations,c.id)){ok(txt(location),"invalid commitment location");usedLocations.add(c.id)}
  let eligible=t.lots.filter(l=>(location===undefined||l.place===location)&&l.cohortId===id&&l.owner===owner&&l.custodian===owner&&l.status==="ready"),left=c.quantity,sources=[];
  // Designated lots (guided picks) are debited first, exactly as picked; other ready lots of the same
  // source only make up a part the picks do not cover. Old requests carry no picks and are unchanged.
  if(picks){const mine=eligible.filter(l=>picks.has(l.id)).sort((a,b)=>picks.get(a.id).order-picks.get(b.id).order);
   for(let l of mine){let p=picks.get(l.id),n=Math.min(left,p.left,l.quantity-held(t,l.id));if(n){debit(t,l,n);sources.push({lotId:l.id,quantity:n,prior:cp(l)});left-=n;p.left-=n}if(!left)break}
   // A source with designated lots is never made up from unselected lots of that source.
   // With a designation, every ordinary personnel component must be designated; only implicit companions
   // (paired mounts with their riders, creatures and hardware of packages) are still allocated by source.
   ok(mine.length||c.riderComponent||c.domain!=="personnel","no designated lots for "+c.stockId+": designate its troops or use a source-only request");
   if(mine.length){ok(left===0,"designated lots do not cover "+c.stockId+": "+left+" more needed; designate them or use a source-only request");eligible=[]}else eligible=eligible.filter(l=>!picks.has(l.id))}
  for(let l of eligible){let n=Math.min(left,l.quantity-held(t,l.id));if(n){debit(t,l,n);sources.push({lotId:l.id,quantity:n,prior:cp(l)});left-=n}if(!left)break}
  ok(left===0,"insufficient ready stock "+c.stockId+(c.roleStockId?" / "+c.roleStockId:""));
  let lid=key("commitment",m.battleId,c.id);add(t,{id:lid,cohortId:id,owner,custodian:owner,status:"committed",quantity:c.quantity,origin:e.id,battleId:m.battleId,...(location!==undefined?{place:location}:{})});allocations.push({componentId:c.id,lotId:lid,owner,sources});
 }
 if(picks)ok([...picks.values()].every(p=>p.left===0),"designated lots not used exactly: a named lot quantity matches no component of this battle");
 ok(Object.keys(locations).every(k=>usedLocations.has(k)),"unused commitment location");
 ok(Object.keys(overrides).every(k=>usedOwners.has(k)),"unused ownership override");
 t.battles.push({id:m.battleId,status:"reserved",manifest:m,sides:cp(e.sides),allocations,musterEvidence:e.musterEvidence??null});return finish(t)
}
function cancel(s,e){
 let t=begin(s,e,"cancel"),b=t.battles.find(b=>b.id===e.battleId);ok(b?.status==="reserved","active reservation required");
 for(let a of b.allocations){let l=lot(t,a.lotId);l.status="ready";delete l.battleId}b.status="cancelled";b.closedDay=e.day;return finish(t)
}
function validateRosterRoles(s,m,roster,refs){
 
 for(let line of roster.lines){
  let ref=line.reference&&refs.find(r=>r.table===line.reference.table&&r.line===line.reference.line&&r.system===roster.system);
  if(!ref||roster.system!=="SBG")continue;
  let known=s.cohorts.filter(c=>c.roleStockId&&c.faction===ref.faction&&(c.profile===ref.pool||c.sourceRolePool===ref.pool)&&P.roleMatch(c.label,ref.role));
  if(known.length)for(let part of line.members){let c=m.components.find(c=>c.id===part.componentId);if(c.origin==="ordinary"&&c.faction===ref.faction&&(c.profile===ref.pool||c.sourceRolePool===ref.pool))ok(c.roleStockId&&known.some(x=>x.roleStockId===c.roleStockId),"ordinary remainder cannot replace scarce command/specialist role")}
 }
}
function replayFates(s,b,doc,refs){
 ok(doc?.schema==="EVS-settlement-v1"&&doc.battleId===b.id&&same(doc.components.map(({counts,...x})=>x),b.manifest.components),"settlement differs from reserved physical manifest");
 let f=F.start(b.manifest);
 for(let e of doc.events){
  switch(e.kind){
   case "LB-result":f=F.recordLB(f,e.transcript,{...e,...(e.estimate?{estimatePolicy:e.estimate.policy,acceptEstimatedFates:true}:{} )});break;
   case "tabletop-result":{
    let roster=e.roster,plan=roster.lines.map(l=>({id:l.id,items:l.items,members:l.members,reference:l.reference??undefined,profile:l.profile,options:l.options,roleEvidence:l.roleEvidence,reason:l.reason,perItem:l.members.map(x=>({componentId:x.componentId,quantity:x.quantity/l.items}))}));
    let actual=P.pack(b.manifest,roster.scope,refs,plan);ok(same(actual,roster),"tabletop roster no longer matches source/recipe");validateRosterRoles(s,b.manifest,roster,refs);f=F.recordTabletop(f,roster,e);break;
   }
   case "cancelled-scope":f=F.cancel(f,e.scope,e);break;
   case "reserve-assessment":f=F.assessReserves(f,e);break;
   case "finalize":f=F.finalize(f,e);break;
   case "transfer":f=F.transfer(f,e);break;
   case "schedule":f=F.schedule(f,e);break;
   case "cancel-plan":f=F.cancelPlan(f,e);break;
   case "advance":f=F.advance(f,e);break;
   case "muster":f=F.muster(f,e);break;
   default:throw Error("unknown battle fate event");
  }
 }
 let verified=F.exportSettlement(f);
 // Replay uses journalled explicit reports (including any estimated rows).
 ok(same(verified,doc),"settlement journal/result mismatch");return verified
}
function settle(s,e,refs){
 let t=begin(s,e,"settle"),b=t.battles.find(b=>b.id===e.battleId);ok(b?.status==="reserved","battle already closed or missing");
 let doc=replayFates(t,b,e.settlement,refs);ok(doc.day===e.day,"settlement date mismatch");
 let custody=e.custody??{},used=new Set(),lotsByComponent=new Map();
 for(let c of doc.components){
  let a=b.allocations.find(a=>a.componentId===c.id),l=lot(t,a.lotId);l.quantity=0;
  let out={};for(let [status,n] of Object.entries(c.counts)){if(!n)continue;
   let custodian=l.owner;if(status==="captured"){custodian=custody[c.id];ok(txt(custodian)&&custodian!==l.owner&&(custodian==="unknown"||b.sides[1-c.side].includes(custodian)),"captured stock needs explicit opposing custody or unknown");used.add(c.id)}
   let lid=key("fate",b.id,c.id,status);add(t,{id:lid,cohortId:l.cohortId,owner:l.owner,custodian,status,quantity:n,origin:e.id,battleId:b.id,componentId:c.id,...(l.place!==undefined?{place:l.place}:{})});out[status]=lid;
  }lotsByComponent.set(c.id,out)
 }
 ok(Object.keys(custody).every(k=>used.has(k)),"unused capture custody");
 for(let p of doc.recoveryPlans.filter(p=>p.status==="pending")){let lid=lotsByComponent.get(p.componentId)?.[p.from];ok(lid&&p.due>=t.day,"invalid imported recovery");plan(t,{id:key(b.id,p.id),lotId:lid,from:p.from,to:p.to,quantity:p.quantity,due:p.due,status:"pending",evidence:p.evidence,origin:b.id})}
 b.status="settled";b.closedDay=e.day;b.settlement=cp(doc);return finish(t)
}
const transitions={ready:["inactive","regrouping","wounded","captured","missing","disabled","dead","damaged","destroyed"],inactive:["dead","destroyed","damaged","missing"],regrouping:["ready","wounded","captured","missing","disabled","dead"],wounded:["regrouping","missing","disabled","dead"],captured:["regrouping","wounded","damaged","ready","disabled","dead","destroyed"],missing:["regrouping","wounded","captured","damaged","ready","disabled","dead","destroyed"],unassessed:["ready","regrouping","wounded","captured","missing","disabled","dead","damaged","destroyed"],disabled:["dead"],damaged:["ready","destroyed","captured","missing"],dead:[],destroyed:[]};
function move(s,e){
 let t=begin(s,e,"move");ok(Array.isArray(e.moves)&&e.moves.length&&txt(e.evidence),"explicit disposition evidence required");
 for(let [i,m] of e.moves.entries()){
  let l=lot(t,m.lotId),c=l&&cohort(t,l.cohortId);ok(l&&transitions[l.status]?.includes(m.to)&&(m.to==="inactive"||B.allowed(c.domain).includes(m.to)),"invalid disposition transition");
  ok(!(c.domain!=="hardware"&&["captured","missing"].includes(l.status)&&m.to==="ready"),"living returned through regrouping");
  let owner=l.owner,custodian=owner;
  if(m.to==="captured"){ok(txt(m.custodian)&&m.custodian!==owner,"explicit capture custody");custodian=m.custodian}
  if(m.newOwner!==undefined){ok(l.status==="captured"&&l.custodian!=="unknown"&&m.newOwner===l.custodian&&c.domain==="hardware"&&["ready","damaged"].includes(m.to),"only explicit captured hardware appropriation supported");owner=m.newOwner;custodian=owner}
  debit(t,l,m.quantity);add(t,{...l,id:key(e.id,i),owner,custodian,status:m.to,quantity:m.quantity,origin:e.id})
 }return finish(t)
}
function schedule(s,e){
 let t=begin(s,e,"schedule");ok(Array.isArray(e.plans)&&e.plans.length,"recovery plans required");
 for(let p of e.plans){let l=lot(t,p.lotId);ok(l&&txt(p.id)&&!index(t).plans.has(p.id)&&pos(p.quantity)&&p.quantity<=l.quantity-held(t,l.id)&&nat(p.due)&&p.due>=t.day&&txt(p.evidence)&&({wounded:"regrouping",regrouping:"ready",damaged:"ready"})[l.status]===p.to,"invalid recovery plan");plan(t,{...cp(p),from:l.status,status:"pending",origin:e.id})}return finish(t)
}
function cancelPlan(s,e){let t=begin(s,e,"cancel-plan"),p=t.plans.find(p=>p.id===e.planId);ok(p?.status==="pending","pending plan required");close(t,p,"cancelled");return finish(t)}
function advance(s,e){
 let t=begin(s,e,"advance");
 for(let p of t.plans.filter(p=>p.status==="pending"&&p.due<=t.day).sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id))){let l=lot(t,p.lotId);ok(l&&l.status===p.from,"recovery cohort unavailable");close(t,p,"applied");p.appliedDay=p.due;debit(t,l,p.quantity);add(t,{...l,id:key("recovery",p.id),status:p.to,quantity:p.quantity,origin:e.id})}return finish(t)
}
// Battles and recoveries leave people of one kind, in one place and in the same state, spread over many small lots. This
// joins them into one lot, so that a long war does not grow slower and its save larger for nothing. Only people and things
// ready to use are joined, and scattered or wounded ones that will recover at the same time; losses keep the battle they
// belong to. Recoveries already carried out are dropped from the list.
function alike(s){
 const at=new Map(s.events.map(e=>[e.id,e.day+"|"+(e.kind==="advance")])),kept=new Set(s.plans.filter(p=>p.status==="pending").map(p=>p.lotId)),by=new Map();
 for(const l of s.lots){if(!["ready","regrouping","wounded"].includes(l.status)||kept.has(l.id))continue;
  const k=key(l.cohortId,l.owner,l.custodian,l.status,l.place??null,l.package??null,l.status==="ready"?null:at.get(l.origin)??null),a=by.get(k);if(a)a.push(l);else by.set(k,[l])}
 return [...by.values()].filter(a=>a.length>1)
}
const spare=s=>sum(alike(s),a=>a.length-1);
// New soldiers take the places of the dead and missing (trial, 2026-12-28; strategic_campaign.cjs says how many). The
// cohort grows by them and remembers how many joined it, so that its opening strength stays known.
const opened=c=>c.quantity-(c.raised??0);
function raise(s,e){
 let t=begin(s,e,"raise");ok(Array.isArray(e.moves)&&e.moves.length&&new Set(e.moves.map(m=>m.cohortId)).size===e.moves.length&&txt(e.evidence),"explicit new soldiers required");
 for(let [i,m] of e.moves.entries()){const at=t.cohorts.findIndex(c=>c.id===m.cohortId),c=t.cohorts[at];ok(c?.domain==="personnel"&&c.kind==="ordinary"&&!c.conditional&&pos(m.quantity)&&txt(m.place)&&serving(t,c.id)+m.quantity<=opened(c),"new soldiers can only fill places the dead and missing left");
  t.cohorts[at]={...c,quantity:c.quantity+m.quantity,raised:(c.raised??0)+m.quantity};add(t,{id:key(e.id,i),cohortId:c.id,owner:c.faction,custodian:c.faction,status:"ready",quantity:m.quantity,origin:e.id,place:m.place,raised:true})}
 return finish(t)
}
const LOST=["dead","missing"],serving=(s,id)=>sum(s.lots.filter(l=>l.cohortId===id&&!LOST.includes(l.status)),l=>l.quantity);
function tidy(s,e){
 let t=begin(s,e,"tidy");for(const [first,...rest] of alike({...t,events:s.events}))for(const l of rest){first.quantity+=l.quantity;l.quantity=0}
 t.plans=t.plans.filter(p=>p.status==="pending");return finish(t)
}
function availability(s){validate(s);return s.cohorts.map(c=>({...cp(c),owners:[...new Set(s.lots.filter(l=>l.cohortId===c.id).map(l=>l.owner))].map(owner=>({owner,counts:Object.fromEntries(["inactive","committed",...B.statuses].map(k=>[k,sum(s.lots.filter(l=>l.cohortId===c.id&&l.owner===owner&&l.status===k),l=>l.quantity)]))}))}))}
function inspect(s){validate(s);let out=new Map();for(let l of s.lots){let c=cohort(s,l.cohortId),k=key(l.owner,c.domain,l.status),x=out.get(k)??{owner:l.owner,domain:c.domain,status:l.status,quantity:0};x.quantity+=l.quantity;out.set(k,x)}return [...out.values()]}
// P03 (owner-approved 2026-12-20): stand a reserve package down or recall it. Whole lots keep their
// identity; a partial lot becomes a deterministic child with this event as origin. The package tag is a
// reference to physical lots, not a second inventory. Only ready<->inactive (personnel/hardware) or
// ready->ready (package animals, which stay fed on the military ledger) is allowed.
function packageLots(s,e){
 let t=begin(s,e,"package");ok(Array.isArray(e.moves)&&e.moves.length&&new Set(e.moves.map(m=>m.lotId)).size===e.moves.length&&txt(e.package)&&["stand-down","recall"].includes(e.mode),"explicit package moves required");
 for(let [i,m] of e.moves.entries()){
  let l=lot(t,m.lotId),c=l&&cohort(t,l.cohortId),down=e.mode==="stand-down";
  ok(l&&txt(m.place)&&pos(m.quantity)&&m.quantity<=l.quantity-held(t,l.id)&&!c.conditional&&c.domain!=="nonfield"&&c.kind!=="administrative","package lot unavailable");
  ok(down?l.status==="ready"&&!l.package:l.package===e.package&&l.status===(c.domain==="creature"?"ready":"inactive"),"invalid package transition");
  let status=c.domain==="creature"?"ready":down?"inactive":"ready",apply=x=>{x.status=status;x.place=m.place;if(down)x.package=e.package;else delete x.package};
  if(m.quantity===l.quantity){apply(l);continue}
  debit(t,l,m.quantity);let n={...l,id:key(e.id,i),quantity:m.quantity,origin:e.id};apply(n);add(t,n);
 }return finish(t)
}
function apply(s,ledger,refs,kind,e){switch(kind){case "tidy":return tidy(s,e);case "raise":return raise(s,e);case "package":return packageLots(s,e);case "place":return place(s,e);case "surrender":return surrender(s,e);case "draft":return registerDraft(s,e);case "activate":return activate(s,e);case "reserve":return reserve(s,ledger,e);case "cancel":return cancel(s,e);case "settle":return settle(s,e,refs);case "move":return move(s,e);case "schedule":return schedule(s,e);case "cancel-plan":return cancelPlan(s,e);case "advance":return advance(s,e);default:throw Error("unknown campaign event "+kind)}}
function replay(ledger,refs,document){let s=create(ledger,document.genesis);for(let event of document.events)s=apply(s,ledger,refs,event.kind,event.input);ok(same(s,document),"campaign snapshot/journal mismatch");return s}
api={spare,lightly,create,validate,partition,place,surrender,registerDraft,activate,buildManifest,reserve,cancel,settle,move,schedule,cancelPlan,advance,inspect,availability,apply,replay,cid,componentCohort,validateRosterRoles};

return api;
})();
globalThis.EVSModules["ledger_data.cjs"] = (function(){
"use strict";
let api;
"use strict";
// A war's army lists as plain numbers. A starting point names the file in books.lists, next to the 1693 ledger and price
// tables, and this builds the ledger and prices the game reads. Without lists the 1693 ledger stands untouched.
// The file holds:
//   peoples     [{people:"Gondor", troops:{"num":35000}, engines:{"avenger":300}, heroes:["Elrond", {...}]}], or
//               [{people:"Mordor", as1693:true}]   the 1693 list as it is; as1693:["one","other"] joins 1693 peoples under
//               a new name, and heroes, if given, take the place of the named heroes of 1693
//   troops      soldiers by troop id, with their captains, banner bearers and musicians in the number, not on top of it.
//               A rider has one horse. A troop id has to be in the 1693 ledger; its role, name, prices and share of
//               officers come from the largest 1693 army that has it.
//               Its grade comes from the opening's grades rule (troop_grades.cjs)
//   engines     engines by id; their crews are extra people (evs_tactical_manifest.cjs has the crew of each)
//   heroes      a name, or {name, count, general, note, like, SBG, WotR}. general is a Lost Battles code such as "IC". A
//               hero the price tables do not have is priced like one they have, or by SBG and WotR {profile, points, options}
const T=globalThis.EVSModules["evs_tactical_manifest.cjs"],MOUNTED=["HC","LC","CA"],VALUE={B:18,I:12,A:6};
const ok=(v,m)=>{if(!v)throw Error("Army lists: "+m)},sum=(a,f=x=>x)=>a.reduce((n,x)=>n+f(x),0),copy=x=>JSON.parse(JSON.stringify(x));
const counts=x=>Object.entries(x??{}).map(([id,n])=>{ok(Number.isSafeInteger(n)&&n>0,id+" has to be a whole number above nothing");return [id,n]});
const largest=(ledger,has,size)=>ledger.factions.filter(has).sort((a,b)=>size(b)-size(a))[0];
// The price lines of a 1693 people's troop or hero, for another people and so many times as many.
const priced=(refs,from,pools,name,share)=>refs.filter(r=>!r.independent&&r.faction===from&&pools.includes(r.pool)).map(r=>({...r,faction:name,maxItems:Math.max(1,Math.ceil(r.maxItems*share))}));
const plain=heroes=>(heroes??[]).map(h=>typeof h==="string"?{name:h}:h);
function heroes(ledger,refs,entry,row){
 const list=[],prices=[],{people:name}=entry;
 for(const h of plain(entry.heroes)){
  const id="named:"+h.name,quantity=h.count??1,known="named:"+(h.like??h.name),like=ledger.factions.find(f=>f.heroes.some(x=>x.id===known));ok(like||h.SBG&&h.WotR,name+": no prices for "+h.name);
  list.push({row:++row,pool:id,role:h.name,id,host:"",unit:"hero",quantity});
  if(like)prices.push(...priced(refs,like.faction,[known],name,quantity).map(r=>({...r,pool:id,...(r.role?{role:h.name}:{})})));
  else for(const system of ["SBG","WotR"])prices.push({table:system,system,faction:name,pool:id,profile:h[system].profile,options:h[system].options??"",unit:"hero",maxItems:quantity,points:h[system].points,priced:true,notes:h[system].notes??"",...(system==="SBG"?{role:h.name,dimensions:{personnel:1,creature:0,hardware:0}}:{host:"",size:1,primaryDomain:"personnel"})});
 }
 return {list,prices};
}
// A people of plain numbers.
function people(ledger,refs,entry){
 const {people:name}=entry,out={faction:name,sourceGroups:{},nativeAssets:[],specialAssets:[],heroes:[],attachments:[],groups:{},remainderPeople:[]},prices=[];let row=0;
 for(const [id,n] of counts(entry.troops)){
  const like=largest(ledger,f=>f.sourceGroups[id],f=>f.sourceGroups[id].quantity);ok(like,name+": no troop type "+id);
  const g=like.sourceGroups[id],rows=new Set(g.sourceRows.map(r=>r.row??"remainder "+r.remainderRow)),officers=like.attachments.filter(a=>rows.has(a.source?a.source+" "+a.row:a.row)).map(a=>({...a,pool:a.pool??a.id})),sourceRows=[];let left=n;
  for(const a of officers){const quantity=Math.round(a.quantity*n/g.quantity);if(!quantity)continue;ok((left-=quantity)>=0,name+": too few "+id+" for their officers");
   out.attachments.push({row:++row,pool:a.pool,role:a.role,id,host:"",unit:"personnel",quantity});sourceRows.push({row,quantity})}
  if(left)sourceRows.push({row:++row,quantity:left});
  out.sourceGroups[id]={id,role:g.role,quantity:n,sourceRows,quality:{A:n}};out.groups["A"+g.role]=(out.groups["A"+g.role]??0)+n;
  // A troop whose prices all stand under another id in a table (the Dunlending riders) gets them under its own.
  const mine=priced(refs,like.faction,[...new Set([id,...officers.map(a=>a.pool)])],name,n/g.quantity),own=new Set(mine.filter(r=>r.pool===id).map(r=>r.system));
  prices.push(...mine.map(r=>own.has(r.system)?r:{...r,pool:id}));
 }
 for(const [id,quantity] of counts(entry.engines)){
  const has=f=>f.specialAssets.find(a=>a.id===id&&a.unit==="engine"),like=largest(ledger,has,f=>has(f).quantity);ok(like,name+": no engine "+id);
  out.specialAssets.push({...has(like),row:++row,quantity});prices.push(...priced(refs,like.faction,[id],name,quantity/has(like).quantity));
 }
 const h=heroes(ledger,refs,entry,row);out.heroes=h.list;prices.push(...h.prices);
 const ordinary=sum(Object.values(out.sourceGroups),g=>g.quantity),riders=sum(Object.values(out.sourceGroups).filter(g=>MOUNTED.includes(g.role)),g=>g.quantity),engines=sum(out.specialAssets,a=>a.quantity),crews=sum(out.specialAssets,a=>a.quantity*T.crewPer[a.id]),named=sum(out.heroes,x=>x.quantity);
 ok(ordinary,name+" has no soldiers");
 out.audit={...Object.fromEntries(Object.keys(ledger.auditSum).map(k=>[k,0])),grossPeople:ordinary+crews+named,ordinaryPeople:ordinary,namedHeroesAndChampions:named,otherPersonnelResidual:crews,grossAnimals:riders,mountedRiderSlots:riders,engines,grossEngines:engines};
 return {people:out,prices};
}
// A people of the 1693 ledger, or several joined, with its own heroes if the file names them.
function kept(ledger,refs,entry){
 const names=entry.as1693===true?[entry.people]:entry.as1693,from=names.map(n=>ledger.factions.find(f=>f.faction===n));ok(from.every(Boolean)&&!entry.troops&&!entry.engines,"no 1693 list for "+entry.people);
 const prices=refs.filter(r=>!r.independent&&names.includes(r.faction));if(entry.as1693===true&&!entry.heroes)return {people:from[0],prices,same:true};
 const out={faction:entry.people,sourceGroups:{},audit:{},groups:{}},total=(a,b)=>{for(const [k,n] of Object.entries(b))a[k]=(a[k]??0)+n;return a};
 for(const k of ["nativeAssets","specialAssets","heroes","attachments","remainderPeople"])out[k]=from.flatMap(f=>copy(f[k]));
 for(const f of from){total(out.audit,f.audit);total(out.groups,f.groups);for(const g of Object.values(f.sourceGroups)){const o=out.sourceGroups[g.id];if(!o){out.sourceGroups[g.id]=copy(g);continue}
  ok(o.role===g.role,"unlike "+g.id);o.quantity+=g.quantity;o.sourceRows.push(...copy(g.sourceRows));total(o.quality,g.quality)}}
 if(!entry.heroes)return {people:out,prices:prices.map(r=>({...r,faction:entry.people}))};
 const old=out.heroes.filter(h=>h.id.startsWith("named:")),h=heroes(ledger,refs,entry,100000),more=sum(h.list,x=>x.quantity)-sum(old,x=>x.quantity);
 out.heroes=[...out.heroes.filter(x=>!old.includes(x)),...h.list];out.audit.namedHeroesAndChampions+=more;out.audit.grossPeople+=more;
 return {people:out,prices:[...prices.filter(r=>!old.some(x=>x.pool===r.pool)).map(r=>({...r,faction:entry.people})),...h.prices]};
}
function make(ledger,refs,lists){
 const factions=[],prices=[],line={},generals=copy(ledger.generals);ok(lists.peoples?.length,"no peoples");
 for(const r of refs)line[r.table]=Math.max(line[r.table]??0,r.line);
 for(const entry of lists.peoples){
  ok(!factions.some(f=>f.faction===entry.people),entry.people+" is listed twice");
  const x=(entry.as1693?kept:people)(ledger,refs,entry);factions.push(x.people);for(const r of x.prices)prices.push(x.same?r:{...r,line:++line[r.table]});
  for(const h of plain(entry.heroes))if(h.general){ok(VALUE[h.general[0]],h.name+": unknown general "+h.general);ok(!generals.some(g=>g[0]===h.name),h.name+" is a general already");generals.push([h.name,h.general,VALUE[h.general[0]],h.note??""])}
 }
 // The creatures of single regions belong to 1693 until a war's own file can place them.
 return {ledger:{...ledger,generals,factions,independent:[],auditSum:Object.fromEntries(Object.keys(ledger.auditSum).map(k=>[k,sum(factions,f=>f.audit[k]??0)]))},refs:prices};
}
api={make};

return api;
})();
globalThis.EVSModules["diplomacy.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Event-sourced referee diplomacy; no new physical assets or autonomous decisions.
const ok=(v,m)=>{if(!v)throw Error(m)},txt=x=>typeof x==="string"&&x.trim().length>0,pair=(a,b)=>JSON.stringify([a,b].sort()),clamp=n=>Math.max(-2,Math.min(2,n));
const PEOPLES=globalThis.EVSModules["peoples.cjs"],known=f=>Object.hasOwn(PEOPLES,f)?PEOPLES[f]:null;
function profile(f){let p=known(f)?.is??["Independent","Preserve local assets or pursue individual interests","Loss of home or autonomy","Case-by-case","Immediate threat or opportunity"];return {faction:f,alignment:p[0],ambition:p[1],fear:p[2],affinity:p[3],grievance:p[4],objective:p[1],note:"Provisional referee personality, not canonical allegiance or automatic mobilization."}}
const requests={"trade":{label:"Trade / minor concession",mod:1},"passage":{label:"Military passage",mod:0},"supply":{label:"Supply access",mod:-1},"assistance":{label:"Limited assistance",mod:-1},"non-aggression":{label:"Non-aggression pact",mod:0},"defensive-pact":{label:"Defensive pact",mod:-2},"alliance":{label:"Military alliance",mod:-3},"join-war":{label:"Join war against named opponent",mod:-3},"tribute":{label:"Tribute",mod:-2},"vassalage":{label:"Vassalage / submission",mod:-4},"truce":{label:"Truce",mod:0}};
const circumstances={"shared-interest":1,"shared-threat":2,"credible-protection":1,"fair-offer":1,"prior-betrayal":-2,"local-risk":-1,"distant-war":-1,"historic-grievance":-2,"overwhelming-force":2};
const attitudes=["Hostile","Unfriendly","Neutral","Friendly","Allied disposition"],levels=["None","Trade / political support","Transit or supplies","Local defence / limited expedition","Major expedition","Full participation (subject to reserves)"];
const samePair=(e,a,b)=>e.a===a&&e.b===b||e.a===b&&e.b===a,attemptKey=e=>JSON.stringify([e.a,e.b,e.request,e.request==="join-war"?e.opponent??null:null]);
function political(s,a,b){return a===b?"allied":s.relations.find(x=>samePair(x,a,b))?.kind??"neutral"}
// Peace terms setting (peaceTerms; absent in older campaigns): Good and Evil do not negotiate. A people of Men,
// Númenóreans excepted, may still end its war by submitting, on whichever side it fights: it stops fighting, lets the
// victor's armies through and feeds them. Elves, Dwarves, Orcs and Sauron never do. Peoples of one side, or of neither,
// make peace as before. Null where no peace can be asked for.
function camp(f){const a=profile(f).alignment;return a.startsWith("Good")?"good":a.startsWith("Evil")?"evil":"free"}
function terms(s,a,b){
 if(!s.peaceTerms||political(s,a,b)!=="hostile")return "peace";
 const first=(s.genesis.relations??[]).some(r=>r.kind==="hostile"&&samePair(r,a,b));
 return !first&&camp(a)===camp(b)?"peace":known(a)?.men?"submission":null}
// Whether a people has submitted to another and still keeps to it.
function submitted(s,a,b){return !!s.peaceTerms&&political(s,a,b)!=="hostile"&&view(s).agreements.some(x=>x.status==="active"&&x.submission&&x.a===a&&x.b===b)}
function view(s){
 const first=new Map((s.genesis.goodwill??[]).map(x=>[pair(x.a,x.b),x.value])),score=new Map(),agreements=new Map(),attempts=new Map(),notes=[];
 for(const e of s.events){
  if(e.kind==="relation")score.set(pair(e.a,e.b),e.relation==="hostile"?-2:e.relation==="allied"?2:0);
  if(e.kind!=="diplomacy")continue;
  if(e.action==="negotiate"){attempts.set(attemptKey(e),e);score.set(pair(e.a,e.b),e.result.attitudeAfter);if(e.result.agreement)agreements.set(e.id,{id:e.id,a:e.a,b:e.b,type:e.request,terms:e.terms,level:e.level,opponent:e.opponent??null,turn:e.turn,expires:e.expires??null,status:"active",...(e.result.submission?{submission:true}:{}),coerced:e.coercion,conditional:e.result.outcome==="counteroffer"})}
  else if(e.action==="end"){let a=agreements.get(e.agreement);if(a){a.status=e.breach?"breached":"ended";a.endedTurn=e.turn;score.set(pair(a.a,a.b),e.result.attitudeAfter)}}
  else if(e.action==="incident"){score.set(pair(e.a,e.b),e.result.attitudeAfter);notes.push(e)}
 }
 return {agreements:[...agreements.values()].map(a=>({...a,reviewDue:a.status==="active"&&a.expires!==null&&s.turn>=a.expires})),attempts,notes,attitude:(a,b)=>a===b?2:score.get(pair(a,b))??first.get(pair(a,b))??({hostile:-2,allied:2,neutral:0})[political(s,a,b)]}
}
// Trial setting (allyTrials.lostTowns): whether an enemy holds a town it took from a people of b's side, or from its ally.
// Then b counts that enemy as a threat to itself, however far away. A supply depot is no town.
function alarmed(s,b,enemy){
 if(!s.allyTrials?.lostTowns||b===enemy||camp(b)!=="free"&&camp(b)===camp(enemy))return false;
 const now=new Map(s.sites.map(d=>[d.id,d.owner]));
 return s.genesis.sites.some(d=>(d.production??0)>0&&d.owner!==enemy&&now.get(d.id)===enemy&&(camp(b)!=="free"&&camp(d.owner)===camp(b)||political(s,b,d.owner)==="allied"))}
// An ally asked again to join the same war after a refusal (owner's rule, 2026-12-25; gameplay numbers, not history).
// Each refusal halves the chance of a yes, and the penalty fades evenly over a year. An army of the enemy that has
// come into the ally's land since clears it at once, and so does a yes. percent: what is left of the ordinary chance.
const PATIENCE=Object.freeze({refusal:1/2,months:12});
function patience(s,a,b,opponent){
 const land=new Map(s.hexes.map(h=>[h.id,h.owner])),threat=s.groups.some(g=>g.owner===opponent&&land.get(g.hex)===b)||alarmed(s,b,opponent);let last=null,left=100;
 const at=turn=>last?left+(100-left)*Math.min(1,(turn-last.turn)/PATIENCE.months):100;
 for(const e of s.events)if(e.kind==="diplomacy"&&e.action==="negotiate"&&e.request==="join-war"&&e.a===a&&e.b===b&&e.opponent===opponent){
  if(e.result.agreement){last=null;left=100;continue}
  left=(e.again?.percent??at(e.turn))*PATIENCE.refusal;last=e}
 const cleared=!!last&&threat&&!last.again?.threat,percent=cleared?100:Math.round(at(s.turn));
 return {percent,threat,cleared,refused:last?.turn??null,recovers:last&&percent<100?last.turn+PATIENCE.months:null}
}
function diceOutcome(n){return n<=2?"outraged-refusal":n<=5?"refusal":n<=8?"counteroffer":n<=11?"agreement":"enthusiastic-agreement"}
function preview(s,e){
 ok(e&&["negotiate","end","incident"].includes(e.action)&&txt(e.evidence),"Diplomacy requires action and explicit referee rationale");const v=view(s);
 if(e.action==="end"){let a=v.agreements.find(x=>x.id===e.agreement&&x.status==="active");ok(a,"No active agreement");ok(typeof e.breach==="boolean","Explicit termination or breach required");return {attitudeAfter:clamp(v.attitude(a.a,a.b)-(e.breach?2:0))}}
 ok(s.factions.includes(e.a)&&s.factions.includes(e.b)&&e.a!==e.b,"Choose two distinct factions");let before=v.attitude(e.a,e.b);
 if(e.action==="incident"){ok([-2,-1,0,1,2].includes(e.change),"Incident change must be -2 to +2");return {attitudeBefore:before,attitudeAfter:clamp(before+e.change)}}
 ok(Object.hasOwn(requests,e.request)&&typeof e.coercion==="boolean"&&typeof e.acceptCounteroffer==="boolean","Invalid proposal");
 // Proposals to join a war carry what is left of the ally's patience; those of older saves don't.
 if(e.again!==undefined){const p=patience(s,e.a,e.b,e.opponent);ok(e.request==="join-war"&&e.again.percent===p.percent&&e.again.threat===p.threat,"The chance of a repeated proposal does not match the campaign");
  ok(e.method!=="dice"||p.percent===100||Number.isInteger(e.again.roll)&&e.again.roll>=1&&e.again.roll<=100,"A repeated proposal needs a second roll, 1 to 100")}
 else if(v.attempts.has(attemptKey(e)))ok(txt(e.changedCircumstance),"Repeat proposal requires a material changed circumstance");
 ok(Array.isArray(e.circumstances)&&new Set(e.circumstances).size===e.circumstances.length&&e.circumstances.every(k=>Object.hasOwn(circumstances,k))&&e.circumstances.length<=3,"Select at most three distinct circumstances");
 ok(!(e.circumstances.includes("shared-threat")&&e.circumstances.includes("credible-protection")),"Do not double-count threat and protection");
 ok(!e.circumstances.includes("overwhelming-force")||e.coercion,"Overwhelming force requires coercion");
 const asked=["truce","non-aggression","alliance"].includes(e.request)?terms(s,e.a,e.b):"peace";
 ok(asked!==null&&(asked==="peace"||e.request==="truce"),asked===null?"Good and Evil do not negotiate; only a people of Men, Númenóreans excepted, can submit":"This people can only submit: propose peace");
 const modifier=before+requests[e.request].mod+e.circumstances.reduce((n,k)=>n+circumstances[k],0)+(e.coercion?1:0);
 let outcome,total=null,tooSoon=false;
 if(e.method==="dice"){ok(Array.isArray(e.dice)&&e.dice.length===2&&e.dice.every(x=>Number.isInteger(x)&&x>=1&&x<=6),"Two explicit D6 results required");total=e.dice[0]+e.dice[1]+modifier;outcome=diceOutcome(total);if(!outcome.endsWith("refusal")&&e.again?.percent<100&&e.again.roll>e.again.percent){outcome="refusal";tooSoon=true}}
 else{ok(e.method==="direct"&&["outraged-refusal","refusal","counteroffer","agreement","enthusiastic-agreement"].includes(e.direct),"Choose a direct referee outcome");outcome=e.direct}
 const agreement=["agreement","enthusiastic-agreement"].includes(outcome)||outcome==="counteroffer"&&e.acceptCounteroffer;
 if(agreement){
  ok(txt(e.terms),"Accepted agreement requires specific terms");ok(Number.isInteger(e.level)&&e.level>=0&&e.level<=5,"Choose participation level");
  ok(e.expires==null||Number.isInteger(e.expires)&&e.expires>s.turn,"Review turn must be in the future");
  ok(!v.agreements.some(a=>a.status==="active"&&a.type===e.request&&(["alliance","truce","non-aggression","defensive-pact"].includes(a.type)?samePair(a,e.a,e.b):a.a===e.a&&a.b===e.b&&(a.type!=="join-war"||a.opponent===e.opponent))),"End existing agreement first");
  if(e.request==="join-war")ok(s.factions.includes(e.opponent)&&![e.a,e.b].includes(e.opponent),"Choose distinct opponent");
  if(["passage","supply"].includes(e.request))ok(political(s,e.a,e.b)!=="hostile","Negotiate a truce before granting access to an enemy");
 }
 let delta=outcome==="outraged-refusal"?-1:outcome==="enthusiastic-agreement"?1:0;if(e.coercion)delta--;
 return {outcome,modifier,total,agreement,attitudeBefore:before,attitudeAfter:clamp(before+delta),...(asked==="submission"&&agreement?{submission:true}:{}),...(tooSoon?{tooSoon}:{})}
}
function apply(s,e,api){
 let result=preview(s,e);ok(JSON.stringify(result)===JSON.stringify(e.result),"Diplomacy result does not match recorded decision");
 if(e.action==="negotiate"&&result.agreement){
  if(e.request==="passage"||e.request==="supply"){let p=s.permissions.find(x=>x.actor===e.a&&x.owner===e.b);api.permission(e.a,e.b,e.request==="passage"||!!p?.transit,e.request==="supply"||!!p?.supply)}
  if(e.request==="alliance")api.relation(e.a,e.b,"allied");
  if(e.request==="join-war")api.relation(e.b,e.opponent,"hostile");
  if(["truce","non-aggression"].includes(e.request)&&political(s,e.a,e.b)==="hostile")api.relation(e.a,e.b,"neutral");
  if(result.submission)api.permission(e.b,e.a,true,true);
 }
 if(e.action==="end"){let a=view(s).agreements.find(x=>x.id===e.agreement);
  if(["passage","supply"].includes(a.type)){let p=s.permissions.find(x=>x.actor===a.a&&x.owner===a.b);api.permission(a.a,a.b,a.type!=="passage"&&!!p?.transit,a.type!=="supply"&&!!p?.supply)}
  if(a.type==="alliance"&&political(s,a.a,a.b)==="allied")api.relation(a.a,a.b,"neutral");
 }
 return result
}
function standing(s,f){
 const v=view(s),agreements=v.agreements.filter(a=>a.status==="active"&&a.b===f);
 const home=(s.genesis.sites??[]).filter(d=>d.owner===f),retained=home.filter(d=>s.sites.find(x=>x.id===d.id)?.owner===f).length;
 const patrons=agreements.filter(a=>["tribute","vassalage"].includes(a.type)).map(a=>({faction:a.a,type:a.type}));
 return {home:home.length,retained,patrons,occupation:home.length&&retained===0?"All opening sites lost":retained<home.length?"Some opening sites lost":"No opening sites lost",status:patrons.some(x=>x.type==="vassalage")?"Recorded vassal":patrons.length?"Recorded tributary":"No recorded subordination"}
}
function reviews(s){
 const v=view(s),out=[];
 for(const a of v.agreements.filter(a=>a.status==="active")){
  if(a.reviewDue)out.push({kind:"review",a:a.a,b:a.b,text:"Agreement review due: "+requests[a.type].label});
  if((a.type==="alliance"&&political(s,a.a,a.b)!=="allied")||(["non-aggression","truce","defensive-pact"].includes(a.type)&&political(s,a.a,a.b)==="hostile"))out.push({kind:"conflict",a:a.a,b:a.b,text:"Political status conflicts with "+requests[a.type].label+"; adjudicate breach"});
  if(["passage","supply"].includes(a.type)&&!s.permissions.some(p=>p.actor===a.a&&p.owner===a.b&&(a.type==="passage"?p.transit:p.supply)))out.push({kind:"conflict",a:a.a,b:a.b,text:"Recorded permission conflicts with "+a.type+" agreement"});
  if(a.type==="join-war"&&political(s,a.b,a.opponent)!=="hostile")out.push({kind:"conflict",a:a.a,b:a.b,text:"Intervention against "+a.opponent+" no longer matches political status; review agreement"});
  if(a.type==="defensive-pact"){for(const r of s.relations.filter(r=>r.kind==="hostile"&&(r.a===a.a||r.b===a.a||r.a===a.b||r.b===a.b))){const target=[a.a,a.b].includes(r.a)?r.a:r.b,enemy=target===r.a?r.b:r.a;if(![a.a,a.b].includes(enemy)&&s.groups.some(g=>g.owner===enemy&&s.hexes.find(h=>h.id===g.hex)?.owner===target))out.push({kind:"defence",a:a.a,b:a.b,text:target+" faces hostile army in controlled territory; review defence commitment"})}}
 }
 const prev=new Map((s.genesis.sites??[]).map(d=>[d.id,d.owner]));for(const d of s.sites){let p=prev.get(d.id);if(p&&p!==d.owner)out.push({kind:"occupation",a:p,b:d.owner,text:(d.name??d.id)+" changed control; review occupation / resistance"})}
 for(const z of s.sieges.filter(z=>z.status==="active")){let d=s.sites.find(d=>d.id===z.site);if(d)out.push({kind:"siege",a:z.attacker,b:d.owner,text:"Active siege at "+(d.name??d.id)+"; review peace, aid or surrender"})}
 const byHex=new Map(s.hexes.map(h=>[h.id,h])),border=new Set();
 for(const g of s.groups){
  const h=byHex.get(g.hex);if(!h)continue;
  for(const [q,r] of [[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]]){
   const n=byHex.get((h.q+q)+","+(h.r+r)),b=n?.owner,k=JSON.stringify([g.owner,b]);
   if(!b||b===g.owner||s.rules.terrainCost[n.terrain]===null||political(s,g.owner,b)!=="neutral"||s.permissions.some(p=>p.actor===g.owner&&p.owner===b&&p.transit)||border.has(k))continue;
   border.add(k);out.push({kind:"border",a:g.owner,b,text:g.id+" near neutral "+b+" territory; negotiate if intending passage"});
  }
  if(g.lastSupply?.deficit>0||g.shortage>0)out.push({kind:"supply",a:g.owner,text:g.id+" has a supply shortage; consider aid or access"});
 }
 for(const e of s.events.filter(e=>e.kind==="settle"&&e.turn===s.turn)){const b=s.engagements.find(b=>b.id===e.battleId);out.push({kind:"battle",text:"Battle "+e.battleId+" settled"+(b?" at "+b.hex:"")+"; review relevant alliances or submission if decisive"})}
 for(const [f,t] of Object.entries(s.genesis.releaseTurn??{}))if(t===s.turn)out.push({kind:"arrival",a:f,text:f+" released; review commitments if relevant"});
 if(s.turn>0&&s.turn%12===0)out.push({kind:"annual",text:"Annual diplomatic review; revisit only materially changed situations."});
 return out
}
api={PATIENCE,patience,alarmed,camp,terms,submitted,profile,requests,circumstances,attitudes,levels,political,view,diceOutcome,preview,apply,reviews,standing};

return api;
})();
globalThis.EVSModules["great_rivers.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Great rivers as barriers (owner 2026-12-30: on in new campaigns, for every people). An army that steps over one of these
// rivers away from a town or an old ford spends DAYS more there, to gather boats or build a bridge. At a town on the bank
// (its own hex) there is a bridge or a ferry, so whoever holds the town holds the crossing. Trains and bands are not slowed.
//  Seven days: Henry II took about a week over boats and a bridge on the Oder in 1005 (Thietmar, through D. Bachrach);
//  Caesar's bridge over the Rhine took ten (Gallic War 4.18). Which rivers count is a choice, from those that Tolkien
//  makes a line or a border in these wars: Anduin (Osgiliath), Lune (the line of the Lhûn), Gwathló (Tharbad), Isen (the Fords).
// The lines are the recovered map's own; it draws all of them as thin lines, whatever kind it calls them.
const DAYS=7,NAMES=["Anduin","Lune","Gwathló","Isen"],POLICY="great-rivers-2026-12-28";
const FORDS=["80,30","110,-18"]; // the Fords of Isen, and the ford of the Carrock (The Hobbit), as the map places them
const dirs=[[1,0],[0,1],[1,-1]],S3=Math.sqrt(3),point=h=>[1.5*h.q,S3*(h.r+h.q/2)],side=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0;
// The steps between neighbouring land hexes that cross a great river an odd number of times, so that a bend is no barrier.
function crossings(rivers,hexes,towns){
 const at=new Map(hexes.map(h=>[h.id,h])),free=new Set([...towns,...FORDS]),land=h=>h&&!["water","outside","review"].includes(h.terrain),out=[],parts=[];
 for(const [name,,pts] of rivers)if(NAMES.includes(name))for(let i=1;i<pts.length;i++)parts.push([pts[i-1],pts[i]]);
 const cells=new Map(),cell=(x,y)=>Math.floor(x/4)+","+Math.floor(y/4);
 for(const p of parts){const [[a,b],[c,d]]=p;for(let x=Math.floor(Math.min(a,c)/4)-1;x<=Math.floor(Math.max(a,c)/4)+1;x++)for(let y=Math.floor(Math.min(b,d)/4)-1;y<=Math.floor(Math.max(b,d)/4)+1;y++){const k=x+","+y,l=cells.get(k);if(l)l.push(p);else cells.set(k,[p])}}
 for(const h of hexes){if(!land(h))continue;const a=point(h),near=cells.get(cell(...a));if(!near)continue;
  for(const [dq,dr] of dirs){const y=at.get((h.q+dq)+","+(h.r+dr));if(!land(y)||free.has(h.id)||free.has(y.id))continue;const b=point(y);
   if(near.filter(([p,q])=>side(a,b,p)!==side(a,b,q)&&side(p,q,a)!==side(p,q,b)).length%2)out.push([h.id,y.id])}}
 return out;
}
api={DAYS,NAMES,FORDS,POLICY,crossings};

return api;
})();
globalThis.EVSModules["winter.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Winter slows campaigns (owner 2026-12-30: on in new campaigns, for every people). From December to February an army can
// march on 20 days of the month instead of 30. It eats on all of them, so a winter march also needs more food for the way.
//  Two thirds, from two sides: at 45 to 50 degrees north a day from December to February has 8.6 to 9.2 hours of light,
//  against 12.9 to 13.1 in the rest of the year (0.66 to 0.71). And Sherman's army, which made 10 to 15 miles a day from
//  Atlanta to the sea in November and December 1864, made 425 miles in 50 days (8.5 a day) through the Carolinas from
//  1 February to 23 March 1865. Sieges, battles and trains go on as before.
const DAYS=20,MONTHS=[12,1,2],POLICY="winter-2026-12-28";
const winter=c=>!!c&&MONTHS.includes(c.month);
api={DAYS,MONTHS,POLICY,winter};

return api;
})();
globalThis.EVSModules["camp_sickness.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Crowded camps fall sick (owner 2026-12-30: on in new campaigns, for every people). Where CROWD people or more of one side
// stand on a hex the whole month, away from a town of theirs, SICK thousandths of each army's fit soldiers fall ill. DEAD
// thousandths of those die; the rest come back after a month with food, like scattered troops. Being fed doesn't help:
// what hunger adds is a rule of its own.
//  100: at Harfleur in 1415 the lists show 1,330 sent home sick and 36 dead of about 11,300 in five weeks, a tenth a month
//  (A. Curry; other historians think the dead were many more). In the Union army of 1861-62, 104 of 1,000 were sick at any
//  time, which is also where a tenth a month settles when the sick are back in a month.
//  100 (of the sick): so 1% of the army a month. Our choice, between the 36 on the lists and the thousands of the chronicles.
//  The Union army lost 0.4% a month to disease and accident.
//  10,000: the camps that we have numbers for are of that size or larger. An army that marches is left out: a surgeon in
//  Mexico in 1846-47 counted far fewer sick on the march than in camp (Herrick).
// Elves and Dwarves do not fall ill (Tolkien, The Peoples of Middle-earth, "The Making of Appendix A", for the Dwarves).
// Nothing is said of Orcs, so they are taken like Men.
const POLICY="camp-sickness-2026-12-28",SICK=100,DEAD=100,CROWD=10000;
const HARDY=["Lindon","Eregion","Lórinand","Greenwood","Imladris","Khazad-dûm","Blue Mountains Dwarves","Northern Longbeards","Iron Hills"];
// The ill of one army: [{lotId, quantity, to}], shared evenly over its lots, which are its fit soldiers who can fall ill.
// taken: how many of them hunger has already laid low this month. Sickness only adds what is missing to its share.
function ill(lots,rate,taken=0){
 const out=[],all=lots.reduce((n,l)=>n+l.quantity,0),due=Math.max(0,Math.floor((all+taken)*rate.sick/1000)-taken);let seen=0,sick=0,dead=0;
 for(const lot of lots){seen+=lot.quantity;
  const s=Math.floor(seen*due/all)-sick;sick+=s;const d=Math.floor(sick*rate.dead/1000)-dead;dead+=d;
  if(d)out.push({lotId:lot.id,quantity:Math.min(d,s),to:"dead"});if(s>d)out.push({lotId:lot.id,quantity:s-d,to:"regrouping"})}
 return out;
}
api={POLICY,SICK,DEAD,CROWD,HARDY,ill};

return api;
})();
globalThis.EVSModules["replacements.cjs"] = (function(){
"use strict";
let api;
"use strict";
// New soldiers for the fallen (trial, 2026-12-28; off unless ordered, for every people). Each March a people gets back up to
// PERMILLE thousandths of its opening army, less the share of its own opening land that it no longer holds, and never more
// than its dead and missing. Prisoners keep their places, since they may come home. Only foot is replaced: horses are not.
//  40 a year: Rome replaced 278,891 dead in 6,543,340 man-years of service in the second century BC, 4.3% a year
//  (Rosenstein, Rome at War; the division is ours), rounded down.
//  Elves and Dwarves send 5.8% of their people to war at the start against 0.81% of Men. The same number of new soldiers
//  a head is then 40 x 0.81 / 5.8 = 5.6 thousandths of their armies, rounded down since both have few children.
const POLICY="replacements-2026-12-28",PERMILLE=40,FEW=5;
const FEW_CHILDREN=["Lindon","Eregion","Lórinand","Greenwood","Imladris","Khazad-dûm","Blue Mountains Dwarves","Northern Longbeards","Iron Hills"];
const MOUNTED=["HC","LC","CA","CH","EL"],ORDER="LAV"; // the lowest grade is filled first
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),base=c=>c.quantity-(c.raised??0);
// One people's new soldiers this March: [{cohortId, quantity}].
function due(roster,people,permille,share){
 const mine=roster.cohorts.filter(c=>c.faction===people&&c.domain==="personnel"&&c.kind!=="hero"&&!c.conditional);if(!mine.length||share<=0)return [];
 let left=Math.floor(sum(mine,base)*(FEW_CHILDREN.includes(people)?permille*FEW/PERMILLE:permille)/1000*share);if(!left)return [];
 const serving=new Map();for(const l of roster.lots)if(l.status!=="dead"&&l.status!=="missing")serving.set(l.cohortId,(serving.get(l.cohortId)??0)+l.quantity);
 const out=[];for(const c of mine.filter(c=>c.kind==="ordinary"&&!MOUNTED.includes(c.code?.slice(1))).sort((a,b)=>ORDER.indexOf(a.code[0])-ORDER.indexOf(b.code[0])||a.id.localeCompare(b.id))){const n=Math.min(left,base(c)-(serving.get(c.id)??0));if(n>0){out.push({cohortId:c.id,quantity:n});left-=n}if(!left)break}
 return out;
}
api={POLICY,PERMILLE,FEW,FEW_CHILDREN,due};

return api;
})();
globalThis.EVSModules["boats.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Food by boat (trial, 2026-12-31; off unless ordered, for every people). A besieged fortress on water that ships can sail
// is fed from a port of its own side on the same water, as Constantinople was in 717-18 and Lilybaeum in 250 BC. The boats bring
// the month's rations, so what is stored inside lasts. An enemy stops them by holding the river between the two (an army or a
// town within a hex of it), or a port on that water that lies nearer to the fortress than the one that sends the food.
// Water: the sea; the Anduin below the Falls of Rauros, for tall ships came up from the sea to the quays of Osgiliath (The
// Silmarillion); the Gwathló up to Tharbad (Unfinished Tales, "The Port of Lond Daer").
//  20 of 1,000 are eaten per 100 km, a fifth of what a supply train takes: in Diocletian's edict a load costs 1 by sea, 5
//  down a river, 10 up it and 52 by wagon (W. Scheidel). The rate up a river is taken for all of it.
//  1,500 km: how far the boats come at most, a month at 50 km a day. NEAR: a town within two hexes counts as a port, since the
//  map puts Pelargir that far from both the river and the sea. Both are gameplay choices.
const POLICY="food-by-boat-2026-12-31",LOSS=20,REACH=1500,NEAR=2,RIVERS=["Anduin","Gwathló"],MOUTH=3,KM=19.312;
const S3=Math.sqrt(3),dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]],id=(q,r)=>q+","+r,qr=h=>h.split(",").map(Number),around=h=>{const [q,r]=qr(h);return dirs.map(([a,b])=>id(q+a,r+b))};
const far=(a,b)=>{const [q,r]=qr(a),[u,v]=qr(b);return (Math.abs(q-u)+Math.abs(r-v)+Math.abs(q+r-u-v))/2};
function hexAt(x,y){let q=x/1.5,r=y/S3-q/2,a=Math.round(q),b=Math.round(r),c=Math.round(-q-r);const p=Math.abs(a-q),s=Math.abs(b-r),t=Math.abs(c+q+r);if(p>s&&p>t)a=-b-c;else if(s>t)b=-a-c;return id(a,b)}
// The ways between ports: [{a, b, km, banks}], banks being the hexes from which the river part of the way can be closed.
function ways(rivers,hexes,ports){
 // The sea is the largest stretch of water on the map.
 const wet=new Set(hexes.filter(h=>h.terrain==="water").map(h=>h.id)),seen=new Set();let sea=[];
 for(const w of wet){if(seen.has(w))continue;const body=[w];seen.add(w);for(const x of body)for(const y of around(x))if(wet.has(y)&&!seen.has(y)){seen.add(y);body.push(y)}if(body.length>sea.length)sea=body}
 const next=new Map(sea.map(x=>[x,[]])),river=new Set(),join=(a,b)=>{if(a!==b){next.get(a).push(b);next.get(b).push(a)}},shore=new Set(sea.filter(x=>around(x).some(y=>!wet.has(y))));
 for(const x of sea)for(const y of around(x))if(next.has(y))next.get(x).push(y);
 for(const [name,,pts] of rivers){if(!RIVERS.includes(name))continue;const line=[];
  for(let i=1;i<pts.length;i++){const [a,b]=[pts[i-1],pts[i]],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*4));for(let k=0;k<=n;k++){const h=hexAt(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n);if(line.at(-1)!==h)line.push(h)}}
  const mouth=[line[0],line.at(-1)].flatMap(e=>[...shore].map(x=>[far(e,x),e,x])).filter(x=>x[0]<=MOUTH).sort((a,b)=>a[0]-b[0])[0];if(!mouth)continue;
  for(const h of line)if(!next.has(h)){next.set(h,[]);river.add(h)}for(let i=1;i<line.length;i++)join(line[i-1],line[i]);join(mouth[1],mouth[2])}
 const quay=p=>[...next.keys()].filter(x=>far(x,p.hex)<=NEAR),at=ports.map(p=>[p,new Set(quay(p))]).filter(([,q])=>q.size),out=[];
 for(let i=0;i<at.length;i++){const [p,from]=at[i],back=new Map([...from].map(x=>[x,null])),step=new Map([...from].map(x=>[x,0])),queue=[...from];
  for(const x of queue)for(const y of next.get(x))if(!step.has(y)){step.set(y,step.get(x)+1);back.set(y,x);queue.push(y)}
  for(const [q,quays] of at.slice(i+1)){const end=[...quays].filter(x=>step.has(x)).sort((a,b)=>step.get(a)-step.get(b))[0];if(end===undefined)continue;const km=Math.round(Math.max(1,step.get(end))*KM);if(km>REACH)continue;
   const banks=new Set();for(let x=end;x!==null;x=back.get(x))if(river.has(x))for(const y of [x,...around(x)])banks.add(y);out.push({a:p.id,b:q.id,km,banks:[...banks].sort()})}}
 return out;
}
api={POLICY,LOSS,REACH,NEAR,RIVERS,ways};

return api;
})();
globalThis.EVSModules["short_rations.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Short rations behind the walls (trial, 2026-12-31; off unless ordered, for every people). A garrison that has been shut
// in for a whole month goes on half rations, so the rest of its food lasts twice as long, and the hunger puts part of it
// out of action until it is fed in full again. Boats that get through (boats.cjs) bring full rations.
//  When and how much: at Przemysl the first general cut came on 1 December 1914, 25 days after the siege began, and food
//  for three months lasted four and a half. At Kut rations for 60 days lasted 147, with horses and the town's grain.
//  Caesar on Alesia: "scarcely thirty days' corn", but a little longer "by a sparing distribution" (Gallic War 7.71).
//  Half is a round middle of those, 1.5 to 2.45 times as long; horses are not eaten here.
//  LOSS: of 1,000 fit soldiers with nothing to eat, 140 a month fall out, so 70 on half rations. At Przemysl a fifth had
//  fallen out by the start of March, three months after the cut (72 in 1,000 a month), and 28,000 of 107,000 were invalids
//  at the surrender on 22 March (78). Nobody dies of it here.
const POLICY="short-rations-2026-12-31",AFTER=1,SHARE=500,LOSS=140;
api={POLICY,AFTER,SHARE,LOSS};

return api;
})();
globalThis.EVSModules["economic_allocation_p02e.cjs"] = (function(){
"use strict";
let api;
"use strict";
// A single conserved SP budget, split into physical provisions and
// unconverted local military purchasing power. No purchasing power for capture,
// construction or conditional/delayed sites. All spending is journalled
// by the strategic order that causes it.
const ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const MODULE=100000,MODULE_PRICE=15000; // recovered v42 campaign.py build_depot
// Captured settlements (Angus 2026-12-22, decision card; the half is a gameplay judgement, not a sourced figure):
// once a journalled "captured-output" order sets it, a settlement held by anyone but its opening owner issues that
// share of its monthly SP as food from the month after its capture. It gives the captor no purchasing power, and
// output that finds no storage is lost. The opening owner's account stays suspended until the settlement is retaken.
// Absent = nothing for a captor, so older saves replay unchanged.
const CAPTURED_POLICY="captured-output-2026-12-22";
const output=(m,a,owner)=>owner===a.owner?a.monthlySP:Math.floor(a.monthlySP*(m.captured?.permille??0)/1000);
function setCaptured(s,permille){
 s.military.captured={policy:CAPTURED_POLICY,permille};
 for(const a of s.military.accounts){const d=s.sites.find(x=>x.id===a.site);if(d.owner===a.owner)continue;d.production=output(s.military,a,d.owner);a.capturedTurn??=s.turn}
}
// Call after the settlement has changed hands.
function capture(s,d){
 const m=s.military,a=m.accounts.find(a=>a.site===d.id);if(!a){d.production=0;return}
 d.production=output(m,a,d.owner);
 if(d.owner===a.owner)delete a.capturedTurn;else if(m.captured)a.capturedTurn=s.turn;
}
const captorIssue=(s,a,d,active)=>s.military.captured&&d&&d.owner!==a.owner&&a.capturedTurn<s.turn&&active(d,d.owner)?Math.min(d.production,d.capacity-d.stock):0;
function create(s){
 const policy=s.genesis.p02e;
 ok(Array.isArray(policy.accounts)&&new Set(policy.accounts.map(a=>a.site)).size===policy.accounts.length,"duplicate issue site");
 return {schema:"EVS-military-sp-v1",lastIssueTurn:0,accounts:policy.accounts.map(a=>{
  const d=s.sites.find(x=>x.id===a.site);
  ok(d&&d.owner===a.owner&&d.production===a.monthlySP&&nat(a.monthlySP)&&nat(a.firstIssueDebitSP)&&a.firstIssueDebitSP<=a.monthlySP,"invalid military allocation "+a.site);
  return {...a,issuedSP:0,convertedSP:0,constructionSP:0,purchaseSP:0,balanceSP:0,suspendedSP:0};
 })};
}
function issue(s,active){
 const m=s.military;ok(m.lastIssueTurn===s.turn,"duplicate/early military issue");
 for(const a of m.accounts){
  const d=s.sites.find(x=>x.id===a.site),eligible=d?.owner===a.owner&&active(d,a.owner);
  if(!eligible){
   a.suspendedSP+=a.monthlySP;const n=captorIssue(s,a,d,active);
   if(n){a.capturedSP=(a.capturedSP??0)+n;d.stock+=n;s.food.produced+=n}
   continue;
  }
  a.issuedSP+=a.monthlySP;a.balanceSP+=a.monthlySP;
  const charge=a.firstIssueDebitSP-a.purchaseSP;ok(charge<=a.balanceSP,"unfunded approved purchase");
  a.purchaseSP+=charge;a.balanceSP-=charge;
  const n=Math.min(a.balanceSP,d.capacity-d.stock);
  a.balanceSP-=n;a.convertedSP+=n;d.stock+=n;s.food.produced+=n;
 }
 m.lastIssueTurn=s.turn+1;
}
// The provisions issue() would convert this month, without changing anything: monthly SP plus
// previously saved balance, less any approved purchase still owed, up to free storage.
function forecast(s,active){
 const out=new Map();
 for(const a of s.military.accounts){
  const d=s.sites.find(x=>x.id===a.site);
  if(!(d?.owner===a.owner&&active(d,a.owner))){const n=captorIssue(s,a,d,active);if(n)out.set(d.id,n);continue}
  const balance=a.balanceSP+a.monthlySP-(a.firstIssueDebitSP-a.purchaseSP);
  out.set(d.id,(out.get(d.id)??0)+Math.max(0,Math.min(balance,d.capacity-d.stock)));
 }
 return out;
}
function constructionCost(capacity){return MODULE_PRICE*Math.ceil(capacity/MODULE)}
function payConstruction(s,owner,capacity,active){
 const price=constructionCost(capacity),a=s.military.accounts.filter(x=>x.owner===owner&&active(s.sites.find(d=>d.id===x.site),owner));
 ok(nat(price)&&price>0&&sum(a,x=>x.balanceSP)>=price,"insufficient unconverted military SP for paid depot construction ("+price+" SP)");
 let need=price;for(const x of a){const n=Math.min(need,x.balanceSP);x.balanceSP-=n;x.constructionSP+=n;need-=n;if(!need)break}
}
function validate(s){
 const m=s.military,p=s.genesis.p02e;
 ok(m?.schema==="EVS-military-sp-v1"&&m.lastIssueTurn===s.turn&&m.accounts.length===p.accounts.length,"invalid military ledger calendar");
 ok(m.captured===undefined||m.captured.policy===CAPTURED_POLICY&&nat(m.captured.permille)&&m.captured.permille<=1000,"invalid captured settlement output");
 for(let i=0;i<m.accounts.length;i++){
  const a=m.accounts[i],b=p.accounts[i],d=s.sites.find(x=>x.id===a.site);
  ok(a.site===b.site&&a.owner===b.owner&&a.monthlySP===b.monthlySP&&a.firstIssueDebitSP===b.firstIssueDebitSP&&d,"military issue identity changed");
  ok([a.issuedSP,a.convertedSP,a.constructionSP,a.purchaseSP,a.balanceSP,a.suspendedSP].every(nat),"negative/invalid military credit");
  ok(a.issuedSP+a.suspendedSP===s.turn*a.monthlySP&&a.issuedSP===a.convertedSP+a.constructionSP+a.purchaseSP+a.balanceSP&&a.purchaseSP===(a.issuedSP?a.firstIssueDebitSP:0),"military account not conserved "+a.site);
  ok(d.production===output(m,a,d.owner),"captured/foreign production credit");
  ok((a.capturedSP===undefined||nat(a.capturedSP)&&a.capturedSP<=a.suspendedSP)&&(m.captured&&d.owner!==a.owner?nat(a.capturedTurn)&&a.capturedTurn<=s.turn:a.capturedTurn===undefined),"invalid captured settlement record "+a.site);
 }
 ok(sum(m.accounts,a=>a.convertedSP+(a.capturedSP??0))===s.food.produced,"duplicate/unfunded provision issue");
 ok(s.sites.every(d=>m.accounts.some(a=>a.site===d.id)||d.production===0),"unauthorised production");
 return true;
}
api={CAPTURED_POLICY,setCaptured,capture,create,issue,forecast,payConstruction,constructionCost,validate};

return api;
})();
globalThis.EVSModules["strategic_campaign.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Strategic alpha: physical military assets exist only in unified_roster lots.
const U=globalThis.EVSModules["unified_roster.cjs"],Dip=globalThis.EVSModules["diplomacy.cjs"],Military=globalThis.EVSModules["economic_allocation_p02e.cjs"],Grades=globalThis.EVSModules["troop_grades.cjs"],Rivers=globalThis.EVSModules["great_rivers.cjs"],Raise=globalThis.EVSModules["replacements.cjs"],Winter=globalThis.EVSModules["winter.cjs"],Camps=globalThis.EVSModules["camp_sickness.cjs"],Boats=globalThis.EVSModules["boats.cjs"],Short=globalThis.EVSModules["short_rations.cjs"];
const cp=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,pos=n=>nat(n)&&n>0,txt=x=>typeof x==="string"&&x.trim().length>0,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),key=(...a)=>JSON.stringify(a);
const terrain={open:2,forest:3,hills:3,wetland:4,mountain:6,tundra:3,desolation:4,water:null,review:null};
// Gameplay parameter (owner choice, 2026-12): each day marched without food costs this many times the readiness an
// idle unfed day does, on top of the ordinary shortfall loss.
const HUNGRY_MARCH_EXTRA=2;
const defaults={monthDays:30,movement:30,terrainCost:terrain,roadCost:1,personFood:1,creatureFood:2,hardwareFood:0,attritionPermille:20,freightRange:12,edgeFreight:100000};
const hexId=(q,r)=>q+","+r,dist=(a,b)=>Math.max(Math.abs(a.q-b.q),Math.abs(a.r-b.r),Math.abs(a.q+a.r-b.q-b.r));
const indexes=new WeakMap(),places=new WeakMap(),verifiedHexes=new WeakMap(),verifiedPermissions=new WeakMap(),verifiedRosters=new WeakSet();
function ix(a){if(!trustedFrozen.has(a))return new Map(a.map(x=>[x.id,x]));let m=indexes.get(a);if(!m){m=new Map(a.map(x=>[x.id,x]));indexes.set(a,m)}return m}
const find=(a,id)=>trustedFrozen.has(a)?ix(a).get(id):a.find(x=>x.id===id),H=(s,id)=>find(s.hexes,id),G=(s,id)=>find(s.groups,id),D=(s,id)=>find(s.sites,id),C=(s,id)=>find(s.roster.cohorts,id),L=(s,id)=>find(s.roster.lots,id);
// Work remembered for the latest few maps or states only. In a long war every town that changes hands makes a new map, and
// Undo keeps many states: remembering the searches of all of them would fill the browser's memory.
function recent(most){const m=new Map();return {get(k){const v=m.get(k);if(v!==undefined){m.delete(k);m.set(k,v)}return v},set(k,v){m.delete(k);m.set(k,v);if(m.size>most)m.delete(m.keys().next().value)},delete:k=>m.delete(k)}}
const RECENT_MAPS=2,RECENT_STATES=8;
const groupPlace=id=>"group:"+id,sitePlace=id=>"site:"+id,fieldPlace=id=>"field:"+id;
function screenMap(csv){
 let rows=csv.trim().split(/\r?\n/);ok(rows.shift()==="column,row,terrain","unexpected terrain screen header");
 // Original screen coordinates retained. Convert odd-q offset into axial
 // using the registered grid's odd-column visible-row offset. This is a
 // candidate geometry crosswalk only, not a historical route assertion.
 return rows.map(l=>{let [x,y,t]=l.split(","),q=Number(x),v=Number(y);ok(nat(q)&&nat(v)&&Object.hasOwn(terrain,t),"invalid terrain screen row");
  let r=v-(q%2)-Math.floor(q/2);return {id:hexId(q,r),q,r,terrain:t,owner:null,sourceColumn:q,sourceRow:v,evidence:"TA3019 raster screen; SA terrain and ownership unadjudicated"}});
}
function relation(s,a,b){if(a===b)return "allied";return s.relations.find(x=>x.a===a&&x.b===b||x.a===b&&x.b===a)?.kind??"neutral"}
// Construction is a separate, explicit and revocable grant; owner retains the depot.
// Forward depots (owner idea 2026-12-23, journalled setting): an army may also build a depot on enemy land it stands on,
// and so occupies that hex. Neutral land still needs its owner's construction rights.
const forwardOnEnemy=(s,actor,owner)=>!!s.forwardDepots&&(owner===null||hostile(s,actor,owner));
function constructionFriend(s,actor,owner){return actor===owner||forwardOnEnemy(s,actor,owner)||owner!==null&&!hostile(s,actor,owner)&&s.permissions.some(p=>p.actor===actor&&p.owner===owner&&p.transit&&p.supply&&p.construction===true)}
const hostile=(s,a,b)=>a!==null&&b!==null&&relation(s,a,b)==="hostile";
const friendly=(s,a,b)=>a!==null&&b!==null&&relation(s,a,b)==="allied";
// Explicit neutral supply access permits manual transfers; automatic monthly draws remain allied-only.
// A faction with no settlement that produces food left (owner 2026-12-23). Its armies may join an ally, which then commands
// them (g.command), until one of its towns is freed; or, with no ally, surrender to an enemy rather than starve.
const townless=(s,f)=>!s.sites.some(d=>d.owner===f&&d.production>0);
const supplyFriend=(s,a,b)=>friendly(s,a,b)||a!==null&&b!==null&&!hostile(s,a,b)&&s.permissions.some(p=>p.actor===a&&p.owner===b&&p.supply);
function access(s,a,h,freight=false){return h.owner===a||friendly(s,a,h.owner)||h.owner===null&&!freight||!freight&&hostile(s,a,h.owner)||s.permissions.some(p=>p.actor===a&&p.owner===h.owner&&(freight?p.supply:p.transit))}
function lotsAt(s,p){let a=s.roster.lots;if(!trustedFrozen.has(a))return a.filter(l=>l.place===p);let m=places.get(a);if(!m){m=new Map();for(let l of a){let v=m.get(l.place)??[];v.push(l);m.set(l.place,v)}places.set(a,m)}return m.get(p)??[]}
function groupLots(s,id){return lotsAt(s,groupPlace(id))}
const aboard=l=>!["inactive","dead","destroyed","missing","unassessed"].includes(l.status);
function lotDemand(s,ls){return sum(ls.filter(aboard),l=>{let c=C(s,l.cohortId);return l.quantity*(c.domain==="personnel"?s.rules.personFood:c.domain==="creature"?s.rules.creatureFood:c.domain==="hardware"?s.rules.hardwareFood:0)})}
function demand(s,g){return lotDemand(s,groupLots(s,g.id))}
const siteLots=(s,id)=>lotsAt(s,sitePlace(id));
const defended=(s,d)=>siteLots(s,d.id).some(l=>l.owner===d.owner&&l.status==="ready"&&!l.package&&["personnel","creature"].includes(C(s,l.cohortId).domain));
function present(s,g){return groupLots(s,g.id).some(l=>aboard(l)&&l.status!=="captured")}
function combatReady(s,g){return groupLots(s,g.id).some(l=>{let c=C(s,l.cohortId);return l.status==="ready"&&(c.domain==="personnel"&&!["crew","administrative","marauderCrew"].includes(c.kind)||c.domain==="creature"&&!["pairedMount","draft","mount"].includes(c.kind))})}
// Losses to hunger in the field (owner 2026-12-29, every people). Set by a journalled "hunger-losses" order; absent in older campaigns. An army that
// went without any food for a month loses permille of its fit soldiers, on top of what a fed army loses, and in proportion
// if it went without part of it. gone: how many in a thousand of these are lost for good (dead, or home); the rest
// are scattered, and come back once fed. Garrisons and armies shut in a besieged fortress keep the older figure (attritionPermille), as hungry marches do.
const HUNGER_POLICY="hunger-losses-2026-12-28";
// Nobody in this army can fight: no soldier ready, only wounded, scattered and unarmed people.
const fighters=(s,g)=>sum(groupLots(s,g.id).filter(l=>{const c=C(s,l.cohortId);return l.status==="ready"&&(c.kind==="ordinary"||!!c.roleStockId)}),l=>l.quantity);
function calendar(s){let x=s.genesis.calendarStart;if(!x)return null;let n=x.month-1+s.turn;return {year:x.year+Math.floor(n/12),month:n%12+1,era:x.era??"S.A."}}
// Armies of one people alone in a hex are never in contact, so only shared hexes are looked at closely.
const met=recent(RECENT_STATES);
// Kept for states whose last order is complete; within an order armies still move.
function contacts(s){if(replaying||!journalMeta.has(s.events))return contactsNow(s);let k=met.get(s.groups);if(!k||k.roster!==s.roster||k.relations!==s.relations)met.set(s.groups,k={roster:s.roster,relations:s.relations,list:contactsNow(s)});return k.list.map(c=>({hex:c.hex,groups:c.groups.slice()}))}
function contactsNow(s){const owner=new Map(),shared=new Set();for(const g of s.groups){const o=owner.get(g.hex);if(o===undefined)owner.set(g.hex,g.owner);else if(o!==g.owner)shared.add(g.hex)}if(!shared.size)return [];
 let by=new Map();for(let g of s.groups.filter(g=>shared.has(g.hex)&&present(s,g))){let a=by.get(g.hex)??[];a.push(g);by.set(g.hex,a)}return [...by].flatMap(([hex,gs])=>gs.some(g=>gs.some(h=>hostile(s,g.owner,h.owner)))?[{hex,groups:gs.map(g=>g.id)}]:[])}
// Who holds a prisoner: the recorded custodian, or the other side of the battle when custody was left open.
function captors(s,l){return l.custodian!=="unknown"?[l.custodian]:(s.roster.battles.find(b=>b.id===l.battleId)?.sides??[]).filter(x=>!x.includes(l.owner)).flat()}
// Where a freed prisoner goes: scattered to the nearest safe settlement of their own, one with a month of food for them
// if there is one, joining an army of theirs that stands there. With no settlement, the nearest army; with neither, null.
// ended: the battle on that hex ends with this order, so its prisoners can leave.
function homeward(s,ended=null){
 const h=new Map(),spot=id=>{let x=h.get(id);if(!x){const [q,r]=id.split(",").map(Number);h.set(id,x={q,r})}return x},reserved=new Set(s.engagements.filter(x=>x.status==="reserved").map(x=>x.hex)),unsafe=new Set([...contacts(s).map(c=>c.hex),...s.sieges.filter(z=>z.status==="active").map(z=>D(s,z.site).hex),...reserved]);
 return l=>{const from=location(s,l.place)?.hex;if(!from||from!==ended&&reserved.has(from))return null;
  const near=(a,b)=>dist(spot(a.hex),spot(from))-dist(spot(b.hex),spot(from))||a.id.localeCompare(b.id),need=l.quantity*s.rules.personFood*s.rules.monthDays,safe=x=>x.owner===l.owner&&!unsafe.has(x.hex);
  const homes=s.sites.filter(safe).sort(near),home=homes.find(d=>d.stock>=need)??homes[0],army=s.groups.filter(g=>safe(g)&&present(s,g)&&(!home||g.hex===home.hex)).sort(near)[0];
  return army?groupPlace(army.id):home?sitePlace(home.id):null}
}
// The prisoners an order frees (owner 2026-12-24, every faction): when the army that holds them is beaten in battle, caught
// or surrenders, or the town that holds them is taken, the winners free all of their own people and of their allies.
// Those lying in nobody's custody on the field go free with the field.
const FREEING=["settle","overrun","capitulate","surrender-site","capture-site"];
function rescued(s,e){
 if(!FREEING.includes(e.kind))return [];
 const held=s.roster.lots.filter(l=>l.status==="captured"&&l.place&&C(s,l.cohortId).domain==="personnel");if(!held.length)return [];
 let winners,places,hex;const at=(hex,owners)=>s.groups.filter(g=>g.hex===hex&&owners(g.owner)).map(g=>groupPlace(g.id));
 if(e.kind==="settle"){const x=find(s.engagements,e.battleId),f=e.settlement?.scopes?.find(z=>z.id==="main")?.fieldPossession,sides=s.roster.battles.find(b=>b.id===e.battleId)?.sides;if(!x||!sides||f!==0&&f!==1)return [];
  winners=sides[f];hex=x.hex;places=at(hex,o=>sides[1-f].includes(o))}
 else if(e.kind==="overrun"||e.kind==="capitulate"){const to=G(s,e.to);if(!to)return [];winners=[to.owner];places=(e.groups??[e.group]).map(groupPlace)}
 else{const g=G(s,e.group),d=D(s,e.site);if(!g||!d)return [];winners=[g.owner];hex=d.hex;places=[sitePlace(d.id),...at(hex,o=>hostile(s,g.owner,o))]}
 const from=new Set(places),field=hex?fieldPlace(hex):null,own=o=>winners.some(w=>relation(s,w,o)==="allied"),foe=k=>winners.some(w=>hostile(s,w,k));
 return held.filter(l=>own(l.owner)&&(from.has(l.place)||l.place===field&&captors(s,l).length&&captors(s,l).every(foe)));
}
function rescue(s,e){const lots=rescued(s,e);if(!lots.length)return [];const to=homeward(s,e.kind==="settle"?find(s.engagements,e.battleId).hex:null);return lots.map(l=>({lotId:l.id,quantity:l.quantity,place:to(l)})).filter(m=>m.place)}
// A siege with defenders inside records who faced each other when the gates shut. That meeting is settled for now:
// it no longer waits for a battle, until an enemy of the besieger who was not there (a relief army) arrives.
const siegeAt=(s,hex)=>s.sieges.find(z=>z.status==="active"&&D(s,z.site).hex===hex);
function heldBySiege(s,c){const z=siegeAt(s,c.hex);return !!z?.groups&&z.storm!==s.turn&&c.groups.every(id=>z.groups.includes(id)||!hostile(s,G(s,id).owner,z.attacker))}
// A siege whose walls are stormed this month (order "storm") is a battle to be fought like any other.
const waiting=s=>contacts(s).filter(c=>!heldBySiege(s,c));
// Supply trains reach an army unless it faces an enemy. A besieger's camp is reached; the besieged are cut off.
function trainsReach(s,g,cs=contacts(s)){const c=cs.find(c=>c.hex===g.hex);if(!c)return true;const z=siegeAt(s,g.hex);return !!z&&heldBySiege(s,c)&&!hostile(s,g.owner,z.attacker)}
function besieged(s,id){return s.sieges.some(z=>z.site===id&&z.status==="active")}
function location(s,p){if(!p)return null;if(p.startsWith("group:"))return G(s,p.slice(6));if(p.startsWith("site:"))return D(s,p.slice(5));if(p.startsWith("field:")){let h=H(s,p.slice(6));return h?{hex:h.id,owner:null}:null}return null}
function validRelation(s,x){return txt(x.a)&&txt(x.b)&&x.a!==x.b&&s.factions.includes(x.a)&&s.factions.includes(x.b)&&["hostile","allied","neutral"].includes(x.kind)}
const P03_POLICY="p03-owner-2026-12-20",p03Foot=c=>c.domain==="personnel"&&c.kind==="ordinary"&&!c.roleStockId&&["HI","LI","AR","PH","LE","HO"].includes(c.code?.slice(1));
const LANDING_DAYS=60;
// The ally for whom this army's people would free a settlement: whoever held it when the war began (owner 2026-12-23).
function freedFor(s,captor,d){const first=s.genesis.sites?.find(x=>x.id===d.id)?.owner;return first&&first!==captor&&first!==d.owner&&friendly(s,captor,first)?first:null}
// The troops a delayed people still has waiting at one of its landing places.
const landingLots=(s,owner,site)=>s.roster.lots.filter(l=>l.place==="site:"+site&&l.owner===owner&&l.status==="inactive"&&!l.package&&["personnel","hardware","creature"].includes(find(s.roster.cohorts,l.cohortId).domain)&&find(s.roster.cohorts,l.cohortId).kind!=="administrative"&&!find(s.roster.cohorts,l.cohortId).conditional);
// Where each waiting force can land now: its own landing place, or another of that people's while the first is in
// enemy hands or an enemy army stands there. With no place free, all of them attack the one the fewest enemy soldiers
// hold, together (owner 2026-12-23). held: forces that cannot land anywhere, because nobody they are at war with holds it.
function weakestHeld(s,owner,places){
 const foes=d=>s.groups.filter(g=>g.hex===d.hex&&hostile(s,owner,g.owner)&&present(s,g)),men=d=>sum(foes(d),g=>sum(groupLots(s,g.id).filter(l=>l.status==="ready"&&find(s.roster.cohorts,l.cohortId).domain==="personnel"),l=>l.quantity));
 return places.filter(d=>hostile(s,owner,d.owner)||foes(d).length).map(d=>({d,men:men(d)})).sort((a,b)=>a.men-b.men||(a.d.id<b.d.id?-1:1))[0]?.d??null}
function landings(s){
 const out=[],held=[];for(const [owner,turn] of Object.entries(s.genesis.releaseTurn??{})){if(!turn||s.turn<turn)continue;
  const places=s.sites.filter(d=>landingLots(s,owner,d.id).length),open=s.sites.filter(d=>d.owner===owner&&activeSite(s,d,owner)),target=open.length?null:weakestHeld(s,owner,places);
  for(const d of places){const at=open.find(o=>o.id===d.id)??open[0];if(at)out.push({owner,from:d.id,at:at.id});else if(target)out.push({owner,from:d.id,at:target.id,assault:true});else held.push({owner,from:d.id})}}
 return {ready:out,held};
}
const released=(s,owner)=>s.turn>=(s.genesis.releaseTurn?.[owner]??0);
const foodTotal=s=>sum(s.sites,x=>x.stock)+sum(s.groups,x=>x.stock);
const journalMeta=new WeakMap();
function orderNumber(id){if(typeof id!=="string"||!/^order-[1-9][0-9]*$/.test(id))return 0;let n=Number(id.slice(6));return Number.isSafeInteger(n)?n:0}
function journalFacts(events){
 const memo=journalMeta.get(events);if(memo)return memo;
 ok(Array.isArray(events),"duplicate strategic identity");
 let ids=new Set(),lastTurn=-Infinity,maxOrder=0;
 for(let e of events){ok(txt(e.id)&&!ids.has(e.id),"duplicate strategic identity");ids.add(e.id);ok(e.turn>=lastTurn&&txt(e.reason),"bad strategic journal");lastTurn=e.turn;maxOrder=Math.max(maxOrder,orderNumber(e.id))}
 return {lastTurn,maxOrder}
}
function hasEventId(s,id){const n=orderNumber(id),meta=journalMeta.get(s.events);return n&&meta&&n>meta.maxOrder?false:s.events.some(e=>e.id===id)}
function completeJournal(t,s){
 const prior=journalFacts(s.events);let {lastTurn,maxOrder}=prior;
 for(let i=replaying?replaying.count:s.events.length;i<t.events.length;i++){let e=t.events[i];ok(e.turn>=lastTurn&&e.turn<=t.turn&&txt(e.id)&&txt(e.reason),"bad strategic journal");lastTurn=e.turn;maxOrder=Math.max(maxOrder,orderNumber(e.id));deepFreeze(e)}
 // What lightly() makes is thrown away, and freezing a list of thousands of orders for it takes time.
 if(replaying)replaying.count=t.events.length;else{if(!light)Object.freeze(t.events);trustedFrozen.add(t.events)}journalMeta.set(t.events,{lastTurn,maxOrder});
}
function trustedImmutable(x){return !!x&&typeof x==="object"&&trustedFrozen.has(x)}
// See lightly() in unified_roster.cjs. What comes out of it is not frozen or checked as a whole until keep() has done so.
let light=false;function lightly(f){const was=light;light=true;try{return U.lightly(f)}finally{light=was}}
function keep(s){for(const x of [s.roster,s.roster.lots,s.roster.cohorts])trustedFrozen.delete(x);deepFreeze(s.roster);trustedFrozen.add(s.roster);validate(s);return s}
// Where the lots of a roster stand and who holds them there, each combination once; and the packages they belong to.
// Kept for a frozen roster, because every order checks the state twice and a long war has thousands of lots.
const lotFacts=new WeakMap();
function factsOf(lots){
 let m=lotFacts.get(lots);if(m)return m;const places=new Map(),packages=new Set();
 for(const l of lots){if(l.package!==undefined)packages.add(l.package);if(!l.place)continue;const holder=l.status==="captured"?l.custodian:l.owner,committed=l.status==="committed",k=l.place+"|"+committed+"|"+holder;if(!places.has(k))places.set(k,{place:l.place,holder,committed})}
 m={places:[...places.values()],packages:[...packages]};if(trustedFrozen.has(lots))lotFacts.set(lots,m);return m}
const lotPlaces=lots=>factsOf(lots).places,lotPackages=lots=>factsOf(lots).packages;
function validate(s){
 if(light)return true;
 ok(s?.schema==="EVS-strategy-v1"&&["setup","orders"].includes(s.phase)&&nat(s.turn)&&s.day===s.roster.day&&s.day===s.genesis.roster.day+s.turn*s.rules.monthDays,"bad calendar");if(!verifiedRosters.has(s.roster)){U.validate(s.roster);if(trustedFrozen.has(s.roster))verifiedRosters.add(s.roster)}
 for(let a of [s.sites,s.groups,s.sieges,s.engagements])ok(Array.isArray(a)&&new Set(a.map(x=>x.id)).size===a.length&&a.every(x=>txt(x.id)),"duplicate strategic identity");
 ok(new Set(s.factions).size===s.factions.length&&s.factions.every(txt),"invalid factions");
 let hexSignature=JSON.stringify([s.factions,Object.keys(s.rules.terrainCost).sort()]);if(verifiedHexes.get(s.hexes)!==hexSignature){ok(Array.isArray(s.hexes)&&new Set(s.hexes.map(h=>h.id)).size===s.hexes.length&&s.hexes.every(h=>txt(h.id)),"duplicate strategic identity");ok(s.hexes.every(h=>Number.isSafeInteger(h.q)&&Number.isSafeInteger(h.r)&&h.id===hexId(h.q,h.r)&&Object.hasOwn(s.rules.terrainCost,h.terrain)&&(h.owner===null||s.factions.includes(h.owner))),"invalid hex");if(trustedFrozen.has(s.hexes))verifiedHexes.set(s.hexes,hexSignature)}
 const hexBy=ix(s.hexes),groupBy=new Map(s.groups.map(g=>[g.id,g])),siteBy=new Map(s.sites.map(d=>[d.id,d]));
 ok(s.sites.every(d=>hexBy.has(d.hex)&&nat(d.stock)&&nat(d.capacity)&&d.stock<=d.capacity&&nat(d.production)&&nat(d.recruitCap)&&nat(d.recruited)&&d.recruited<=d.recruitCap&&nat(d.fort)&&d.owner===hexBy.get(d.hex).owner&&txt(d.owner))&&new Set(s.sites.map(d=>d.hex)).size===s.sites.length,"invalid site");
 ok(s.groups.every(g=>hexBy.has(g.hex)&&s.factions.includes(g.owner)&&nat(g.stock)&&nat(g.capacity)&&g.stock<=g.capacity&&nat(g.spent)&&g.spent<=s.rules.movement&&nat(g.marchDays)&&g.marchDays<=s.rules.monthDays&&(g.clock===undefined||nat(g.clock)&&g.clock>=g.marchDays&&g.clock<=s.rules.monthDays)&&(g.hungry===undefined||nat(g.hungry)&&g.hungry<=s.rules.monthDays)&&(g.command===undefined||g.command!==g.owner&&s.factions.includes(g.command))),"invalid group");
 ok(s.relations.every(x=>validRelation(s,x))&&new Set(s.relations.map(x=>[x.a,x.b].sort().join("|"))).size===s.relations.length,"invalid relations");
 let permissionSignature=JSON.stringify(s.factions);if(verifiedPermissions.get(s.permissions)!==permissionSignature){ok(s.permissions.every(p=>s.factions.includes(p.actor)&&s.factions.includes(p.owner)&&p.actor!==p.owner&&typeof p.transit==="boolean"&&typeof p.supply==="boolean"&&(p.construction===undefined||typeof p.construction==="boolean"&&(!p.construction||p.transit&&p.supply))),"invalid permissions");if(trustedFrozen.has(s.permissions))verifiedPermissions.set(s.permissions,permissionSignature)}
 for(const {place,holder,committed} of lotPlaces(s.roster.lots)){let p=place.startsWith("group:")?groupBy.get(place.slice(6)):place.startsWith("site:")?siteBy.get(place.slice(5)):place.startsWith("field:")?hexBy.get(place.slice(6)):null;ok(p,"orphan physical location");if(place.startsWith("group:"))ok(p.owner===holder,"group custody/owner mismatch");if(committed)ok(place.startsWith("group:")||place.startsWith("site:"),"committed outside physical formation")}
 for(let z of s.sieges){let d=siteBy.get(z.site);ok(d&&nat(z.months)&&["active","lifted","captured"].includes(z.status)&&s.factions.includes(z.attacker),"invalid siege");if(z.status==="active")ok(d.fort>0&&hostile(s,z.attacker,d.owner)&&s.groups.some(g=>g.hex===d.hex&&g.owner===z.attacker&&present(s,g)),"siege has no besieger")}
 if(s.engagements.length){const battleBy=new Map(s.roster.battles.map(b=>[b.id,b]));for(let e of s.engagements){let b=battleBy.get(e.id);ok(b&&b.status===e.status&&hexBy.has(e.hex),"engagement/roster mismatch");if(e.status==="reserved")ok(e.groups.every(id=>groupBy.get(id)?.hex===e.hex),"reserved army moved")}}
 ok(nat(s.food.initial)&&nat(s.food.produced)&&nat(s.food.consumed)&&nat(s.food.discarded)&&(s.food.landed===undefined||nat(s.food.landed))&&foodTotal(s)===s.food.initial+s.food.produced+(s.food.landed??0)-s.food.consumed-s.food.discarded,"supply not conserved");
 if(s.packages!==undefined){ok(Array.isArray(s.packages)&&new Set(s.packages.map(p=>p.id)).size===s.packages.length&&s.packages.every(p=>txt(p.id)&&p.policy===P03_POLICY&&siteBy.has(p.site)&&s.factions.includes(p.owner)&&nat(p.turn)&&p.eligibleTurn===p.turn+1&&["reserve","recalled"].includes(p.status)),"invalid reserve package");const pk=new Map(s.packages.map(p=>[p.id,p]));ok(lotPackages(s.roster.lots).every(x=>pk.get(x)?.status==="reserve"),"lot tagged to an unknown or recalled package")}
 else ok(!lotPackages(s.roster.lots).length,"package lot without package record");
 ok(s.replacements===undefined||pos(s.replacements.permille)&&s.replacements.permille<=1000&&nat(s.replacements.raised),"invalid settings for new soldiers");
 ok(s.camps===undefined||["sick","dead","crowd"].every(k=>pos(s.camps[k]))&&s.camps.sick<=1000&&s.camps.dead<=1000,"invalid camp settings");
 ok(s.winter===undefined||pos(s.winter.days)&&pos(s.winter.full)&&s.winter.days<=s.winter.full&&s.winter.full<=30&&s.rules.movement===(Winter.winter(calendar(s))?s.winter.days:s.winter.full),"invalid winter settings");
 ok(s.rations===undefined||pos(s.rations.share)&&s.rations.share<=1000&&pos(s.rations.loss)&&s.rations.loss<=1000,"invalid settings for short rations");
 ok(s.boats===undefined||pos(s.boats.loss)&&s.boats.loss<=1000&&Array.isArray(s.boats.ways),"invalid settings for food by boat");
 ok(s.rivers===undefined||pos(s.rivers.days)&&Array.isArray(s.rivers.edges),"invalid river settings");
 ok(s.trains===undefined||s.trains.policy===TRAIN_POLICY&&nat(s.trains.rangeKm)&&s.trains.rangeKm<=400&&nat(s.trains.lossPermillePer100km)&&s.trains.lossPermillePer100km<=1000&&s.trains.metresPerHex===METRES_PER_HEX&&nat(s.trains.consumedByTrainsSP)&&(s.trains.haulage===undefined||s.trains.haulage===true&&s.rules.edgeFreight===HAUL_CAP)&&(s.trains.enemyLand===undefined||s.trains.enemyLand===true),"invalid supply train settings");
 ok(s.hunger===undefined||s.hunger.policy===HUNGER_POLICY&&pos(s.hunger.permille)&&s.hunger.permille<=1000&&nat(s.hunger.gone)&&s.hunger.gone<=1000,"invalid hunger setting");
 if(s.genesis.p02e)Military.validate(s);else ok(!s.military,"unexpected military ledger");
 ok(journalFacts(s.events).lastTurn<=s.turn,"bad strategic journal");return true
}
function create(ledger,options){
 ok(txt(options?.assumption)&&Array.isArray(options.hexes)&&options.hexes.length&&Array.isArray(options.factions)&&nat(options.roster?.day??0),"explicit map and initial readiness required");
 let rules={...defaults,...cp(options.rules??{}),terrainCost:{...terrain,...cp(options.rules?.terrainCost??{})}};
 ok(rules.monthDays===30&&pos(rules.movement)&&rules.movement<=30&&pos(rules.roadCost)&&pos(rules.personFood)&&nat(rules.creatureFood)&&nat(rules.hardwareFood)&&nat(rules.attritionPermille)&&rules.attritionPermille<=1000&&pos(rules.freightRange)&&pos(rules.edgeFreight)&&Object.values(rules.terrainCost).every(x=>x===null||pos(x)),"invalid provisional rule configuration");
 ok(Object.entries(options.releaseTurn??{}).every(([f,n])=>options.factions.includes(f)&&nat(n)),"invalid delayed release");
 ok(!options.calendarStart||pos(options.calendarStart.year)&&pos(options.calendarStart.month)&&options.calendarStart.month<=12,"invalid calendar start");
 let genesis=cp(options);genesis.roster.day=genesis.roster.day??0;
 let s={schema:"EVS-strategy-v1",genesis,rules,turn:0,day:genesis.roster.day,phase:"setup",factions:cp(options.factions),hexes:cp(options.hexes),sites:(options.sites??[]).map(d=>({...cp(d),recruited:0})),groups:[],relations:cp(options.relations??[]),permissions:cp(options.permissions??[]),roads:cp(options.roads??[]),blocked:cp(options.blocked??[]),sieges:[],engagements:[],freight:{},food:{initial:sum(options.sites??[],d=>d.stock),produced:0,consumed:0,discarded:0},roster:U.create(ledger,genesis.roster),events:[]};
 if(genesis.p02e){
  s.groups=genesis.p02e.groups.map(({slots,dailySP,...g})=>({...cp(g),spent:0,marchDays:0,shortage:0}));
  s.phase="orders";s.food.initial=foodTotal(s);s.military=Military.create(s);
  for(const g of genesis.p02e.groups){
   const a=s.groups.find(x=>x.id===g.id),ls=groupLots(s,g.id);
   ok(released(s,g.owner)&&H(s,g.hex).owner===g.owner&&g.slots===sum(ls,l=>l.quantity)&&g.slots<=genesis.p02e.slotCap&&g.dailySP===lotDemand(s,ls)&&g.stock===60*g.dailySP&&g.capacity===g.stock,"invalid full-roster opening group "+g.id);
  }
  for(const d of s.sites)ok(!siteLots(s,d.id).some(l=>l.status==="ready"&&(!released(s,l.owner)||l.owner!==d.owner)),"unlawful opening garrison");
 }
 for(let a of [...s.roads,...s.blocked])ok(Array.isArray(a)&&a.length===2&&H(s,a[0])&&H(s,a[1])&&dist(H(s,a[0]),H(s,a[1]))===1,"bad edge override");
 validate(s);return s
}
// Supply trains (owner decision 2026-12-20). Angus's baseline: direct overland supply range 100 km measured
// along the actual route, and 10% of the cargo consumed by the train per 100 km one-way (return trip
// included; Erdkamp 1998, Roth 1999). Set by a journalled "supply-trains" order; absent = off, so older
// saves replay unchanged. At month end an army is fed from friendly depots it can reach along hexes it may
// use for supply, nearest first (its own hex first, at no loss). Route length = hex steps x 12 miles
// (19,312 m). Train consumption is tallied separately (consumedByTrainsSP); trains do not use the
// depot-to-depot freight edge capacity, and there is no river or sea haulage here.
// Train haulage (owner decision 2026-12-21: the flat 100,000 SP per edge per month freight cap had no
// source). With haulage on, depot-to-depot freight pays the same train loss per hex of its path and has
// no flat monthly cap; rules.edgeFreight is set to HAUL_CAP so every planner sees no edge limit.
const TRAIN_POLICY="supply-trains-2026-12-20",METRES_PER_HEX=19312,HAUL_CAP=1e12;
function haulLoss(t,quantity,hexes){return t.trains?.haulage?Math.floor(quantity*t.trains.lossPermillePer100km*hexes*t.trains.metresPerHex/1e8):0}
// The map as the trains see it: every hex with its open neighbours. That depends on the ground alone, never on who holds
// it, so one campaign needs it once.
const grounds=new WeakMap();let searchNo=0;
function groundOf(s){
 const kind=JSON.stringify([s.blocked,s.rules.terrainCost]),own=trustedFrozen.has(s.genesis);let by=own?grounds.get(s.genesis):null;const known=by?.get(kind);if(known)return known;
 const cost=s.rules.terrainCost,at=new Map(s.hexes.map((h,i)=>[h.id,{id:h.id,i,q:h.q,r:h.r,open:cost[h.terrain]!=null,next:null,seen:0}])),shut=new Set(s.blocked.map(a=>[...a].sort().join("|")));
 const next=x=>{if(x.next)return x.next;const a=[];if(x.open)for(const [dq,dr] of [[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]]){const y=at.get(hexId(x.q+dq,x.r+dr));if(y?.open&&!shut.has([x.id,y.id].sort().join("|")))a.push(y)}return x.next=a};
 const ground={at,next,key:"g"+(++factNo)};if(own){if(!by)grounds.set(s.genesis,by=new Map());by.set(kind,ground)}return ground}
let factNo=0,lastSearched=null;const trainMemo=recent(RECENT_STATES),trainShared=recent(RECENT_MAPS),reached=new WeakMap(),facts=new Map(),rightsOf=new WeakMap();
function trainSources(s,g){
 const T=s.trains;if(!T||!T.rangeKm)return [];
 let known=trainMemo.get(s);if(!known){known=new Map();trainMemo.set(s,known)}const ask="#src|"+g.owner+"|"+g.hex,was=known.get(ask);if(was)return was.slice();
 const answer=trainSourcesNow(s,g,T);known.set(ask,answer);return answer.slice();
}
function trainSourcesNow(s,g,T){
 const reach=Math.floor(T.rangeKm*1000/T.metresPerHex);
 // Hex searches depend only on the map, blocked edges, rights and hostile positions: memoised per state, with the
 // state's present formations, contacts and sieges indexed once (these scans dominated openings with many depots).
 const memo=trainMemo.get(s);
 let X=memo.get("#ctx");if(!X){const owners=new Map();for(const x of s.groups)if(present(s,x)){const a=owners.get(x.hex)??[];a.push(x.owner);owners.set(x.hex,a)}
  const sieged=new Set(s.sieges.filter(z=>z.status==="active").map(z=>z.site));
  X={owners,sieged,siegeHexes:new Set([...sieged].map(id=>D(s,id).hex)),contactHexes:new Set(contacts(s).map(c=>c.hex))};memo.set("#ctx",X)}
 // Trains in enemy land (T.enemyLand): a train may cross enemy-owned hexes where no enemy army stands and no
 // unbesieged enemy fortress or garrison holds the ground. Without it, trains never enter enemy land.
 const mayCross=h=>access(s,g.owner,h,true)||!!T.enemyLand&&hostile(s,g.owner,h.owner);
 // Where the trains cannot go in this state: enemy armies, sieges and held enemy ground.
 let shut=memo.get("#shut|"+g.owner);if(!shut){shut=new Set([...[...X.owners].filter(([,os])=>os.some(o=>hostile(s,g.owner,o))).map(([id])=>id),...X.siegeHexes,...(T.enemyLand?s.sites.filter(d=>hostile(s,g.owner,d.owner)&&(d.fort>0||defended(s,d))).map(d=>d.hex):[])]);memo.set("#shut|"+g.owner,shut)}
 // Searches are shared between states with the same frozen map and ground, and the same peoples through whose land these
 // trains may pass and whose settlements they may use. Armies move all the time, but a search depends only on those that
 // stand where it could come, so it is filed under just these.
 // When some land changes hands, the searches that could not have come there still hold: they are taken from the map used last.
 let shared=null;if(trustedImmutable(s.hexes)){shared=trainShared.get(s.hexes);if(!shared||shared.size>12000){shared=new Map();trainShared.set(s.hexes,shared);
  const old=lastSearched;if(old&&old.hexes!==s.hexes&&old.hexes.length===s.hexes.length){const moved=[];let same=true;for(let i=0;i<s.hexes.length;i++){const a=s.hexes[i],b=old.hexes[i];if(a!==b){if(a.id!==b.id){same=false;break}if(a.owner!==b.owner)moved.push(a)}}if(same)shared.older={from:old.shared,moved}}
  if(old)old.shared.older=null}
  lastSearched={hexes:s.hexes,shared}}
 const kept=(key,make)=>{let v=memo.get(key);if(!v){v=make();memo.set(key,v)}return v};
 // Which peoples these are is a long text, so it is filed under a short number that stands for it.
 // They change only with a treaty, a war or a right of passage, so the answer is kept with the list of those rights.
 const rights=kept("#rights|"+g.owner,()=>{const ground=kept("#ground",()=>groundOf(s)),granted=trustedFrozen.has(s.permissions),pacts=kept("#pacts",()=>JSON.stringify([s.relations,s.factions,!!T.enemyLand])),ask=ground.key+"|"+g.owner+"|"+pacts;
  let by=granted?rightsOf.get(s.permissions):null;if(granted&&!by)rightsOf.set(s.permissions,by=new Map());const before=by?.get(ask);if(before)return before;
  const cross=new Set([...s.factions,null].filter(o=>mayCross({owner:o}))),friends=new Set(s.factions.filter(o=>supplyFriend(s,g.owner,o))),text=ground.key+"|"+JSON.stringify([[...cross],[...friends]]);let sig=facts.get(text);if(!sig)facts.set(text,sig="n"+(++factNo));const r={ground,cross,friends,sig};by?.set(ask,r);return r}),{ground,cross,sig}=rights;
 const shutBy=kept("#shutBy|"+g.owner,()=>[...shut].sort());
 const none=new Set(),unhindered=(from,limit)=>searched(g.owner+"|"+from+"|"+limit+"|"+sig,from,limit,()=>bfsNow(from,limit,none)),bfs=(from,limit)=>{const key=g.owner+"|"+from+"|"+limit;return kept(key,()=>{
  const free=unhindered(from,limit),near=shutBy.filter(h=>h!==from&&free.has(h));
  return near.length?searched(key+"|"+sig+"|"+near.join("|"),from,limit,()=>bfsNow(from,limit,shut)):free})};
 const fromShared=(key,make)=>{let v=shared?.get(key);if(!v){v=make();shared?.set(key,v)}return v};
 const searched=(key,from,limit,make)=>fromShared(key,()=>{const old=shared?.older,v=old?.from.get(key);if(!v)return make();const at=H(s,from);return old.moved.some(h=>dist(at,h)<=limit)?make():v});
 const bfsNow=(from,limit,shut)=>{const no=++searchNo,seen=new Map([[from,0]]),first=ground.at.get(from),queue=[first],far=[0];first.seen=no;
  for(let i=0;i<queue.length;i++){const n=far[i];if(n>=limit)break;for(const x of ground.next(queue[i]))if(x.seen!==no){x.seen=no;if(!shut.has(x.id)&&cross.has(s.hexes[x.i].owner)){seen.set(x.id,n+1);queue.push(x);far.push(n+1)}}}return seen};
 // Same test as activeSite(s,d,d.owner), on the indexed state.
 const friend=o=>rights.friends.has(o);
 const usable=d=>friend(d.owner)&&!X.contactHexes.has(d.hex)&&!X.sieged.has(d.id)&&!(X.owners.get(d.hex)??[]).some(o=>hostile(s,d.owner,o)),best=new Map();
 // The settlements this owner's trains may use in this state, by hex, in the order of the state's own list.
 // Two states with the same settlements open share one list, and with it what each search finds there.
 const open=kept("#open|"+g.owner,()=>{const m=new Map();for(const d of s.sites)if(usable(d))m.set(d.hex,{id:d.id,hex:d.hex});return fromShared("#open|"+[...m.values()].map(d=>d.id+"@"+d.hex).join("|"),()=>m)});
 // One search as far as any leg may go serves every shorter leg: a[1] is how many hexes away.
 const far=Math.max(reach,s.rules.freightRange),within=from=>{const near=bfs(from,far);let by=reached.get(near);if(!by)reached.set(near,by=new WeakMap());let a=by.get(open);if(!a){a=[];if(near.size<open.size){for(const [hex,n] of near){const d=open.get(hex);if(d)a.push([d,n])}}else for(const d of open.values()){const n=near.get(d.hex);if(n!==undefined)a.push([d,n])}by.set(open,a)}return a};
 // The whole answer, too, depends only on the enemies that stand where a leg from here or from an open settlement could
 // come. It is kept with the list of open settlements, so a month's orders do not work it out again after every step.
 let answers=null,ask="";if(shared&&T.haulage){
  let all=reached.get(open);if(!all)reached.set(open,all=new Map());const who=g.owner+"|"+sig+"|"+far;
  const facing=kept("#facing|"+g.owner,()=>{const hs=s.sites.filter(d=>friend(d.owner)).map(d=>d.hex),from=fromShared("#from|"+who+"|"+hs.join("|"),()=>{const all=new Set();for(const h of hs)for(const x of unhindered(h,far).keys())all.add(x);return all});return shutBy.filter(h=>from.has(h)).join(",")}),mine=open.has(g.hex)?null:unhindered(g.hex,far);
  ask=[who,g.hex,reach,s.rules.freightRange,T.lossPermillePer100km,T.metresPerHex,facing,mine===null?"":shutBy.filter(h=>mine.has(h)).join(",")].join("|");
  answers=all;const known=all.get(ask);if(known)return known;if(all.size>3000)all.clear()}
 const begin=[];for(const x of within(g.hex))if(x[1]<=reach){best.set(x[0].id,x[1]);begin.push(x)}
 // Train haulage (owner 2026-12-21): intermediate depots extend the network. Food may come from any depot
 // linked to a depot in direct range by depot-to-depot legs of at most freightRange hexes; the train's loss
 // is charged on the whole route length. Routes that would eat all the cargo are not offered.
 if(T.haulage){const maxHexes=Math.floor((1e8-1)/Math.max(1,T.lossPermillePer100km*T.metresPerHex)),done=new Set(),wait=[],later=(d,n)=>{(wait[n]??=[]).push(d)};for(const [d,n] of begin)later(d,n);
  // Nearest first; a depot reached again by a shorter way is dealt with there, and passed over later.
  for(let n=0;n<wait.length;n++)for(let i=0;i<(wait[n]?.length??0);i++){const cur=wait[n][i];if(done.has(cur.id))continue;done.add(cur.id);
   const room=Math.min(s.rules.freightRange,maxHexes-n);if(room<1)continue;
   for(const [d,k] of within(cur.hex))if(k<=room&&!done.has(d.id)){const m=n+k;if(m<(best.get(d.id)??Infinity)){best.set(d.id,m);later(d,m)}}}}
 const answer=[...best].map(([site,hexes])=>({site,hexes})).sort((a,b)=>a.hexes-b.hexes||a.site.localeCompare(b.site));answers?.set(ask,answer);return answer
}
// Food for the garrison (garrisonFood; absent in older campaigns; owner 2026-12-28, every people): a fortress keeps a quarter
// of what its storehouse holds when full for its garrison. The room is a year's food for the troops it began with, as in
// Agricola's forts (Tacitus, Agricola 22), so this feeds a quarter of them for a year. A quarter
// stayed on guard when armies marched out (owner 2026-12-28: sourced, not chosen): Alexander left 13,500 of 50,000 men
// with Antipater, 27% (Diodorus 17.17); Hannibal left 26,200 of about 117,000 in Spain, 22%, or 42,000 of 133,000, 32%,
// with those he sent to Africa (Livy 21.21-23). These were whole home armies, not the men of single fortresses.
// The garrison is the owner's armies there, smallest first, as many as that feeds for a year, and at least one. Other
// armies, supply trains and convoys get what is left over. Once the gates are shut everybody inside shares all of it.
const GARRISON_SHARE=4,GARRISON_DAYS=360;
function garrisonFood(s,d,g=null){
 if(!s.garrisonFood||!(d?.fort>0)||besieged(s,d.id))return 0;
 const here=s.groups.filter(x=>x.hex===d.hex&&x.owner===d.owner).map(x=>({id:x.id,n:demand(s,x)})).filter(x=>x.n>0).sort((a,b)=>a.n-b.n||(a.id<b.id?-1:1));if(!here.length)return 0;
 const kept=Math.floor(d.capacity/GARRISON_SHARE);if(!g)return kept;let eats=0;
 for(const [i,x] of here.entries()){eats+=x.n;if(i&&eats*GARRISON_DAYS>kept)break;if(x.id===g.id)return 0}return kept}
// What an army (or, without one, a convoy) may take out of a storehouse.
const spareFood=(s,d,g=null,stock=d.stock)=>Math.max(0,stock-garrisonFood(s,d,g));
function trainDraw(s,g,gap,stockOf,debit){
 let got=0,lost=0;if(!s.trains||gap<=0)return {got,lost};
 // keep / 1e8 is the share delivered: 1 - (permille per 100 km / 1000) x (route metres / 100,000).
 for(const x of trainSources(s,g)){if(gap<=0)break;const keep=1e8-s.trains.lossPermillePer100km*x.hexes*s.trains.metresPerHex,have=spareFood(s,D(s,x.site),g,stockOf(x.site));if(keep<=0||have<=0)continue;
  const take=Math.min(have,Math.ceil(gap*1e8/keep)),n=Math.min(gap,Math.floor(take*keep/1e8));debit(x.site,take);gap-=n;got+=n;lost+=take-n}
 return {got,lost}
}
function edge(s,a,b){let x=H(s,a),y=H(s,b),match=p=>p.includes(a)&&p.includes(b);ok(x&&y&&dist(x,y)===1&&!s.blocked.some(match)&&s.rules.terrainCost[x.terrain]!==null&&s.rules.terrainCost[y.terrain]!==null,"impassable or nonadjacent hex");return (s.roads.some(match)?s.rules.roadCost:s.rules.terrainCost[y.terrain])+ferry(s,a,b)}
// Food by boat (boats.cjs). The ports that can feed a besieged fortress now, the nearest first.
function boatSources(s,site){
 if(!s.boats)return [];const z=s.sieges.find(z=>z.site===site&&z.status==="active"),d=D(s,site);if(!z||!d)return [];
 const foe=o=>o!==null&&(hostile(s,d.owner,o)||o===z.attacker),near=s.boats.ways.filter(w=>w.a===site||w.b===site).map(w=>({...w,from:D(s,w.a===site?w.b:w.a)})).filter(w=>w.from).sort((a,b)=>a.km-b.km||(a.from.id<b.from.id?-1:1)),out=[];if(!near.length)return out;
 const armies=new Set(s.groups.filter(g=>foe(g.owner)&&present(s,g)).map(g=>g.hex)),towns=new Set(s.sites.filter(x=>foe(x.owner)&&(x.fort>0||x.production>0)).map(x=>x.hex));
 for(const w of near){if(foe(w.from.owner))break;if(!supplyFriend(s,d.owner,w.from.owner)||!activeSite(s,w.from,w.from.owner))continue;
  if(!w.banks.some(h=>h!==d.hex&&(armies.has(h)||towns.has(h))))out.push({site:w.from.id,km:w.km})}
 return out}
// What the boats bring at the end of a month: the rations of those inside that they don't carry themselves. stockOf: what
// lies in a storehouse then, before anybody eats.
function boatLoads(s,stockOf){
 const out=[],left=new Map();if(!s.boats)return out;
 for(const z of s.sieges){if(z.status!=="active")continue;const from=boatSources(s,z.site);if(!from.length)continue;const d=D(s,z.site),days=s.rules.monthDays;
  let gap=lotDemand(s,siteLots(s,d.id))*days+sum(s.groups.filter(g=>g.hex===d.hex&&g.owner!==z.attacker&&!friendly(s,g.owner,z.attacker)&&friendly(s,g.owner,d.owner)&&(g.owner===d.owner||z.groups?.includes(g.id))),g=>Math.max(0,demand(s,g)*(days-g.marchDays)-g.stock));
  for(const x of from){if(gap<=0)break;const keep=1e5-s.boats.loss*x.km,p=D(s,x.site);if(keep<=0)continue;
   const have=left.get(p.id)??Math.max(0,spareFood(s,p,null,stockOf(p.id))-lotDemand(s,siteLots(s,p.id))*days),take=Math.min(have,Math.ceil(gap*1e5/keep)),got=Math.min(gap,Math.floor(take*keep/1e5));if(got<=0)continue;
   left.set(p.id,have-take);gap-=got;out.push({site:d.id,from:p.id,take,got})}}
 return out}
// The share of its rations, in thousandths, that a shut-in garrison eats this month (short_rations.cjs).
function rationShare(s,site){const z=s.rations&&s.sieges.find(z=>z.site===site&&z.status==="active");return z&&z.months>=Short.AFTER&&!boatSources(s,site).length?s.rations.share:1000}
// The armies in crowded camps (camp_sickness.cjs): they stood still all month, away from a town of their side.
function camped(s){const towns=new Map(s.sites.filter(d=>d.fort>0||d.production>0).map(d=>[d.hex,d.owner]));
 const at=new Map(),people=g=>sum(groupLots(s,g.id).filter(l=>["ready","regrouping","wounded"].includes(l.status)&&C(s,l.cohortId).domain==="personnel"),l=>l.quantity);
 for(const g of s.groups){if(g.spent||g.marchDays)continue;const o=towns.get(g.hex);if(o!==undefined&&friendly(s,g.owner,o))continue;if(!at.has(g.hex))at.set(g.hex,[]);at.get(g.hex).push({g,n:people(g)})}
 return [...at.values()].flatMap(gs=>gs.filter(x=>sum(gs.filter(y=>friendly(s,x.g.owner,y.g.owner)),y=>y.n)>=s.camps.crowd).map(x=>x.g.id))}
// Every plan and march counts with rules.movement, so winter (winter.cjs) only sets that, at the turn of the month.
function season(t){const n=Winter.winter(calendar(t))?t.winter.days:t.winter.full;if(t.rules.movement===n)return;t.rules={...t.rules,movement:n};for(const g of t.groups)if(g.spent>n)g.spent=n}
// Days more that a step over a great river takes away from a bridge (great_rivers.cjs); 0 where the rule is off.
const riverEdges=new WeakMap();
function riverSet(s){const E=s.rivers?.edges;if(!E)return null;let m=riverEdges.get(E);if(!m)riverEdges.set(E,m=new Set(E.map(x=>[...x].sort().join("|"))));return m}
function ferry(s,a,b){const m=riverSet(s);return m?.has(a<b?a+"|"+b:b+"|"+a)?s.rivers.days:0}
function locked(s,g){return s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id))}
function localControl(s,g){return contacts(s).some(c=>c.hex===g.hex)||s.sieges.some(z=>z.status==="active"&&D(s,z.site).hex===g.hex)||s.sites.some(d=>d.hex===g.hex&&(d.fort>0||defended(s,d))&&hostile(s,g.owner,d.owner))}
// Food each depot will produce at the next month end, exactly as end-month issues it.
function issueForecast(s){
 if(s.military)return Military.forecast(s,(d,owner)=>activeSite(s,d,owner));
 return new Map(s.sites.filter(d=>!besieged(s,d.id)&&activeSite(s,d,d.owner)).map(d=>[d.id,Math.min(d.production,d.capacity-d.stock)]));
}
function activeSite(s,d,owner){if(!d||d.owner!==owner||besieged(s,d.id))return false;
 const here=s.groups.filter(g=>g.hex===d.hex&&present(s,g));return !here.some(g=>hostile(s,owner,g.owner)||here.some(h=>hostile(s,g.owner,h.owner)))}
// Freeze only deep copies, never mutate or freeze a caller-owned input. Unchanged immutable geometry/genesis can safely be reused between order snapshots.
const trustedFrozen=new WeakSet();
// P17: a frozen object whose values are all primitives is already deeply frozen, so leaves (hexes, lots,
// cohorts, most event fields) are frozen without a WeakSet entry; containers stay registered as before.
function deepFreeze(o){if(o&&typeof o==="object"&&!trustedFrozen.has(o)){let leaf=true;for(const k in o){const v=o[k];if(v&&typeof v==="object"){leaf=false;deepFreeze(v)}}if(leaf&&Object.isFrozen(o))return o;Object.freeze(o);if(!leaf||Array.isArray(o))trustedFrozen.add(o)}return o}
function frozenCopy(x){if(trustedFrozen.has(x))return x;const y=cp(x);deepFreeze(y);trustedFrozen.add(y);return y}
// The historical journal is append-only. Share only copied, recursively frozen event objects; the array is always new and the input remains untouched.
// The same copy as cp for plain data, without the text in between: entries that are undefined are left out.
function plain(x){if(x===null||typeof x!=="object")return x;if(Array.isArray(x)){const a=new Array(x.length);for(let i=0;i<x.length;i++)a[i]=x[i]===undefined?null:plain(x[i]);return a}const o={};for(const k in x){const v=x[k];if(v!==undefined)o[k]=v!==null&&typeof v==="object"?plain(v):v}return o}
// Opening a save goes through all its orders at once, and nobody ever sees the state between two of them. Then every order
// works on the same groups, sites and order list instead of copying them all, thousands of times over. What comes out is
// checked against the save, and if it differs the orders are gone through again with a copy for each (see journal()).
let replaying=null;
function cloneForOrder(s,e){let t=replaying?{...s}:plain({...s,genesis:null,hexes:null,roster:null,permissions:null,events:null});if(!replaying)t.events=journalMeta.has(s.events)?s.events.slice():s.events.map(frozenCopy);t.permissions=frozenCopy(s.permissions);t.genesis=frozenCopy(s.genesis);t.roster=frozenCopy(s.roster);t.hexes=["occupy","capture-site"].includes(e.kind)||e.kind==="depot"&&s.forwardDepots?frozenCopy(s.hexes).slice():frozenCopy(s.hexes);return t}
// The hexes themselves are shared and frozen; one that changes hands is replaced in the order's own list.
function changeHands(t,id,owner){const i=t.hexes.findIndex(h=>h.id===id);if(t.hexes[i].owner!==owner)t.hexes[i]={...t.hexes[i],owner}}
// The roster a completed order holds was deep-copied by the roster engine inside this call, so no caller owns it yet: freeze it in place once
// rather than deep-copying it again at the start of every later order (that repeated copy made long journal replays quadratic).
// The same change of hands on the same map gives the same map: forecasts found the same depots again and again, and every
// new map would start the route and supply searches afresh.
const handed=recent(RECENT_MAPS);
function sameHands(from,to){
 if(from.length!==to.length)return null;const moved=[];for(let i=0;i<to.length;i++)if(to[i]!==from[i]){const {owner:a,...x}=from[i],{owner:b,...y}=to[i];if(JSON.stringify(x)!==JSON.stringify(y))return null;moved.push([i,b])}
 let m=handed.get(from);if(!m){m=new Map();handed.set(from,m)}const k=JSON.stringify(moved);return {map:m.get(k)??null,keep:v=>{if(m.size>=24)m.clear();m.set(k,v)}}}
function apply(s,ledger,refs,e){if(resourceKind(e.kind))return applyResourceBatch(s,[e]);const t=applyOrder(s,ledger,refs,e);
 // A map the order copied is its own too: keep the one before if no hex changed hands, otherwise freeze the new one,
 // so that the route and supply searches can go on sharing their work.
 if(t.hexes!==s.hexes&&!trustedFrozen.has(t.hexes)){if(trustedFrozen.has(s.hexes)&&t.hexes.length===s.hexes.length&&t.hexes.every((h,i)=>h===s.hexes[i]))t.hexes=s.hexes;else{const known=trustedFrozen.has(s.hexes)?sameHands(s.hexes,t.hexes):null;if(known?.map)t.hexes=known.map;else{if(known){t.hexes.forEach((h,i)=>{if(h!==s.hexes[i])deepFreeze(h)});Object.freeze(t.hexes)}else deepFreeze(t.hexes);trustedFrozen.add(t.hexes);known?.keep(t.hexes)}}}
 if(t.roster!==s.roster&&light){for(const x of [t.roster,t.roster.lots,t.roster.cohorts])trustedFrozen.add(x);return t}if(t.roster!==s.roster&&!trustedFrozen.has(t.roster)){deepFreeze(t.roster);trustedFrozen.add(t.roster)}return t}
// A resource-only transaction cannot change terrain, permissions, formations, calendar,
// roster lots or engagements. Invariant checks on these fields are done at entry and exit;
// each sequential stock transfer and each freight edge retains its original checks.
const resourceKind=k=>k==="freight"||k==="load"||k==="unload"||k==="train-load";
function resourceContext(t){
 const siteMap=new Map(t.sites.map(d=>[d.id,d])),groupMap=new Map(t.groups.map(g=>[g.id,g])),contactHexes=new Set(contacts(t).map(c=>c.hex)),siegeSites=new Set(t.sieges.filter(z=>z.status==="active").map(z=>z.site)),siegeHexes=new Set([...siegeSites].map(id=>siteMap.get(id).hex)),occupied=new Map();
 for(let g of t.groups)if(present(t,g)){let a=occupied.get(g.hex)??[];a.push(g.owner);occupied.set(g.hex,a)}
 return {siteMap,groupMap,contactHexes,siegeSites,siegeHexes,occupied}
}
function applyResource(t,e,z){
 const getD=id=>{let d=z.siteMap.get(id);ok(d,"unknown site");return d},getG=id=>{let g=z.groupMap.get(id);ok(g&&!locked(t,g),"unknown or locked group");return g};
 const stockTransfer=(a,b,n)=>{ok(pos(n)&&a.stock>=n&&b.stock+n<=b.capacity,"insufficient food or storage");a.stock-=n;b.stock+=n};
 const live=()=>ok(t.phase==="orders","seal initial deployment first");
 switch(e.kind){
 case "load":{
  let d=getD(e.site),g=getG(e.group);ok(g.hex===d.hex&&supplyFriend(t,g.owner,d.owner)&&!z.contactHexes.has(g.hex)&&(!z.siegeSites.has(d.id)||g.owner===d.owner),"load requires friendly or explicitly supply-permitted local depot");ok(e.quantity<=spareFood(t,d,g)||e.quantity>d.stock,"this food is kept for the garrison");stockTransfer(d,g,e.quantity);break
 }
 case "unload":{
  let d=getD(e.site),g=getG(e.group);ok(g.hex===d.hex&&supplyFriend(t,g.owner,d.owner)&&!z.contactHexes.has(g.hex),"unload requires friendly or explicitly supply-permitted local depot");stockTransfer(g,d,e.quantity);break
 }
 case "freight":{
  live();let a=getD(e.from),b=getD(e.to);ok(a!==b&&supplyFriend(t,a.owner,b.owner)&&!z.siegeSites.has(a.id)&&!z.siegeSites.has(b.id)&&Array.isArray(e.path)&&e.path[0]===a.hex&&e.path.at(-1)===b.hex&&e.path.length>1&&e.path.length-1<=t.rules.freightRange&&new Set(e.path).size===e.path.length&&pos(e.quantity),"invalid supply route");
  for(let [i,h] of e.path.entries()){let x=H(t,h);ok(x&&access(t,a.owner,x,true)&&!(z.occupied.get(h)??[]).some(owner=>hostile(t,a.owner,owner))&&!z.siegeHexes.has(h),"blocked freight corridor");if(i){edge(t,e.path[i-1],h);let k=[e.path[i-1],h].sort().join("|");t.freight[k]=(t.freight[k]??0)+e.quantity;ok(t.freight[k]<=t.rules.edgeFreight,"shared edge freight capacity exceeded")}}
  // Train haulage: the train eats its share of the cargo on the way; the rest arrives.
  const lost=haulLoss(t,e.quantity,e.path.length-1);ok(a.stock>=e.quantity,"insufficient food or storage");ok(e.quantity<=spareFood(t,a),"this food is kept for the garrison");stockTransfer(a,b,e.quantity-lost);if(lost){a.stock-=lost;t.food.consumed+=lost;t.trains.consumedByTrainsSP+=lost}break
 }
 // Supply trains refill an army's carried reserve from depots in train range (owner 2026-12-21: "fill up the
 // reserve if it depletes"), nearest first, paying the same haulage loss as the monthly ration draw.
 case "train-load":{
  live();const g=getG(e.group);ok(t.trains?.rangeKm&&present(t,g)&&!z.contactHexes.has(g.hex)&&pos(e.quantity)&&g.stock+e.quantity<=g.capacity,"supply-train refill needs trains, a present army outside contact and free carrying capacity");
  const r=trainDraw(t,g,e.quantity,id=>getD(id).stock,(id,n)=>{getD(id).stock-=n});ok(r.got===e.quantity,"depots in train range cannot deliver "+e.quantity);
  g.stock+=r.got;if(r.lost){t.food.consumed+=r.lost;t.trains.consumedByTrainsSP+=r.lost}break
 }
 default:throw Error("resource batch requires freight, load, unload or train-load");
 }
}
function applyResourceBatch(s,events){
 validate(s);ok(Array.isArray(events)&&events.length>0,"nonempty resource batch required");
 const t=cloneForOrder(s,{kind:"freight"}),z=resourceContext(t),added=new Set();
 for(let e of events){ok(resourceKind(e.kind)&&txt(e.id)&&txt(e.reason)&&e.turn===s.turn&&!hasEventId(s,e.id)&&!added.has(e.id),"invalid or repeated strategic order");added.add(e.id);applyResource(t,e,z);t.events.push(cp(e))}
 completeJournal(t,s);validate(t);
 // Which depots the trains can reach depends on none of the food moved here.
 let reach=trainMemo.get(s);if(!reach)trainMemo.set(s,reach=new Map());trainMemo.set(t,reach);return t
}
function applyOrder(s,ledger,refs,e){
 validate(s);ok(txt(e.id)&&txt(e.reason)&&e.turn===s.turn&&!hasEventId(s,e.id),"invalid or repeated strategic order");
 let t=cloneForOrder(s,e),seq=0,event=(kind,x={})=>{t.roster=U.apply(t.roster,ledger,refs,kind,{...x,id:key("strategy",e.id,seq++),day:t.day,reason:e.reason})};
 const getG=id=>{let g=G(t,id);ok(g&&!locked(t,g),"unknown or locked group");return g},getD=id=>{let d=D(t,id);ok(d,"unknown site");return d};
 const place=moves=>{if(moves.length)event("place",{moves})};
 const consume=(g,n)=>{let paid=Math.min(g.stock,n);g.stock-=paid;t.food.consumed+=paid;return n-paid};
 const newGroup=(id,owner,hex,capacity,stock=0,spent=0,marchDays=0)=>{ok(txt(id)&&!G(t,id)&&nat(capacity)&&nat(stock)&&stock<=capacity,"invalid new group");let g={id,owner,hex,capacity,stock,spent,marchDays,shortage:0};t.groups.push(g);return g};
 const relocate=(moves,from,to,owner,allowed)=>{ok(Array.isArray(moves)&&moves.length&&new Set(moves.map(x=>x.lotId)).size===moves.length,"explicit distinct physical lots required");place(moves.map(m=>{let l=L(t,m.lotId);ok(l&&l.place===from&&l.owner===owner&&allowed.includes(l.status)&&!l.package&&pos(m.quantity)&&m.quantity<=l.quantity,"lot not available at origin");return {...m,place:to}}))};
 const stockTransfer=(a,b,n)=>{ok(pos(n)&&a.stock>=n&&b.stock+n<=b.capacity,"insufficient food or storage");a.stock-=n;b.stock+=n};
 const live=()=>ok(t.phase==="orders","seal initial deployment first");
 // Prisoners set free by this order. Written in the order, so that campaigns from before this rule replay as they were.
 const free=()=>{if(e.freed===undefined)return;const may=new Map(rescued(s,e).map(l=>[l.id,l]));
  ok(Array.isArray(e.freed)&&e.freed.length&&new Set(e.freed.map(m=>m.lotId)).size===e.freed.length,"explicit freed prisoners required");
  for(const m of e.freed){const l=may.get(m.lotId),dest=location(t,m.place);ok(l&&m.quantity===l.quantity,"only the winners' own people and their allies' held by the beaten side go free");ok(dest?.owner===l.owner&&!contacts(s).some(c=>c.hex===dest.hex)&&!s.sieges.some(z=>z.status==="active"&&D(s,z.site).hex===dest.hex),"prisoners return to a secure place of their own")}
  const rid=key("strategy",e.id,seq);event("move",{evidence:"Freed when the side that held them was beaten",moves:e.freed.map(m=>({lotId:m.lotId,quantity:m.quantity,to:"regrouping"}))});
  place(e.freed.map((m,i)=>({lotId:key(rid,i),quantity:m.quantity,place:m.place})).filter(m=>L(t,m.lotId).place!==m.place))};
 const siegeCleanup=()=>{for(let z of t.sieges.filter(z=>z.status==="active")){let d=D(t,z.site);if(!t.groups.some(g=>g.owner===z.attacker&&g.hex===d.hex&&present(t,g)))z.status="lifted"}};
 switch(e.kind){
 case "deploy":{
  ok(t.phase==="setup"&&txt(e.evidence),"initial placement requires setup and evidence");let d=getD(e.site);
  relocate(e.moves,undefined,sitePlace(d.id),d.owner,released(t,d.owner)?["inactive","ready"]:["inactive"]);break
 }
 case "seal":ok(t.phase==="setup","already sealed");t.phase="orders";break;
 case "diplomacy":{
  live();
  Dip.apply(t,e,{
   relation:(a,b,kind)=>{let x={a,b,kind};ok(validRelation(t,x)&&!t.engagements.some(x=>x.status==="reserved"),"invalid or mid-battle relation");ok(!t.sieges.some(z=>z.status==="active"&&[z.attacker,D(t,z.site).owner].includes(a)&&[z.attacker,D(t,z.site).owner].includes(b)),"lift siege first");t.relations=t.relations.filter(y=>![y.a,y.b].includes(a)||![y.a,y.b].includes(b));t.relations.push(x)},
   permission:(actor,owner,transit,supply)=>{ok(t.factions.includes(actor)&&t.factions.includes(owner)&&actor!==owner,"invalid transit permission");t.permissions=t.permissions.filter(p=>p.actor!==actor||p.owner!==owner);t.permissions.push({actor,owner,transit,supply})}
  });break
 }
 case "relation":{
  live();let x={a:e.a,b:e.b,kind:e.relation};ok(validRelation(t,x)&&txt(e.evidence)&&!t.engagements.some(x=>x.status==="reserved"),"invalid or mid-battle relation");
  ok(!t.sieges.some(z=>z.status==="active"&&[z.attacker,D(t,z.site).owner].includes(e.a)&&[z.attacker,D(t,z.site).owner].includes(e.b)),"lift siege first");t.relations=t.relations.filter(y=>![y.a,y.b].includes(x.a)||![y.a,y.b].includes(x.b));t.relations.push(x);break
 }
 case "permission":{
  live();ok(t.factions.includes(e.actor)&&t.factions.includes(e.owner)&&e.actor!==e.owner&&typeof e.transit==="boolean"&&typeof e.supply==="boolean"&&(e.construction===undefined||typeof e.construction==="boolean"&&(!e.construction||e.transit&&e.supply&&!hostile(t,e.actor,e.owner)))&&txt(e.evidence),"invalid transit/supply/construction permission");
  t.permissions=t.permissions.filter(p=>p.actor!==e.actor||p.owner!==e.owner);t.permissions.push({actor:e.actor,owner:e.owner,transit:e.transit,supply:e.supply,...(e.construction===undefined?{}:{construction:e.construction})});break
 }
 case "draft":{
  ok(!t.military,"new external draft acquisition requires an approved paid procurement rule");
  let d=getD(e.site);ok(activeSite(t,d,e.faction)&&txt(e.evidence),"draft acquisition needs controlled site and evidence");event("draft",{stockId:e.stockId,faction:e.faction,quantity:e.quantity,evidence:e.evidence});
  let l=t.roster.lots.find(l=>C(t,l.cohortId).stockId===e.stockId);place([{lotId:l.id,quantity:l.quantity,place:sitePlace(d.id)}]);break
 }
 case "recruit":{
  let d=getD(e.site);ok(released(t,d.owner)&&activeSite(t,d,d.owner)&&Array.isArray(e.moves)&&e.moves.length&&txt(e.evidence),"recruit requires secure site and evidence");
  let n=sum(e.moves,m=>m.quantity);ok(pos(n)&&d.recruited+n<=d.recruitCap,"local recruitment capacity exceeded");
  for(let m of e.moves){let l=L(t,m.lotId);ok(l?.place===sitePlace(d.id)&&l.owner===d.owner&&l.status==="inactive"&&!l.package,"recruits must come from located inactive stock (reserve packages use recall)")}
  event("activate",{moves:e.moves,evidence:e.evidence});d.recruited+=n;break
 }
 // A fleet brings a delayed people's waiting troops ashore as armies, each with LANDING_DAYS of food from overseas
 // (gameplay parameter, chosen by the owner 2026-12-23). Troops already mustered by hand are not waiting any more.
 case "landing":{
  live();ok(pos(t.genesis.releaseTurn?.[e.owner])&&released(t,e.owner)&&txt(e.evidence)&&Array.isArray(e.landings)&&e.landings.length&&new Set(e.landings.map(x=>x.from)).size===e.landings.length,"landing requires a released people from overseas");const attack=landings(t).ready.filter(x=>x.owner===e.owner&&x.assault);
  for(const x of e.landings){const d=getD(x.at);getD(x.from);
   ok(x.assault===undefined||x.assault===true,"invalid landing");if(x.assault)ok(attack.some(y=>y.from===x.from&&y.at===x.at),"a fleet attacks only when every landing place is in enemy hands, and then the most weakly held");
   else ok(d.owner===e.owner&&activeSite(t,d,e.owner),"a fleet lands only at a secure place of its own");
   const moves=landingLots(t,e.owner,x.from).map(l=>({lotId:l.id,quantity:l.quantity}));ok(moves.length,"nobody is waiting to land");
   const before=new Set(t.roster.lots.filter(l=>l.status==="ready").map(l=>l.id));event("activate",{moves,evidence:e.evidence});
   const ashore=t.roster.lots.filter(l=>l.place===sitePlace(x.from)&&l.owner===e.owner&&l.status==="ready"&&!before.has(l.id)),food=lotDemand(t,ashore)*LANDING_DAYS;
   const g=newGroup(x.group,e.owner,d.hex,food,food);place(ashore.map(l=>({lotId:l.id,quantity:l.quantity,place:groupPlace(g.id)})));t.food.landed=(t.food.landed??0)+food}
  break
 }
 case "form":{
  let d=getD(e.site);ok(released(t,d.owner)&&activeSite(t,d,d.owner),"form at secure owned site after release");let g=newGroup(e.group,d.owner,d.hex,e.capacity);
  relocate(e.moves,sitePlace(d.id),groupPlace(g.id),g.owner,["ready","regrouping","wounded","damaged"]);if(e.stock)stockTransfer(d,g,e.stock);break
 }
 case "garrison":{
  live();let d=getD(e.site);ok(released(t,d.owner)&&!t.engagements.some(x=>x.status==="reserved"&&x.hex===d.hex)&&(besieged(t,d.id)||t.groups.some(g=>g.hex===d.hex&&hostile(t,d.owner,g.owner)&&present(t,g))),"emergency garrison only at threatened owned site without active battle");let g=newGroup(e.group,d.owner,d.hex,e.capacity);
  relocate(e.moves,sitePlace(d.id),groupPlace(g.id),g.owner,["ready","regrouping","wounded","damaged"]);if(e.stock)stockTransfer(d,g,e.stock);break
 }
 case "transfer":{
  live();let a=location(t,e.from),b=location(t,e.to);ok(a&&b&&a.hex===b.hex&&a.owner===b.owner&&a.owner&&e.from!==e.to&&!contacts(t).some(c=>c.hex===a.hex)&&!t.sieges.some(z=>z.status==="active"&&D(t,z.site).hex===a.hex),"transfer only at secure co-location");
  for(let p of [e.from,e.to])if(p.startsWith("group:"))getG(p.slice(6));relocate(e.moves,e.from,e.to,a.owner,["ready","regrouping","wounded","damaged","disabled"]);break
 }
 case "depot":{
  live();let g=getG(e.group),h=H(t,g.hex);const enemyLand=forwardOnEnemy(t,g.owner,h.owner);ok(constructionFriend(t,g.owner,h.owner)&&!localControl(t,g)&&!t.groups.some(a=>a.hex===h.id&&hostile(t,enemyLand?g.owner:h.owner,a.owner)&&present(t,a))&&(!enemyLand||combatReady(t,g))&&present(t,g)&&txt(e.site)&&!D(t,e.site)&&!t.sites.some(d=>d.hex===h.id)&&pos(e.capacity)&&txt(e.evidence),"forward depot requires clear controlled hex and explicit foreign construction rights");
  if(t.military)Military.payConstruction(t,g.owner,e.capacity,(d,owner)=>activeSite(t,d,owner));
  if(enemyLand)changeHands(t,h.id,g.owner);
  let d={id:e.site,hex:h.id,owner:enemyLand?g.owner:h.owner,stock:0,capacity:e.capacity,production:0,recruitCap:0,recruited:0,fort:0};t.sites.push(d);if(e.stock)stockTransfer(g,d,e.stock);break
 }
 case "disband":{
  live();let g=getG(e.group),d=getD(e.site);ok(g.hex===d.hex&&g.owner===d.owner&&activeSite(t,d,d.owner)&&g.stock+d.stock<=d.capacity,"disband requires secure own site with storage");
  place(groupLots(t,g.id).map(l=>({lotId:l.id,quantity:l.quantity,place:sitePlace(d.id)})));d.stock+=g.stock;t.groups=t.groups.filter(x=>x.id!==g.id);break
 }
 // P03 (owner-approved 2026-12-20, policy "p03-owner-2026-12-20"): stand a ready formation down into an
 // identified reserve package at its own secure co-located depot, at a clean month boundary. Personnel and
 // hardware become inactive; animals stay ready with the package and keep eating at the depot (2 SP/day).
 // Carried SP returns exactly (no fee, no refund beyond the physical stock); storage overflow refuses.
 case "demobilize":{
  live();ok(e.policy===P03_POLICY,"unknown demobilisation policy");let g=getG(e.group),d=getD(e.site);
  ok(released(t,g.owner)&&g.hex===d.hex&&g.owner===d.owner&&activeSite(t,d,d.owner)&&!localControl(t,g)&&!t.engagements.some(x=>x.status==="reserved"&&x.hex===d.hex),"stand-down requires a secure own co-located depot with no contact, siege or battle");
  ok(!g.marchDays&&!g.spent&&!g.shortage,"stand down only at a clean month boundary (no marching or shortfall this month)");
  ok(txt(e.package)&&!(t.packages??[]).some(p=>p.id===e.package),"new reserve package identity required");
  let all=groupLots(t,g.id),moves=Array.isArray(e.moves)&&e.moves.length?e.moves:all.map(l=>({lotId:l.id,quantity:l.quantity}));
  ok(new Set(moves.map(m=>m.lotId)).size===moves.length,"duplicate lot selection");
  let rows=moves.map(m=>{let l=L(t,m.lotId),c=l&&C(t,l.cohortId);ok(l&&l.place===groupPlace(g.id)&&l.owner===g.owner&&l.custodian===g.owner&&l.status==="ready"&&pos(m.quantity)&&m.quantity<=l.quantity&&!c.conditional&&c.domain!=="nonfield"&&c.kind!=="administrative","selected lot not ready in this formation");ok(!t.roster.plans.some(p=>p.status==="pending"&&p.lotId===l.id),"pending recovery");return {l,c,q:m.quantity}});
  let full=all.every(l=>rows.some(r=>r.l===l&&r.q===l.quantity));
  ok(!full||all.every(l=>l.status==="ready"),"whole formation must be ready; wounded, regrouping or captured stock holds the stand-down");
  ok(full||rows.every(r=>p03Foot(r.c))&&all.every(l=>C(t,l.cohortId).domain==="personnel"),"partial stand-down is ordinary foot only, from an all-personnel formation");
  let before=demand(t,g),relief=lotDemand(t,rows.map(r=>({...r.l,quantity:r.q}))),remaining=before-relief;
  ok(full||all.some(l=>l.status==="ready"&&l.quantity>(rows.find(r=>r.l===l)?.q??0)),"partial stand-down cannot empty the formation");
  let keep=full?0:Math.min(g.capacity,remaining*2*t.rules.monthDays),minimum=Math.max(0,g.stock-keep),back=e.returnSP??minimum;
  ok(nat(back)&&back>=minimum&&back<=g.stock&&(!full||back===g.stock),"returned provisions must empty a full stand-down and keep a partial formation within its capacity");
  ok(full||g.stock-back>=remaining*t.rules.monthDays,"partial stand-down must leave the remaining formation one month of rations");
  ok(d.stock+back<=d.capacity,"depot lacks storage for the returned provisions");
  if(back)stockTransfer(g,d,back);
  event("package",{package:e.package,mode:"stand-down",moves:rows.map(r=>({lotId:r.l.id,quantity:r.q,place:sitePlace(d.id)}))});
  if(full)t.groups=t.groups.filter(x=>x.id!==g.id);else g.capacity=keep;
  const n=(dom)=>sum(rows.filter(r=>r.c.domain===dom),r=>r.q);
  t.packages=[...(t.packages??[]),{id:e.package,policy:P03_POLICY,owner:g.owner,site:d.id,fromGroup:g.id,full,turn:t.turn,eligibleTurn:t.turn+1,returnSP:back,personnel:n("personnel"),creatures:n("creature"),hardware:n("hardware"),status:"reserve"}];break
 }
 // Recall a reserve package (whole, or ordinary foot only) into a new formation after one paid month, at
 // its depot, loading the existing 60-day carry from real depot stock. Bounded by the formation slot cap,
 // not by the depot's new-recruit cap. No new people, no conversion of wounded or captured stock.
 case "remobilize-package":{
  live();ok(e.policy===P03_POLICY,"unknown recall policy");let p=(t.packages??[]).find(p=>p.id===e.package),d=getD(e.site);
  ok(p&&p.status==="reserve"&&p.site===d.id&&d.owner===p.owner&&released(t,p.owner)&&activeSite(t,d,d.owner),"recall requires the package's own secure depot");
  ok(t.turn>=p.eligibleTurn,"recall becomes eligible one paid month after stand-down (turn "+p.eligibleTurn+")");
  // Judge the package by every lot that carries its tag, wherever it is now (a captured or relocated
  // companion still counts). Mixed packages recall whole and only when every part is home and fit;
  // an all-ordinary-foot package may recall any fit part.
  const fit=l=>l.place===sitePlace(d.id)&&l.owner===p.owner&&l.custodian===p.owner&&l.status===(C(t,l.cohortId).domain==="creature"?"ready":"inactive");
  let tagged=t.roster.lots.filter(l=>l.package===p.id),allFoot=tagged.every(l=>p03Foot(C(t,l.cohortId)));
  let moves=Array.isArray(e.moves)&&e.moves.length?e.moves:tagged.filter(fit).map(l=>({lotId:l.id,quantity:l.quantity}));
  ok(moves.length&&new Set(moves.map(m=>m.lotId)).size===moves.length,"duplicate lot selection or nothing fit to recall");
  let rows=moves.map(m=>{let l=L(t,m.lotId),c=l&&C(t,l.cohortId);ok(l&&l.package===p.id&&fit(l)&&pos(m.quantity)&&m.quantity<=l.quantity,"lot is not an available part of this package");return {l,c,q:m.quantity}});
  let whole=tagged.every(l=>rows.some(r=>r.l===l&&r.q===l.quantity));
  ok(allFoot||whole,"a mixed package recalls whole, with every rider, mount, crew and item home and fit; part of it is captured, missing, damaged or regrouping, or the selection is partial");
  let slots=sum(rows,r=>r.q),cap=t.genesis.p02e?.slotCap;ok(cap==null||slots<=cap,"recall exceeds the formation slot cap");
  let daily=sum(rows,r=>r.q*(r.c.domain==="personnel"?t.rules.personFood:r.c.domain==="creature"?t.rules.creatureFood:t.rules.hardwareFood)),need=daily*2*t.rules.monthDays;
  ok(e.stock===undefined||e.stock===need,"recall loads exactly the 60-day carry");ok(d.stock>=need,"depot lacks the 60-day carry ("+need+" SP) for this recall");
  let g=newGroup(e.group,p.owner,d.hex,need);
  event("package",{package:p.id,mode:"recall",moves:rows.map(r=>({lotId:r.l.id,quantity:r.q,place:groupPlace(g.id)}))});
  if(need)stockTransfer(d,g,need);
  if(!t.roster.lots.some(l=>l.package===p.id))t.packages=t.packages.map(x=>x.id===p.id?{...x,status:"recalled",recalledTurn:t.turn}:x);break
 }
 // Lawful allied aid: a single-use, donor-authorised freight shipment that leaves the donor depot its own
 // reserve (site upkeep and co-located allied formations for reserveDays >= 30) plus declared commitments.
 // The physical move is the existing freight rule (route, rights, range, shared edge capacity, storage).
 case "aid":{
  live();let a=getD(e.from),b=getD(e.to);ok(a.owner!==b.owner&&activeSite(t,a,a.owner)&&activeSite(t,b,b.owner),"aid needs distinct secure donor and recipient depots");
  ok(e.policy===P03_POLICY&&e.consent?.donor===a.owner&&txt(e.consent.evidence)&&txt(e.authorization),"explicit donor authorisation required");
  ok(!t.events.some(x=>x.kind==="aid"&&x.authorization===e.authorization),"aid authorisation already used");
  ok(nat(e.reserveDays)&&e.reserveDays>=t.rules.monthDays&&nat(e.committedSP??0),"donor reserve horizon of at least one month required");
  let site=lotDemand(t,siteLots(t,a.id))*e.reserveDays,local=sum(t.groups.filter(g=>g.hex===a.hex&&friendly(t,g.owner,a.owner)),g=>Math.max(0,demand(t,g)*Math.max(0,e.reserveDays-g.marchDays)-g.stock)),protect=site+local+(e.committedSP??0);
  ok(pos(e.quantity)&&e.quantity<=a.stock-protect,"aid would breach the donor's protected stock ("+protect+" SP)");
  applyResource(t,{kind:"freight",from:a.id,to:b.id,quantity:e.quantity,path:e.path},resourceContext(t));break
 }
 // The share of its output a captured settlement gives its new owner (economic_allocation_p02e.cjs).
 // Forward depots setting: on for new campaigns, off (absent) in older ones until the referee turns it on.
 // The dice of this campaign: scouting and battles played by the computer follow from this number and the position, so
 // two campaigns differ, while undoing and repeating a step gives the same answer. Older campaigns have none.
 case "campaign-dice":{
  live();ok(t.turn===0&&t.dice===undefined&&pos(e.seed)&&e.seed<=4294967295&&txt(e.evidence),"the campaign's dice are set once, at the start, with a whole number");t.dice=e.seed;break
 }
 // Bookkeeping: people of one kind in one place and one state are counted together again (unified_roster.cjs).
 case "tidy":live();event("tidy");break;
 case "peace-terms":{
  live();ok(e.policy==="good-and-evil-2026-12-24"&&typeof e.enabled==="boolean"&&txt(e.evidence),"peace terms setting needs the policy, on or off, and the owner's decision");
  if(e.enabled)t.peaceTerms=true;else delete t.peaceTerms;break
 }
 // Trial (owner, 2026-12-27), absent = off: lostTowns, a town an enemy takes is a threat to the whole side of those who
 // lost it; soldiers, suggested orders weigh a helper by the soldiers its lands raise as well as by their food.
 case "ally-trials":{
  live();ok(e.policy==="ally-trials-2026-12-27"&&typeof e.lostTowns==="boolean"&&typeof e.soldiers==="boolean"&&txt(e.evidence),"the trial rules for allies need the policy, each on or off, and the owner's decision");
  if(e.lostTowns||e.soldiers)t.allyTrials={lostTowns:e.lostTowns,soldiers:e.soldiers};else delete t.allyTrials;break
 }
 // Trials (2026-12-28), absent = off: new soldiers for the fallen each March, and great rivers as barriers.
 case "replacements":{
  live();ok(e.policy===Raise.POLICY&&typeof e.enabled==="boolean"&&(e.permille===undefined||pos(e.permille)&&e.permille<=1000)&&txt(e.evidence),"new soldiers need the policy, on or off, and the owner's decision");
  if(e.enabled)t.replacements={permille:e.permille??Raise.PERMILLE,raised:t.replacements?.raised??0};else delete t.replacements;break
 }
 case "camp-sickness":{
  live();ok(e.policy===Camps.POLICY&&typeof e.enabled==="boolean"&&txt(e.evidence),"camp sickness needs the policy, on or off, and the owner's decision");
  if(e.enabled)t.camps={sick:Camps.SICK,dead:Camps.DEAD,crowd:Camps.CROWD};else delete t.camps;break
 }
 case "winter":{
  live();ok(e.policy===Winter.POLICY&&typeof e.enabled==="boolean"&&(e.days===undefined||pos(e.days)&&e.days<=t.rules.movement)&&txt(e.evidence),"winter needs the policy, on or off, and the owner's decision");ok(!e.enabled||calendar(t),"winter needs a calendar");
  if(e.enabled){t.winter={days:e.days??Winter.DAYS,full:t.winter?.full??t.rules.movement};season(t)}else if(t.winter){if(t.rules.movement!==t.winter.full)t.rules={...t.rules,movement:t.winter.full};delete t.winter}break
 }
 case "great-rivers":{
  live();ok(e.policy===Rivers.POLICY&&typeof e.enabled==="boolean"&&txt(e.evidence),"great rivers need the policy, on or off, and the owner's decision");
  if(e.enabled){ok(Array.isArray(e.edges)&&e.edges.length&&e.edges.every(x=>Array.isArray(x)&&x.length===2&&H(t,x[0])&&H(t,x[1])&&dist(H(t,x[0]),H(t,x[1]))===1),"great rivers need the steps that cross them");t.rivers={days:Rivers.DAYS,edges:cp(e.edges)}}else delete t.rivers;break
 }
 // Trial (2026-12-31), absent = off: shut-in garrisons go on half rations after a month.
 case "short-rations":{
  live();ok(e.policy===Short.POLICY&&typeof e.enabled==="boolean"&&txt(e.evidence),"short rations need the policy, on or off, and the owner's decision");
  if(e.enabled)t.rations={share:Short.SHARE,loss:Short.LOSS};else delete t.rations;break
 }
 // Trial (2026-12-31), absent = off: besieged ports are fed by boat.
 case "food-by-boat":{
  live();ok(e.policy===Boats.POLICY&&typeof e.enabled==="boolean"&&txt(e.evidence),"food by boat needs the policy, on or off, and the owner's decision");
  if(e.enabled){ok(Array.isArray(e.ways)&&e.ways.every(w=>D(t,w.a)&&D(t,w.b)&&w.a!==w.b&&pos(w.km)&&Array.isArray(w.banks)),"food by boat needs the ways between the ports");t.boats={loss:Boats.LOSS,ways:cp(e.ways)}}else delete t.boats;break
 }
 case "garrison-food":{
  live();ok(e.policy==="garrison-food-2026-12-28"&&typeof e.enabled==="boolean"&&txt(e.evidence),"garrison food setting needs the policy, on or off, and the owner's decision");
  if(e.enabled)t.garrisonFood=true;else delete t.garrisonFood;break
 }
 case "forward-depots":{
  live();ok(e.policy==="forward-depots-2026-12-23"&&typeof e.enabled==="boolean"&&txt(e.evidence),"forward depots setting needs the policy, on or off, and the owner's decision");
  if(e.enabled)t.forwardDepots=true;else delete t.forwardDepots;break
 }
 // An enemy army at an undefended supply depot (no walls, no town) may burn its stores instead of taking them.
 case "burn-depot":{
  live();let g=getG(e.group),d=getD(e.site);ok(g.hex===d.hex&&combatReady(t,g)&&hostile(t,g.owner,d.owner)&&!d.fort&&!d.production&&!d.recruitCap&&txt(e.evidence)&&!t.groups.some(x=>x.hex===d.hex&&present(t,x)&&hostile(t,g.owner,x.owner)),"only an undefended supply depot can be burnt");
  t.food.discarded+=d.stock;d.stock=0;break
 }
 case "join-ally":{
  live();let g=getG(e.group);ok(txt(e.evidence),"joining an ally needs a reason");
  if(e.ally===null){delete g.command;break}
  ok(townless(t,g.owner)&&e.ally!==g.owner&&friendly(t,g.owner,e.ally)&&!townless(t,e.ally)&&present(t,g),"only an army whose people hold no town can join an ally that still holds one");g.command=e.ally;break
 }
 // A beaten army with no hex to fall back to slips away in small groups to the nearest place its own side or an ally
 // holds, within a month's march (owner 2026-12-23). Some are lost on the way, at the supply trains' rate per 100 km
 // (10% where trains are off); the rest arrive scattered and recover as scattered troops do. Engines are left behind.
 case "scatter":{
  live();let g=getG(e.group),to=t.sites.find(d=>d.hex===e.to),from=H(t,g.hex),at=H(t,e.to);
  ok(txt(e.evidence)&&to&&at&&(to.owner===g.owner||to.owner===g.command||friendly(t,g.owner,to.owner))&&t.groups.some(x=>x.hex===g.hex&&present(t,x)&&hostile(t,g.owner,x.owner))&&!t.groups.some(x=>x.hex===at.id&&present(t,x)&&hostile(t,g.owner,x.owner))&&!t.sieges.some(z=>z.status==="active"&&z.site===to.id)&&dist(from,at)<=t.rules.movement&&!t.engagements.some(x=>x.status==="reserved"&&x.groups.includes(g.id)),"a beaten army can only scatter to a place its side or an ally holds, within a month's march");
  const rate=t.trains?.lossPermillePer100km??100,lost=Math.min(1000,Math.round(rate*dist(from,at)*METRES_PER_HEX/100000)),moves=[];
  for(const l of groupLots(t,g.id)){const c=C(t,l.cohortId);if(c.kind==="administrative"||c.domain==="nonfield")continue;
   if(c.domain==="hardware"){if(["ready","damaged"].includes(l.status))moves.push({lotId:l.id,quantity:l.quantity,to:"destroyed"});continue}
   if(!["ready","regrouping","wounded"].includes(l.status))continue;const n=Math.floor(l.quantity*lost/1000);if(n)moves.push({lotId:l.id,quantity:n,to:"missing"});
   if(l.status==="ready"&&l.quantity>n)moves.push({lotId:l.id,quantity:l.quantity-n,to:"regrouping"})}
  if(moves.length)event("move",{moves,evidence:e.evidence});
  // Small groups carry only what they can: the food goes with them, as far as it lasts.
  g.hex=at.id;g.spent=t.rules.movement;g.marchDays=t.rules.monthDays;if(g.clock!==undefined)g.clock=t.rules.monthDays;siegeCleanup();break
 }
 case "capitulate":{
  live();free();let g=getG(e.group),to=getG(e.to);ok((townless(t,g.owner)||to.hex===g.hex)&&hostile(t,g.owner,to.owner)&&present(t,to)&&txt(e.evidence)&&!t.engagements.some(x=>x.status==="reserved"&&x.groups.includes(g.id)),"an army surrenders to an enemy army on its own hex, or to any enemy army once its people hold no town");
  const lots=groupLots(t,g.id).filter(l=>["ready","regrouping","wounded","damaged","disabled"].includes(l.status)&&C(t,l.cohortId).domain!=="nonfield"&&C(t,l.cohortId).kind!=="administrative");ok(lots.length,"nobody left to surrender");
  let rid=key("strategy",e.id,seq);event("surrender",{moves:lots.map(l=>({lotId:l.id,quantity:l.quantity,custodian:to.owner})),evidence:e.evidence});
  place(lots.map((l,i)=>({lotId:L(t,key(rid,i)).id,quantity:l.quantity,place:groupPlace(to.id)})));
  // The food they carried goes to the captors as far as they can carry it; the rest is left behind and lost.
  const keep=Math.min(g.stock,to.capacity-to.stock);to.stock+=keep;t.food.discarded+=g.stock-keep;g.stock=0;
  if(!groupLots(t,g.id).length)t.groups=t.groups.filter(x=>x.id!==g.id);else delete g.command;break
 }
 case "captured-output":{
  live();ok(t.military&&e.policy===Military.CAPTURED_POLICY&&nat(e.permille)&&e.permille<=1000&&txt(e.evidence),"captured settlement output needs an opening with settlement accounts, a share of 0-1000 per thousand and the owner's decision");
  Military.setCaptured(t,e.permille);break
 }
 case "hunger-losses":{
  live();ok(e.policy===HUNGER_POLICY&&typeof e.enabled==="boolean"&&txt(e.evidence),"hunger losses need the policy, on or off, and the reason for them");if(!e.enabled){delete t.hunger;break}
  ok(pos(e.permille)&&e.permille<=1000&&nat(e.gone)&&e.gone<=1000,"hunger losses need the share of fit soldiers lost in a month without food, and the share of these lost for good, both per thousand");t.hunger={policy:HUNGER_POLICY,permille:e.permille,gone:e.gone};break
 }
 case "supply-trains":{
  live();ok(e.policy===TRAIN_POLICY&&nat(e.rangeKm)&&e.rangeKm<=400&&nat(e.lossPermillePer100km)&&e.lossPermillePer100km<=1000&&txt(e.evidence),"supply train settings need policy, range 0-400 km, loss per 100 km in permille and the owner's decision");
  ok(e.haulage===undefined||typeof e.haulage==="boolean","haulage must be true or false");ok(e.enemyLand===undefined||typeof e.enemyLand==="boolean","enemyLand must be true or false");
  const wasHaul=!!t.trains?.haulage;t.trains={policy:TRAIN_POLICY,rangeKm:e.rangeKm,lossPermillePer100km:e.lossPermillePer100km,metresPerHex:METRES_PER_HEX,consumedByTrainsSP:t.trains?.consumedByTrainsSP??0,...(e.enemyLand?{enemyLand:true}:{})};
  if(e.haulage){ok(Object.keys(t.freight).length===0||wasHaul,"switch on train haulage at a month start, before this month's freight");t.trains.haulage=true;t.rules.edgeFreight=HAUL_CAP}else if(wasHaul)t.rules.edgeFreight=defaults.edgeFreight;break
 }
 // parting: armies that had joined for a battle go their own ways after it, though the enemy is still there.
 case "split":{
  live();let a=getG(e.group);ok((!localControl(t,a)||e.parting===true&&!t.engagements.some(x=>x.status==="reserved"&&x.groups.includes(a.id)))&&pos(e.capacity)&&e.capacity<=a.capacity&&nat(e.stock)&&e.stock<=a.stock&&e.stock<=e.capacity&&a.stock-e.stock<=a.capacity-e.capacity,"invalid split logistics");
  let b=newGroup(e.newGroup,a.owner,a.hex,e.capacity,e.stock,a.spent,a.marchDays);if(a.clock!==undefined)b.clock=a.clock;if(a.hungry)b.hungry=a.hungry;a.capacity-=e.capacity;a.stock-=e.stock;
  relocate(e.moves,groupPlace(a.id),groupPlace(b.id),a.owner,["ready","regrouping","wounded","damaged","disabled"]);ok(present(t,a)&&present(t,b),"split needs two nonempty groups");
  let load=demand(t,a)+demand(t,b),share=load?Math.floor(a.shortage*demand(t,b)/load):0;a.shortage-=share;b.shortage=share;break
 }
 case "merge":{
  live();let a=getG(e.group),b=getG(e.into);ok(a!==b&&a.hex===b.hex&&a.owner===b.owner,"merge requires same owner and hex");
  let clock=Math.max(a.marchDays,b.marchDays);for(let g of [a,b]){g.shortage+=consume(g,demand(t,g)*(clock-g.marchDays));g.marchDays=clock}b.spent=Math.max(a.spent,b.spent);
  if(a.clock!==undefined||b.clock!==undefined)b.clock=Math.max(a.clock??a.marchDays,b.clock??b.marchDays,b.marchDays); // the merged body cannot move before the later clock
  place(groupLots(t,a.id).map(l=>({lotId:l.id,quantity:l.quantity,place:groupPlace(b.id)})));b.stock+=a.stock;b.capacity+=a.capacity;b.shortage+=a.shortage;if(a.hungry)b.hungry=Math.max(a.hungry,b.hungry??0);t.groups=t.groups.filter(g=>g.id!==a.id);break
 }
 case "march":{
  live();let g=getG(e.group);ok(released(t,g.owner)&&present(t,g)&&!localControl(t,g)&&Array.isArray(e.path)&&e.path.length&&new Set([g.hex,...e.path]).size===e.path.length+1,"cannot march locked/contested group or invalid path");
  ok(demand(t,g)>0,"march needs a physical ration-consuming group");
  if(groupLots(t,g.id).some(l=>aboard(l)&&C(t,l.cohortId).domain==="hardware"))ok(txt(e.transportEvidence),"marching hardware requires explicit feasible transport statement");
  // Shared calendar: depart (optional) is the month day the march starts; a formation that sat idle while
  // the month ran on cannot reclaim those days. clock is created lazily and cleared at month end.
  ok(e.hungry===undefined||e.hungry===true,"invalid hungry march");
  ok(e.depart===undefined||Number.isSafeInteger(e.depart)&&e.depart>=(g.clock??0)&&e.depart<=t.rules.monthDays,"invalid departure day");
  let clock=e.depart??g.clock??null;
  let traversed=[];for(let next of e.path){let h=H(t,next),cost=edge(t,g.hex,next);ok(access(t,g.owner,h)&&g.spent+cost<=t.rules.movement&&g.marchDays+cost<=t.rules.monthDays&&(clock===null||clock+cost<=t.rules.monthDays),"movement budget or access denied");if(clock!==null)clock+=cost;
   let n=demand(t,g)*cost;ok(g.stock>=n||e.hungry===true,"insufficient carried march supplies");if(g.stock<n)g.hungry=(g.hungry??0)+cost;g.shortage+=consume(g,n);g.spent+=cost;g.marchDays+=cost;g.hex=next;traversed.push(next);
   if(t.groups.some(a=>a!==g&&a.hex===next&&present(t,a)&&hostile(t,g.owner,a.owner))||t.sites.some(d=>d.hex===next&&(d.fort||defended(t,d))&&hostile(t,g.owner,d.owner)))break
  }if(clock!==null)g.clock=clock;t.events.push({...cp(e),traversed,halted:traversed.length<e.path.length});break
 }
 case "retreat":{
  live();let g=getG(e.group),h=H(t,e.to),cost=edge(t,g.hex,e.to);
  // A beaten army may fall back over open enemy country, the way it came, but not into an enemy settlement.
  ok(localControl(t,g)&&h&&(!hostile(t,g.owner,h.owner)||!t.sites.some(d=>d.hex===h.id))&&access(t,g.owner,h)&&!t.groups.some(x=>x.hex===h.id&&present(t,x)&&hostile(t,g.owner,x.owner)),"retreat needs an adjacent safe hex: no enemy army or settlement, and passage where it is due");
  let n=demand(t,g)*cost;g.shortage+=consume(g,n);g.spent=Math.min(t.rules.movement,g.spent+cost);g.marchDays=Math.min(t.rules.monthDays,g.marchDays+cost);if(g.clock!==undefined)g.clock=Math.min(t.rules.monthDays,g.clock+cost);g.hex=h.id;siegeCleanup();break
 }
 case "occupy":{
  live();let g=getG(e.group),h=H(t,g.hex),d=t.sites.find(x=>x.hex===h.id);
  ok(combatReady(t,g)&&h.owner!==g.owner&&(h.owner===null||hostile(t,g.owner,h.owner))&&!t.groups.some(x=>x.hex===h.id&&present(t,x)&&hostile(t,g.owner,x.owner))&&!d,"occupation requires cleared hex; settlements use explicit capture");changeHands(t,h.id,g.owner);if(d)d.owner=g.owner;break
 }
 case "siege":{
  live();let g=getG(e.group),d=getD(e.site);ok(g.hex===d.hex&&combatReady(t,g)&&d.fort>0&&hostile(t,g.owner,d.owner)&&!besieged(t,d.id)&&txt(e.siege)&&!find(t.sieges,e.siege),"invalid siege");
  {const c=contacts(t).find(c=>c.hex===d.hex);t.sieges.push({id:e.siege,site:d.id,attacker:g.owner,months:0,status:"active",...(c?{groups:c.groups.slice()}:{})})}break
 }
 // The besiegers of a garrison on short rations (short_rations.cjs) storm its walls this month.
 case "storm":{
  live();const z=find(t.sieges,e.siege);ok(t.rations&&z?.status==="active"&&z.groups&&e.actor===z.attacker&&txt(e.evidence),"only the besiegers of a garrison on short rations storm its walls by this order");z.storm=t.turn;break
 }
 case "lift-siege":{
  live();let z=find(t.sieges,e.siege);ok(z?.status==="active"&&e.actor===z.attacker&&!t.engagements.some(x=>x.status==="reserved"&&x.hex===D(t,z.site).hex),"invalid lift");z.status="lifted";break
 }
 // Armies with nobody fit to fight, caught by an enemy (owner 2026-12-23, every faction): half their people and animals
 // are taken before the rest get away, but no more people than the enemy has fit soldiers there to take them. Half is
 // what stragglers and wounded lost at Betanzos and Talavera in 1809 (runs/caught-unfit/README.md). They are prisoners,
 // who go home after a peace. Heroes get away.
 case "overrun":{
  live();free();ok(Array.isArray(e.groups)&&e.groups.length&&new Set(e.groups).size===e.groups.length&&txt(e.evidence),"name the armies that were caught");
  const gs=e.groups.map(getG),to=getG(e.to),foes=t.groups.filter(x=>x.hex===to.hex&&gs.every(g=>hostile(t,g.owner,x.owner)));
  ok(gs.every(g=>g.hex===to.hex&&present(t,g)&&!fighters(t,g))&&foes.includes(to)&&fighters(t,to),"only armies with nobody fit to fight are caught, by an enemy army on their hex that can fight");
  const held=l=>sum(t.roster.plans.filter(p=>p.status==="pending"&&p.lotId===l.id),p=>p.quantity);
  const lots=gs.flatMap(g=>groupLots(t,g.id)).filter(l=>["ready","regrouping","wounded"].includes(l.status)&&["personnel","creature"].includes(C(t,l.cohortId).domain)&&!["administrative","hero","magic"].includes(C(t,l.cohortId).kind)).map(l=>({l,n:l.quantity-held(l)}));
  const people=sum(lots.filter(x=>C(t,x.l.cohortId).domain==="personnel"),x=>x.n),taken=Math.min(Math.floor(people/2),sum(foes,x=>fighters(t,x))),run=new Map(),moves=[];
  // Counted along all people, then all animals, so that many small lots lose the same share as one large one.
  if(taken)for(const {l,n} of lots){const k=C(t,l.cohortId).domain,was=run.get(k)??0,q=Math.floor((was+n)*taken/people)-Math.floor(was*taken/people);run.set(k,was+n);if(q)moves.push({lotId:l.id,quantity:q,custodian:to.owner})}
  if(moves.length){const rid=key("strategy",e.id,seq);event("surrender",{moves,evidence:e.evidence});place(moves.map((m,i)=>({lotId:key(rid,i),quantity:m.quantity,place:groupPlace(to.id)})))}break
 }
 case "surrender-site":{
  live();free();let g=getG(e.group),d=getD(e.site),z=t.sieges.find(z=>z.site===d.id&&z.status==="active");
  ok(g.hex===d.hex&&combatReady(t,g)&&hostile(t,g.owner,d.owner)&&(!d.fort||z?.attacker===g.owner)&&txt(e.evidence)&&!t.engagements.some(x=>x.status==="reserved"&&x.hex===d.hex),"explicit local surrender requires cleared battle reservations");
  // Only existing located enemy military stock is surrendered. Inactive
  // civilians/nonfield stocks stay in place, not converted into prisoners.
  let candidates=t.roster.lots.filter(l=>(l.owner===d.owner||hostile(t,g.owner,l.owner))&&location(t,l.place)?.hex===d.hex&&["ready","regrouping","wounded","damaged","disabled","inactive"].includes(l.status)&&C(t,l.cohortId).domain!=="nonfield"&&C(t,l.cohortId).kind!=="administrative");
  ok(Array.isArray(e.moves)&&e.moves.length&&new Set(e.moves.map(m=>m.lotId)).size===e.moves.length&&e.moves.every(m=>candidates.some(l=>l.id===m.lotId)&&pos(m.quantity)),"explicit surrender lots required");
  // Inactive, wounded and disabled stocks cannot be forced into combat;
  // separate custody is recorded by the roster surrender operation.
  let rid=key("strategy",e.id,seq);event("surrender",{moves:e.moves.map(m=>({...m,custodian:g.owner})),evidence:e.evidence});
  let moves=e.moves.map((m,i)=>{let l=L(t,key(rid,i));return {lotId:l.id,quantity:l.quantity,place:groupPlace(g.id)}});
  place(moves);siegeCleanup();break
 }
 case "capture-site":{
  live();free();let g=getG(e.group),d=getD(e.site);ok(g.hex===d.hex&&combatReady(t,g)&&hostile(t,g.owner,d.owner)&&txt(e.evidence)&&!t.groups.some(x=>x.hex===d.hex&&present(t,x)&&hostile(t,g.owner,x.owner))&&!t.roster.lots.some(l=>l.place===sitePlace(d.id)&&l.status==="committed"),"site not cleared");
  let z=t.sieges.find(z=>z.site===d.id&&z.status==="active");ok(!d.fort||z&&z.attacker===g.owner,"fortified capture requires siege");
  // Garrison/reserve stocks do not become conqueror's troops. Explicitly
  // evacuate or assess them before control changes.
  ok(!t.roster.lots.some(l=>l.place===sitePlace(d.id)&&l.owner===d.owner&&!l.package&&["ready","regrouping","wounded","damaged","disabled"].includes(l.status)&&C(t,l.cohortId).domain!=="nonfield"&&C(t,l.cohortId).kind!=="administrative"),"active defender stocks need evacuation or disposition first");
  // A freed settlement goes straight back to the ally who held it at the start. Written in the order, so that campaigns
  // from before this rule replay as they were.
  ok(e.returnTo===undefined||e.returnTo!==null&&e.returnTo===freedFor(t,g.owner,d),"a settlement goes back only to the captor's ally who held it when the war began");
  const holder=e.returnTo??g.owner;changeHands(t,d.hex,holder);d.owner=holder;for(const x of t.groups)if(x.owner===holder&&x.command)delete x.command;if(t.military)Military.capture(t,d);if(z)z.status="captured";break
 }
 case "battle":{
  live();let m=U.buildManifest(Grades.forCampaign(ledger,t),e.request),id=m.battleId;ok(m.day===t.day&&H(t,m.location)&&Array.isArray(e.sides)&&e.sides.length===2&&Array.isArray(e.groups)&&e.groups.length&&new Set(e.groups).size===e.groups.length,"battle must identify hex and participating groups");
  let gs=e.groups.map(getG);ok(gs.every(g=>released(t,g.owner)&&g.hex===m.location&&present(t,g)&&e.sides.flat().includes(g.owner))&&e.sides.every(a=>gs.some(g=>a.includes(g.owner)))&&e.sides.every((side,i)=>side.every(a=>e.sides[1-i].some(b=>hostile(t,a,b))&&!e.sides[1-i].some(b=>friendly(t,a,b)))),"battle groups must be co-located and opposing");
  let locations={},owners=e.owners??{};for(let c of m.components){let g=G(t,e.componentGroups?.[c.id]);ok(g&&gs.includes(g)&&g.owner===(owners[c.id]??c.faction)&&e.sides[c.side].includes(g.owner),"explicit component-to-local-group assignment required");locations[c.id]=groupPlace(g.id)}
  ok(Object.keys(e.componentGroups??{}).length===m.components.length&&gs.every(g=>Object.values(locations).includes(groupPlace(g.id))),"unused group or component assignment");
  event("reserve",{request:e.request,sides:e.sides,owners,locations,musterEvidence:e.musterEvidence??null,...(e.request.lotPicks?{lotPicks:e.request.lotPicks}:{})});
  t.engagements.push({id,hex:m.location,groups:cp(e.groups),status:"reserved",siege:t.sieges.find(z=>z.status==="active"&&D(t,z.site).hex===m.location)?.id??null});break
 }
 case "cancel-battle":{
  let x=find(t.engagements,e.battleId);ok(x?.status==="reserved","battle not reserved");event("cancel",{battleId:x.id});x.status="cancelled";break
 }
 case "settle":{
  let x=find(t.engagements,e.battleId);ok(x?.status==="reserved"&&e.settlement?.day===t.day,"active current-day battle required");event("settle",{battleId:x.id,settlement:e.settlement,custody:e.custody??{}});
  let captured=t.roster.lots.filter(l=>l.battleId===x.id&&l.status==="captured"),moves=[];
  ok(Object.keys(e.capturePlaces??{}).every(id=>captured.some(l=>l.componentId===id&&l.custodian!=="unknown")),"unused capture destination");
  for(let l of captured){let dest=e.capturePlaces?.[l.componentId];if(l.custodian==="unknown")dest=fieldPlace(x.hex);let p=location(t,dest);ok(p&&p.hex===x.hex&&(l.custodian==="unknown"?dest===fieldPlace(x.hex):p.owner===l.custodian),"captives require local explicit custody destination");moves.push({lotId:l.id,quantity:l.quantity,place:dest})}
  place(moves.filter(m=>L(t,m.lotId).place!==m.place));x.status="settled";x.field=e.settlement.scopes.find(z=>z.id==="main").fieldPossession;for(const z of t.sieges)if(D(t,z.site)?.hex===x.hex)delete z.storm;free();siegeCleanup();break
 }
 case "disposition":{
  live();ok(txt(e.evidence)&&Array.isArray(e.moves)&&e.moves.length,"explicit disposition required");
  for(let m of e.moves){let l=L(t,m.lotId);ok(l?.place&&(!l.place.startsWith("group:")||!locked(t,G(t,l.place.slice(6)))),"cannot alter unplaced or locked assets");ok(m.to!=="captured"&&!m.newOwner&&l.status!=="captured","use battle custody or prisoner event")}
  event("move",{moves:e.moves,evidence:e.evidence});siegeCleanup();break
 }
 case "prisoner":{
  live();let l=L(t,e.lotId),from=l&&location(t,l.place),dest=location(t,e.toPlace);ok(l?.status==="captured"&&from&&dest&&dest.hex===from.hex&&txt(e.evidence)&&pos(e.quantity)&&(!l.place.startsWith("group:")||!locked(t,G(t,l.place.slice(6)))),"prisoner transfer must be explicit and local");
  let owner=e.newOwner??l.owner;ok(dest.owner===owner&&(!e.toPlace.startsWith("group:")||!locked(t,G(t,e.toPlace.slice(6)))),"release/appropriation destination owner mismatch");
  let rid=key("strategy",e.id,seq);event("move",{evidence:e.evidence,moves:[{lotId:l.id,quantity:e.quantity,to:e.status,...(e.newOwner?{newOwner:e.newOwner}:{})}]});
  let n=L(t,key(rid,0));ok(n,"missing resulting prisoner lot");if(n.place!==e.toPlace)place([{lotId:n.id,quantity:n.quantity,place:e.toPlace}]);break
 }
 // Prisoners go home once their people and those who hold them are no longer at war. They come back scattered, to a
 // place of their own; who goes where is the caller's choice. Prisoners in nobody's custody wait for peace with every
 // realm on the other side of the battle they were lost in.
 case "repatriate":{
  live();ok(Array.isArray(e.moves)&&e.moves.length&&new Set(e.moves.map(m=>m.lotId)).size===e.moves.length&&txt(e.evidence),"explicit prisoners required");
  for(const m of e.moves){const l=L(t,m.lotId),from=l&&location(t,l.place),dest=location(t,m.place),keepers=l&&captors(t,l);
   ok(l?.status==="captured"&&C(t,l.cohortId).domain==="personnel"&&m.quantity===l.quantity&&from&&keepers.length&&keepers.every(k=>!hostile(t,l.owner,k)),"only prisoners held by a realm at peace with theirs go home");
   ok([l.place,m.place].every(p=>!p.startsWith("group:")||!locked(t,G(t,p.slice(6))))&&dest?.owner===l.owner&&!contacts(t).some(c=>c.hex===dest.hex)&&!t.sieges.some(z=>z.status==="active"&&D(t,z.site).hex===dest.hex),"prisoners return to a secure place of their own")}
  const rid=key("strategy",e.id,seq);event("move",{evidence:e.evidence,moves:e.moves.map(m=>({lotId:m.lotId,quantity:m.quantity,to:"regrouping"}))});
  place(e.moves.map((m,i)=>({lotId:key(rid,i),quantity:m.quantity,place:m.place})).filter(m=>L(t,m.lotId).place!==m.place));siegeCleanup();break
 }
 case "schedule":{
  live();ok(Array.isArray(e.plans)&&e.plans.every(p=>L(t,p.lotId)?.place),"recovery requires located lot");event("schedule",{plans:e.plans});break
 }
 case "cancel-plan":live();event("cancel-plan",{planId:e.planId});break;
 case "end-month":{
  // An army with nobody fit to fight can neither besiege nor take the place, so it holds up nothing.
  live();ok(!t.engagements.some(x=>x.status==="reserved")&&contacts(t).every(c=>t.sieges.some(z=>z.status==="active"&&D(t,z.site).hex===c.hex))&&t.groups.every(g=>!combatReady(t,g)||!t.sites.some(d=>d.hex===g.hex&&hostile(t,g.owner,d.owner)&&(d.fort||defended(t,d))&&!besieged(t,d.id))),"resolve battles and field contacts before month end");
  // Local production at unblocked depots. Group ration demand is based on
  // current physical consumers; marching days already paid. No automatic
  // replacement of lost horses or casualties.
  if(t.military){Military.issue(t,(d,owner)=>activeSite(t,d,owner));for(const d of t.sites)d.recruited=0}
  else for(let d of t.sites){if(!besieged(t,d.id)&&activeSite(t,d,d.owner)){let n=Math.min(d.production,d.capacity-d.stock);d.stock+=n;t.food.produced+=n}d.recruited=0}
  // Each March: they gather in the largest town of their own that their people still holds, or one where its army stands.
  function newSoldiers(){
   const moves=[];for(const f of t.factions){const own=t.genesis.sites.filter(d=>d.owner===f&&d.production>0),all=sum(own,d=>d.production);if(!all||!released(t,f))continue;
    const held=own.map(d=>D(t,d.id)).filter(d=>d&&d.owner===f&&activeSite(t,d,f)),rows=Raise.due(t.roster,f,t.replacements.permille,sum(held,d=>t.genesis.sites.find(x=>x.id===d.id).production)/all);if(!rows.length)continue;
    const army=d=>t.groups.some(g=>g.owner===f&&g.hex===d.hex&&present(t,g)),place=sitePlace(held.sort((a,b)=>army(b)-army(a)||b.production-a.production||(a.id<b.id?-1:1))[0].id);for(const r of rows)moves.push({...r,place})}
   if(moves.length){event("raise",{moves,evidence:"New soldiers for the dead and missing"});t.replacements.raised+=sum(moves,m=>m.quantity)}
  }
  let attrition=[];
  function losses(ls,ratio,permille=t.rules.attritionPermille){for(let domain of ["personnel","creature"]){let a=ls.filter(l=>l.status==="ready"&&C(t,l.cohortId).domain===domain),n=Math.floor(sum(a,l=>l.quantity)*permille/1000*ratio);for(let l of a){let q=Math.min(n,l.quantity);if(q)attrition.push({lotId:l.id,quantity:q,to:"regrouping"});n-=q;if(!n)break}}}
  const crowded=t.camps?camped(t):[],able=id=>groupLots(t,id).filter(l=>l.status==="ready"&&C(t,l.cohortId).domain==="personnel"&&!["administrative","hero","magic"].includes(C(t,l.cohortId).kind)&&!Camps.HARDY.includes(C(t,l.cohortId).faction));
  // With the hunger rule every kind of soldier in the army loses its share, and nobody named is lost for good.
  function starved(ls,share){for(const domain of ["personnel","creature"]){const a=ls.filter(l=>l.status==="ready"&&C(t,l.cohortId).domain===domain),all=Math.floor(sum(a,l=>l.quantity)*share),part=a.map(l=>Math.floor(l.quantity*share));let left=all-sum(part,x=>x);
   for(let i=0;i<a.length&&left;i++)if(part[i]<a[i].quantity){part[i]++;left--}
   let owed=Math.floor(all*t.hunger.gone/1000);a.forEach((l,i)=>{const gone=C(t,l.cohortId).kind==="hero"?0:Math.min(owed,Math.ceil(part[i]*t.hunger.gone/1000));owed-=gone;if(gone)attrition.push({lotId:l.id,quantity:gone,to:"missing"});if(part[i]>gone)attrition.push({lotId:l.id,quantity:part[i]-gone,to:"regrouping"})})}}
  for(const x of boatLoads(t,id=>D(t,id).stock)){D(t,x.from).stock-=x.take;D(t,x.site).stock+=x.got;t.food.consumed+=x.take-x.got}
  // Existing garrison/active reserves consume food too. Inactive population
  // is not a military ration charge. Site upkeep precedes automatic group draw.
  for(let d of t.sites){let ls=siteLots(t,d.id),need=lotDemand(t,ls)*t.rules.monthDays,eat=Math.ceil(need*rationShare(t,d.id)/1000),deficit=need-eat+consume(d,eat);d.lastSupply={need,deficit,ratio:need?deficit/need:0};losses(ls,d.lastSupply.ratio,t.rations&&besieged(t,d.id)?t.rations.loss:undefined)}
  for(let g of t.groups){let need=demand(t,g)*(t.rules.monthDays-g.marchDays),d=t.sites.find(d=>d.hex===g.hex&&friendly(t,g.owner,d.owner)&&(!besieged(t,d.id)||g.owner===d.owner||siegeAt(t,d.hex).groups?.includes(g.id)&&hostile(t,g.owner,siegeAt(t,d.hex).attacker))&&(!contacts(t).some(c=>c.hex===g.hex)||besieged(t,d.id)));
   const shut=!!d&&besieged(t,d.id),eat=shut?Math.ceil(need*rationShare(t,d.id)/1000):need; // on short rations it eats less than it needs
   const start=g.stock;if(d){let n=Math.min(Math.max(0,eat-g.stock),spareFood(t,d,g));d.stock-=n;g.stock+=n}
   // A train feeds the month's rations directly, so the army's carried food stays in reserve for later marches.
   if(t.trains&&trainsReach(t,g)){let r=trainDraw(t,g,need-(g.stock-start),id=>D(t,id).stock,(id,n)=>{D(t,id).stock-=n});g.stock+=r.got;t.food.consumed+=r.lost;if(r.lost)t.trains.consumedByTrainsSP+=r.lost}
   let deficit=need-eat+consume(g,eat)+g.shortage,den=Math.max(1,need+g.shortage);g.lastSupply={need,deficit,ratio:Math.min(1,deficit/den)};
   // Provisional nonfatal loss of readiness; one rounding per group/domain,
   // distributed deterministically across eligible lots (not per tiny lot).
   const marched=HUNGRY_MARCH_EXTRA*(g.hungry??0)/t.rules.monthDays;
   if(shut&&t.rations)losses(groupLots(t,g.id),g.lastSupply.ratio,t.rations.loss);else if(t.hunger&&!shut)starved(groupLots(t,g.id),Math.min(1,(g.lastSupply.ratio*t.hunger.permille+marched*t.rules.attritionPermille)/1000));else losses(groupLots(t,g.id),g.lastSupply.ratio+marched);
   g.spent=0;g.marchDays=0;g.shortage=0;delete g.clock;delete g.hungry
  }
  // What hunger took from an army this month counts towards its sick, so nobody is lost to both.
  const hungry=new Map();for(const m of attrition)hungry.set(m.lotId,(hungry.get(m.lotId)??0)+m.quantity);
  const taken=crowded.map(id=>sum(able(id),l=>hungry.get(l.id)??0));
  if(attrition.length)event("move",{moves:attrition,evidence:"Provisional supply shortfall readiness loss"});
  const ill=crowded.flatMap((id,i)=>Camps.ill(able(id),t.camps,taken[i]));
  if(ill.length)event("move",{moves:ill,evidence:"Sickness in a crowded camp"});
  for(let z of t.sieges.filter(z=>z.status==="active"))z.months++;
  t.day+=t.rules.monthDays;t.turn++;if(t.winter)season(t);event("advance");if(t.replacements&&calendar(t)?.month===3)newSoldiers();t.freight={};siegeCleanup();break
 }
 default:throw Error("unknown strategic order "+e.kind);
 }
 trainMemo.delete(t); // the draft changed after its train sources were worked out
 if(e.kind!=="march")t.events.push(cp(e));completeJournal(t,s);validate(t);return t
}
// Dijkstra route preview. Hostile forces/fortifications are terminal
// destinations, not through routes. Freight uses explicit supply rights.
function route(s,actor,from,to,{freight=false}={}){
 validate(s);ok(s.factions.includes(actor)&&H(s,from)&&H(s,to),"unknown route endpoints");
 // Blocked edges and impassable land are left out of the ground's neighbours already.
 const ground=groundOf(s),land=s.hexes,size=land.length,best=new Float64Array(size).fill(Infinity),before=new Int32Array(size).fill(-1),closed=new Uint8Array(size),edgeKey=(a,b)=>[a,b].sort().join("|"),roads=s.roads.length?new Set(s.roads.map(a=>edgeKey(...a))):null,first=ground.at.get(from),heap=[[0,first]];best[first.i]=0;
 function push(x){heap.push(x);let i=heap.length-1;while(i){let p=(i-1)>>1;if(heap[p][0]<=x[0])break;heap[i]=heap[p];i=p;heap[i]=x}}
 function pop(){let a=heap[0],x=heap.pop();if(heap.length){let i=0;heap[0]=x;while(2*i+1<heap.length){let j=2*i+1;if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++;if(heap[j][0]>=x[0])break;heap[i]=heap[j];i=j;heap[i]=x}}return a}
 // Rights depend on a hex's owner alone, and nothing moves during the search, so both are worked out once for it.
 const perOwner=f=>{const known=new Map();return o=>{let v=known.get(o);if(v===undefined){v=f(o);known.set(o,v)}return v}},foe=perOwner(o=>hostile(s,actor,o)),enter=perOwner(o=>access(s,actor,{owner:o},freight));
 const held=new Map(),standing=(id,x)=>{const a=held.get(id);if(a)a.push(x);else held.set(id,[x])};for(const g of s.groups)if(foe(g.owner))standing(g.hex,()=>present(s,g));for(const d of s.sites)if(foe(d.owner))standing(d.hex,()=>d.fort||defended(s,d));
 const contested=id=>!!held.get(id)?.some(f=>f()),sieged=freight?new Set(s.sieges.filter(z=>z.status==="active").map(z=>D(s,z.site).hex)):null;
 while(heap.length){const [spent,x]=pop();if(closed[x.i])continue;closed[x.i]=1;
  if(x.id===to){const path=[];for(let i=x.i;i>=0;i=before[i])path.push(land[i].id);path.reverse();return {path,cost:spent,edges:path.length-1,nominalMiles:(path.length-1)*12,freight}}
  if(x!==first&&contested(x.id))continue;
  for(const y of ground.next(x)){const h=land[y.i];if(closed[y.i]||!enter(h.owner)||freight&&(contested(y.id)||sieged.has(y.id)))continue;
   const d=spent+(roads?.has(edgeKey(x.id,y.id))?s.rules.roadCost:s.rules.terrainCost[h.terrain])+(freight?0:ferry(s,x.id,y.id));if(d<best[y.i]){best[y.i]=d;before[y.i]=x.i;push([d,y])}}
 }return null
}
// Read-only access rules used by route(), exposed for route-option planners (P04): whether the
// actor may enter a hex (march or freight) and whether a hex is held by hostile forces.
function routeRules(s,actor,freight=false){
 const contested=id=>s.groups.some(g=>g.hex===id&&hostile(s,actor,g.owner)&&present(s,g))||s.sites.some(d=>d.hex===id&&(d.fort||defended(s,d))&&hostile(s,actor,d.owner));
 const besieged=id=>s.sieges.some(z=>z.status==="active"&&D(s,z.site).hex===id);
 return {contested,besieged,access:h=>access(s,actor,h,freight),enter:h=>access(s,actor,h,freight)&&(!freight||!contested(h.id)&&!besieged(h.id)),relation:o=>o===actor?"self":o===null?"unassigned":relation(s,actor,o)};
}
// Cache only a successful exact replay, as an independent serialized snapshot.
// Imported documents must still prove an exact prefix and exact final state; a checksum
// supplied inside a save is never a substitute for validation.
let replayPrefix=null;
function replay(ledger,refs,doc){
 const s=journal(ledger,refs,doc.genesis,doc.events);
 ok(same(s,doc),"strategic journal/snapshot mismatch");return s
}
// P17 compact saves: rebuild the state from its genesis and event journal alone. The caller
// checks the result against the save's own state signature: fits(text of the state) says whether it is the one saved.
// Not careful: one working copy for all orders, for a caller who checks the result and goes back to the careful way if
// it does not fit. A careful second look starts from the beginning.
function journal(ledger,refs,genesis,events,{careful=true,fits=null}={}){
 const doc={genesis,events},ledgerKey=JSON.stringify(ledger),refsKey=JSON.stringify(refs);
 let s=null,start=0;
 if(!(careful&&fits)&&replayPrefix&&replayPrefix.ledgerKey===ledgerKey&&replayPrefix.refsKey===refsKey&&Array.isArray(doc.events)&&doc.events.length>=replayPrefix.count){
  const prior=JSON.parse(replayPrefix.snapshot);
  if(same(prior.genesis,doc.genesis)&&prior.events.every((e,i)=>same(e,doc.events[i]))){s=prior;start=prior.events.length;validate(s)}
 }
 if(!s)s=create(ledger,doc.genesis);
 const step=x=>{const {traversed,halted,...input}=x;return careful?input:plain(input)};
 if(start<doc.events.length)s=lightly(()=>{let s1=careful?s:{...plain({...s,genesis:null,hexes:null,roster:null}),genesis:s.genesis,hexes:s.hexes,roster:s.roster},was=replaying;
  if(!careful)replaying={count:s1.events.length};
  try{for(let i=start;i<doc.events.length;){
   if(resourceKind(doc.events[i].kind)){
    const batch=[];while(i<doc.events.length&&batch.length<512&&resourceKind(doc.events[i].kind))batch.push(step(doc.events[i++]));s1=applyResourceBatch(s1,batch)
   }else s1=apply(s1,ledger,refs,step(doc.events[i++]))}}finally{replaying=was}
  if(!careful){const {genesis,hexes,roster,permissions,events:all,...rest}=s1;s1={...s1,...plain(rest)};Object.freeze(all);trustedFrozen.add(all)}
  return s1});
 if(start<doc.events.length){keep(s);Object.freeze(s.events)}
 const snapshot=JSON.stringify(s);if(fits&&!fits(snapshot))return null;
 replayPrefix=snapshot.length<=64000000?{snapshot,count:s.events.length,ledgerKey,refsKey}:null;return s
}
function view(s){validate(s);return {turn:s.turn,day:s.day,calendar:calendar(s),phase:s.phase,food:cp(s.food),groups:s.groups.map(g=>({...cp(g),dailyDemand:demand(s,g),assets:groupLots(s,g.id).map(l=>({...cp(l),profile:C(s,l.cohortId).profile,kind:C(s,l.cohortId).kind}))})),sites:cp(s.sites),contacts:contacts(s),sieges:cp(s.sieges),engagements:cp(s.engagements)}}
api={rationShare,boatSources,boatLoads,ferry,recent,lotDemand,besieged,RECENT_MAPS,fighters,combatReady,spareLots:s=>U.spare(s.roster),groupLots,cohort:C,lightly,townless,freeze:deepFreeze,freedFor,landings,waiting,heldBySiege,trainsReach,captors,relation,issueForecast,trainSources,trainDraw,garrisonFood,spareFood,homeward,rescue,create,validate,apply,applyResourceBatch,hasEventId,trustedImmutable,replay,journal,view,contacts,present,route,routeRules,calendar,constructionFriend,screenMap,hexId,dist,edge,demand,defaults,groupPlace,sitePlace,fieldPlace};

return api;
})();
globalThis.EVSModules["opening_data.cjs"] = (function(){
"use strict";
let api;
"use strict";
// An opening made from data alone. A starting point lists it as {id, data:"file.json", label}; nothing about it is code.
// atWar [[a, b]] adds wars to those in the file, so that a later opening can share the file of an earlier one.
// The file holds:
//   assumption, calendarStart {year,month,era}, rules, relations, permissions, releaseTurn   as strategic_campaign.cjs takes them
//   goodwill    [{a, b, value}]: neutrals who start as friends (+1, +2) or not (-1, -2); every other pair starts at 0
//   grades      the rule for troop grades (troop_grades.cjs)
//   slotCap     the most people, animals and engines in one army
//   land        {map, regions, picks}: the shared hex map and a file that gives each land hex a region and a holder
//               (la3429_political_map.json); or hexes, a plain list
//   towns       [{id, name, owner, hex, fort, production, stock, capacity}]; production is food a month. Without a stock
//               a town opens with 60 days of food for the soldiers on its hex, and without a capacity it has room for
//               its stock and a month's production
//   armies      [{id, owner, hex, troops:{"he":1200,"named:Elrond":1,"avenger":4}}], by the troop ids of the ledger.
//               Soldiers are counted with their officers; horses go with their riders and crews with their engines.
//               garrison:true puts them in the town on that hex instead of in an army
// Every soldier, hero and engine the ledger gives a people has to stand somewhere, or the file is refused.
const S=globalThis.EVSModules["strategic_campaign.cjs"],U=globalThis.EVSModules["unified_roster.cjs"];
const DAYS=60,ok=(v,m)=>{if(!v)throw Error("Opening data: "+m)},sum=(a,f=x=>x)=>a.reduce((n,x)=>n+f(x),0),sea=["water","outside"];
// Shares of a whole number by weight, the largest remainders first. No share is above its weight while total <= the weights' sum.
function shares(total,weights){
 const all=sum(weights),out=weights.map(w=>all?Math.floor(total*w/all):0),rest=weights.map((w,i)=>[all?total*w%all:0,i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]);
 for(let k=0,left=total-sum(out);k<left;k++)out[rest[k][1]]++;return out;
}
function land(source,{map,regions,picks={}}){
 const cells=JSON.parse(source(map)),d=JSON.parse(source(regions)),holder=d.regions.map(r=>r.holder),of=[];
 for(const [k,v] of Object.entries(picks)){const c=d.choices?.[k];ok(c?.holders.includes(v),"unknown choice "+k+": "+v);holder[d.regions.findIndex(r=>r.id===c.region)]=v}
 for(const [n,count] of d.runs)for(let k=0;k<count;k++)of.push(n);ok(of.length===cells.cells.length,"the regions do not fit the map");
 // Edge cells the scan left open are the terrain the map shows there, or sea where no region reaches.
 return {blocked:cells.blocked.map(([a,b,c,e])=>[S.hexId(a,b),S.hexId(c,e)]),hexes:cells.cells.map(([q,r,ext,t,shown,...x],i)=>{
  const n=of[i],drawn=cells.terrains[t],terrain=drawn!=="review"?drawn:n?cells.terrains[shown]:"water",grade=cells.mountainGrades[x.at(-1)];ok(!n||!sea.includes(terrain),"land in the sea at "+S.hexId(q,r));
  return {id:S.hexId(q,r),q,r,terrain,owner:n?holder[n-1]:null,...(n?{region:d.regions[n-1].id}:{}),...(grade?{mountainGrade:grade}:{})}})};
}
// Goodwill before the first month. War and alliance bring their own, so only neutrals can have it.
function friends(D,factions){
 const same=(x,y)=>x.a===y.a&&x.b===y.b||x.a===y.b&&x.b===y.a,all=D.goodwill??[];
 for(const [i,x] of all.entries())ok(x.a!==x.b&&factions.includes(x.a)&&factions.includes(x.b)&&[-2,-1,1,2].includes(x.value)&&!all.slice(0,i).some(y=>same(x,y))&&!D.relations.some(r=>r.kind!=="neutral"&&same(x,r)),"bad goodwill between "+x.a+" and "+x.b);
 return all.length?{goodwill:all}:{};
}
// Who stands where: every cohort of the roster shared out over the armies that hold its troop type.
function deployment(cohorts,armies,rest){
 const refs=[],parts=armies.map(()=>[]),reserves=new Map(),used=new Set(),place=(c,list)=>{refs.push([c.id,c.faction,c.quantity]);for(const [to,n] of list)if(n)to.push([refs.length-1,n]);used.add(c.id)};
 for(const f of new Set(cohorts.filter(c=>!c.conditional).map(c=>c.faction))){
  const mine=cohorts.filter(c=>c.faction===f&&!c.conditional),at=armies.map((a,i)=>[a,parts[i]]).filter(([a])=>a.owner===f);
  for(const id of new Set(at.flatMap(([a])=>Object.keys(a.troops)))){
   const own=mine.filter(c=>(c.mountProfile??c.profile)===id||id==="mum"&&c.profile==="mumcrew"),here=at.filter(([a])=>a.troops[id]),want=here.map(([a])=>a.troops[id]);
   const men=own.filter(c=>["ordinary","embedded","magic","hero"].includes(c.kind)).sort((a,b)=>a.quantity-b.quantity),things=own.filter(c=>c.domain!=="personnel"&&c.kind!=="pairedMount"),main=men.length?men:things,have=sum(main,c=>c.quantity);
   ok(have,f+" has no "+id);ok(sum(want)===have,f+" has "+have+" "+id+", but its armies hold "+sum(want));
   const room=[...want];for(const c of main)place(c,shares(c.quantity,room).map((n,i)=>{room[i]-=n;return [here[i][1],n]}));
   for(const c of own)if(!main.includes(c)&&["crew","pairedMount"].includes(c.kind))place(c,shares(c.quantity,want).map((n,i)=>[here[i][1],n]));
  }
 }
 // What takes no part in a campaign yet waits at home: scribes, spare crews and the conditional stock of a region.
 for(const c of cohorts){if(used.has(c.id))continue;
  ok(c.conditional||["administrative","marauderCrew"].includes(c.kind),c.faction+": "+c.quantity+" "+c.profile+" stand nowhere");
  const site=rest(c.faction);ok(site,c.faction+" has no town for its "+c.profile);if(!reserves.has(site))reserves.set(site,{site,owner:c.faction,parts:[]});place(c,[[reserves.get(site).parts,c.quantity]])}
 return {refs,parts,reserves:[...reserves.values()]};
}
function make(ledger,source,{id,data,atWar=[]}){
 const file=typeof data==="string"?JSON.parse(source(data)):data,D={...file,relations:[...file.relations,...atWar.map(([a,b])=>({a,b,kind:"hostile"}))]},ground=D.land?land(source,D.land):{hexes:D.hexes,blocked:D.blocked??[]},at=new Map(ground.hexes.map(h=>[h.id,h]));
 const roster={baseline:"inactive",assumption:D.assumption,day:0,...(D.grades?{grades:D.grades}:{})},cohorts=U.partition(ledger,roster),by=new Map(cohorts.map(c=>[c.id,c])),towns=new Map();
 for(const t of D.towns){const h=at.get(t.hex);ok(h&&!sea.includes(h.terrain),t.id+" is not on land");ok(h.owner===t.owner,t.id+" is "+t.owner+"'s, on land of "+h.owner);ok(!towns.has(t.hex),t.id+" shares its hex with "+towns.get(t.hex)?.id);towns.set(t.hex,t)}
 for(const a of D.armies){ok(at.get(a.hex)?.owner===a.owner,a.id+" does not stand on its own land");ok(!a.garrison||towns.has(a.hex),a.id+" has no town to hold")}
 const {refs,parts,reserves}=deployment(cohorts,D.armies,f=>D.towns.find(t=>t.owner===f)?.id),rules=D.rules??{},food={personnel:rules.personFood??1,creature:rules.creatureFood??2,hardware:rules.hardwareFood??0};
 const all=D.armies.map((a,i)=>{const slots=sum(parts[i],p=>p[1]),dailySP=sum(parts[i],([r,n])=>n*food[by.get(refs[r][0]).domain]);ok(slots,a.id+" is empty");ok(a.garrison||slots<=D.slotCap,a.id+" holds "+slots+", more than "+D.slotCap);return {...a,parts:parts[i],slots,dailySP}}),armies=all.filter(a=>!a.garrison);
 const sites=D.towns.map(({id,name,owner,hex,fort=0,production=0,stock,capacity})=>{stock??=DAYS*sum(all.filter(a=>a.hex===hex),a=>a.dailySP);return {id,...(name?{name}:{}),owner,hex,fort,production,stock,capacity:capacity??stock+production,recruitCap:sum(reserves.filter(r=>r.site===id),r=>sum(r.parts,p=>p[1]))}});
 const factions=[...new Set([...ground.hexes.map(h=>h.owner),...cohorts.map(c=>c.faction),...D.relations.flatMap(r=>[r.a,r.b])])].filter(Boolean);
 // An opening on the shared map is drawn with its rivers and names.
 return {assumption:D.assumption,openingVersion:id,calendarStart:D.calendarStart,...(D.land?{geographyRevision:"v42-restored-v64a"}:{}),rules,hexes:ground.hexes,blocked:ground.blocked,sites,
  factions,...friends(D,factions),relations:D.relations,permissions:D.permissions??[],releaseTurn:D.releaseTurn??{},
  roster:{...roster,openingDeployment:{refs,groups:armies.map(({id,owner,parts})=>({id,owner,parts})),fixed:all.filter(a=>a.garrison).map(a=>({site:towns.get(a.hex).id,owner:a.owner,parts:a.parts})),reserves}},
  p02e:{slotCap:D.slotCap,groups:armies.map(({id,owner,hex,slots,dailySP})=>({id,owner,hex,stock:DAYS*dailySP,capacity:DAYS*dailySP,slots,dailySP})),accounts:sites.filter(d=>d.production).map(d=>({site:d.id,owner:d.owner,monthlySP:d.production,firstIssueDebitSP:0}))}};
}
const opening=(ledger,refs,source,entry)=>S.create(ledger,make(ledger,source,entry));
api={make,opening,land,shares};

return api;
})();
globalThis.EVSModules["reconnaissance.cjs"] = (function(){
"use strict";
let api;
"use strict";
// P10 reconnaissance (owner-approved P09 design, evs/runs/p09/README.md, approved 2026-12-20).
// Each faction may learn about formations it is not allied with when they come within a scouting
// range set by the target's size (P09 conversion of Domains at War pp. 58-61 to 12-mile hexes:
// <=120 people 2 hexes, <=600 4, <=3,000 6, more 8). A roll is one D6 with the old Last Alliance
// modifiers (LA1 lines 48-51): 4+ raises what the faction knows by one level, 6+ by two, up to
// Observed. Rolls happen only when a target first comes within range, when the observer closes to a
// nearer distance band, or after 7 days (a labelled gameplay assumption) still in range. Dice are a
// deterministic function of the campaign seed, the pair and the day, and every roll is logged, so
// re-running a month never changes or adds a result. Only the observing faction learns anything.
const ok=(v,m)=>{if(!v)throw Error(m)},sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),cp=x=>JSON.parse(JSON.stringify(x));
const POLICY=Object.freeze({
 id:"P09-v1",die:6,success:4,major:6,cap:3,refreshDays:7,small:600,
 ranges:Object.freeze([[120,2],[600,4],[3000,6],[Infinity,8]]),
 bands:Object.freeze([0,1,2,4,6,8]),
 conceal:Object.freeze(["forest","wetland","mountain"]),
 sizeBands:Object.freeze([[600,"600 or fewer"],[3000,"601-3,000"],[12000,"3,001-12,000"],[36000,"12,001-36,000"],[72000,"36,001-72,000"],[Infinity,"more than 72,000"]])
});
const LEVELS=Object.freeze(["Rumour","Contact","Identified","Observed"]);
const STANCES=Object.freeze(["offensive","defensive","evasive"]);
const LIVE=new Set(["ready","regrouping","wounded","damaged","disabled","committed","reserved"]);
const coords=new Map(),xy=h=>{let c=coords.get(h);if(!c){c=h.split(",").map(Number);coords.set(h,c)}return c};
const dist=(a,b)=>{const [q,r]=xy(a),[x,y]=xy(b);return Math.max(Math.abs(q-x),Math.abs(r-y),Math.abs(q+r-x-y))};
const rel=(s,a,b)=>a===b?"allied":s.relations.find(r=>r.a===a&&r.b===b||r.a===b&&r.b===a)?.kind??"neutral";
const rangeFor=n=>POLICY.ranges.find(([max])=>n<=max)[1];
const bandOf=d=>POLICY.bands.find(b=>d<=b);
const sizeBand=n=>POLICY.sizeBands.find(([max])=>n<=max)[1];
// A distant report gives only a rough position: the observer's hex moved the report's distance band
// along the nearest of the six hex directions toward the target.
const DIRS=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
function estimate(from,to,band){const [q,r]=xy(from),d=dist(from,to);let best=null;for(const [a,b] of DIRS){const e=(q+a*d)+","+(r+b*d),x=dist(e,to);if(!best||x<best.x)best={a,b,x}}return (q+best.a*band)+","+(r+best.b*band)}
function hash(text){let h=0x811c9dc5;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}h^=h>>>16;h=Math.imul(h,0x85ebca6b)>>>0;h^=h>>>13;h=Math.imul(h,0xc2b2ae35)>>>0;h^=h>>>16;return h>>>0}
// Tamper-evident journal: a running digest over every logged row (a trimmed prefix is folded into
// recon.trimmed with its digest, row count and the pair levels it reached), and each successful row
// carries a digest of the report it produced. No secret key: this detects edits, it is not a lock.
const h2=t=>hash(t).toString(36)+hash("x"+t).toString(36);
const checkOf=t=>h2(JSON.stringify({count:t.count,digest:t.digest,levels:t.levels,lastAbs:t.lastAbs,reports:t.reports}));
function digestOf(start,rows){let d=start??"0";for(const x of rows)d=h2(d+"|"+JSON.stringify(x));return d}
function die(seed,...parts){return 1+hash(seed+"|"+parts.join("|"))%POLICY.die}
function seedOf(s){return "seed-"+hash(JSON.stringify(s.genesis??{})).toString(36)+(s.dice?"-"+s.dice.toString(36):"")}
// The campaign's dice are set at the start, before any roll, so only the seed needs to change.
function reseed(r,s){ok(!r.log.length&&!r.trimmed,"Scouting has already begun");return {...r,seed:seedOf(s)}}
function blank(s){return {schema:"EVS-recon-v1",policy:POLICY.id,seed:seedOf(s),postures:{},start:null,episodes:{},intel:{},log:[]}}
function validate(s,r){
 ok(r&&r.schema==="EVS-recon-v1"&&r.policy===POLICY.id&&typeof r.seed==="string"&&r.seed.length>0&&r.seed.length<=100,"Invalid reconnaissance record");
 ok(r.postures&&typeof r.postures==="object"&&Object.entries(r.postures).every(([id,p])=>typeof id==="string"&&p&&(p.stance===undefined||STANCES.includes(p.stance))&&(p.scout===undefined||typeof p.scout==="boolean")&&(p.screen===undefined||typeof p.screen==="boolean")),"Invalid formation posture");
 ok(r.start===null||Number.isSafeInteger(r.start?.turn)&&Number.isSafeInteger(r.start.index)&&r.start.hexes&&typeof r.start.hexes==="object","Invalid reconnaissance month start");
 ok(r.episodes&&typeof r.episodes==="object"&&r.intel&&typeof r.intel==="object"&&Array.isArray(r.log)&&(r.cursor===undefined||Number.isSafeInteger(r.cursor))&&(r.encounters===undefined||Array.isArray(r.encounters)&&r.encounters.every(e=>typeof e.hex==="string"&&typeof e.class==="string"&&Number.isSafeInteger(e.turn))),"Invalid reconnaissance record");
 for(const [f,known] of Object.entries(r.intel)){ok(s.factions.includes(f)&&known&&typeof known==="object","Invalid intelligence owner");for(const x of Object.values(known))ok(Number.isSafeInteger(x.level)&&x.level>=0&&x.level<=POLICY.cap&&Number.isSafeInteger(x.abs),"Invalid intelligence report")}
 // Journal integrity: every logged roll must be the deterministic die for its pair and day, its total and
 // gain must follow from the die and the listed modifiers, and rows must be in calendar order. Reports must
 // be the last successful roll of their pair. Rolls are never recomputed against today's roster.
 if(s.genesis)ok(r.seed===seedOf(s),"Reconnaissance journal seed does not match this campaign");
 const md=s.rules?.monthDays??30,seen=new Set(),levels=new Map(Object.entries(r.trimmed?.levels??{})),lastGain=new Map(),full=r.digest!==undefined;let prev=r.trimmed?.lastAbs??-Infinity;
 ok(r.trimmed===undefined||r.trimmed&&Number.isSafeInteger(r.trimmed.count)&&typeof r.trimmed.digest==="string"&&r.trimmed.levels&&typeof r.trimmed.levels==="object","Invalid reconnaissance journal checkpoint");
 if(full)ok(r.digest===digestOf(r.trimmed?.digest,r.log),"Reconnaissance journal digest mismatch: rows were added, removed or edited");
 // The archive checkpoint (count, digest, levels, last day and the latest report of each archived pair) is
 // itself digested, so editing any of it is detected; archived reports are checked like retained ones.
 if(full&&r.trimmed)ok(r.trimmed.reports&&typeof r.trimmed.reports==="object"&&r.trimmed.check===checkOf(r.trimmed),"Reconnaissance journal checkpoint mismatch");
 for(const x of r.log){
  ok(x&&Number.isSafeInteger(x.abs)&&Number.isSafeInteger(x.turn)&&Number.isSafeInteger(x.day)&&x.day>=0&&x.day<=md&&x.abs===x.turn*md+x.day&&x.abs>=prev,"Reconnaissance journal row out of calendar order");prev=x.abs;
  ok(typeof x.observer==="string"&&typeof x.target==="string"&&typeof x.by==="string"&&Array.isArray(x.mods)&&x.mods.every(m=>m&&Number.isSafeInteger(m.value)&&typeof m.label==="string"),"Invalid reconnaissance journal row");
  const k=x.observer+"|"+x.target;ok(!seen.has(k+"|"+x.abs),"Repeated reconnaissance roll in journal");seen.add(k+"|"+x.abs);
  ok(x.roll===die(r.seed,x.observer,x.target,x.abs),"Reconnaissance journal roll mismatch: logged die is not the campaign's die for that day");
  ok(x.total===x.roll+sum(x.mods,m=>m.value)&&x.gain===(x.total>=POLICY.major?2:x.total>=POLICY.success?1:0),"Reconnaissance journal total or gain mismatch");
  if(x.gain&&full)ok(typeof x.report==="string","Reconnaissance journal row lacks its report digest");
  if(full||r.log.length<5000){const before=levels.get(k)??null,level=x.gain?Math.min(POLICY.cap,(before??0)+x.gain):before;ok((x.level??null)===level,"Reconnaissance journal level mismatch");levels.set(k,level);if(x.gain)lastGain.set(k,x)}
 }
 if(full||r.log.length<5000){
  const expect=new Map(full&&r.trimmed?Object.entries(r.trimmed.reports):[]);for(const [k,g] of lastGain)expect.set(k,g);
  for(const [f,known] of Object.entries(r.intel))for(const [id,x] of Object.entries(known)){const g=expect.get(f+"|"+id);ok(g&&g.abs===x.abs&&g.level===x.level&&(typeof g.report!=="string"||g.report===h2(JSON.stringify(x))),"Intelligence report does not match its journal roll")}
  for(const k of expect.keys()){const i=k.indexOf("|"),f=k.slice(0,i),id=k.slice(i+1);ok(r.intel[f]?.[id],"Intelligence report missing for a successful journal roll")}}
 return r;
}
// Physical facts about one formation, read from its actual roster lots.
function lotsByGroup(s){const m=new Map();for(const l of s.roster.lots)if(l.place?.startsWith("group:")){const k=l.place.slice(6);const a=m.get(k);if(a)a.push(l);else m.set(k,[l])}return m}
function profile(s,g,cohorts,lots=null){
 let people=0,mounted=0,fighters=0,creatures=0,hardware=0;const types=new Set(),roster=new Map();
 for(const l of lots?lots.get(g.id)??[]:s.roster.lots){if(l.place!=="group:"+g.id||!LIVE.has(l.status))continue;const c=cohorts.get(l.cohortId);if(!c)continue;
  if(c.domain==="personnel"){if(c.kind==="administrative")continue;people+=l.quantity;const k=c.code?.slice(1);const m=["HC","LC","CA"].includes(k);
   if(!["crew","marauderCrew"].includes(c.kind)){fighters+=l.quantity;if(m)mounted+=l.quantity}
   types.add(c.kind==="hero"||c.kind==="magic"?"commanders":["crew","marauderCrew"].includes(c.kind)?"crews":m?"cavalry":k==="AR"?"archers":"infantry")}
  else if(c.domain==="creature"){if(["pairedMount","draft","mount"].includes(c.kind))continue;creatures+=l.quantity;types.add("creatures")}
  else if(c.domain==="hardware"){hardware+=l.quantity;types.add(c.kind==="chariot"?"chariots":"siege engines")}
  else continue;
  const key=(c.label&&!/remainder/i.test(c.label)?c.label+" - ":"")+(c.profile??c.kind)+" "+(c.code??c.kind);roster.set(key,(roster.get(key)??0)+l.quantity)}
 return {people,mounted,fighters,creatures,hardware,types:[...types].sort(),roster:[...roster].sort((a,b)=>a[0].localeCompare(b[0])).map(([name,quantity])=>({name,quantity}))};
}
function stance(w,id){
 const p=w.recon?.postures?.[id]?.stance;if(p)return {stance:p,source:"set by referee"};
 const o=(w.command?.operations??[]).find(o=>!o.paused&&o.kind!=="mobilize"&&o.members.some(m=>m.id===id));
 if(o?.kind==="attack")return {stance:"offensive",source:"Attack order"};if(o?.kind==="withdraw")return {stance:"evasive",source:"Withdraw order"};
 return {stance:"defensive",source:o?"default for "+o.kind+" order":"default"};
}
// Where each formation was on each march day of the month, from the month's journal.
// start: hex of every formation at the start of the month (null when not known; then only the
// month-end positions are checked).
function timeline(s,S,start){
 if(!start||start.turn!==s.turn||!(start.index<=s.events.length))return {exact:false,steps:new Map(s.groups.map(g=>[g.id,[[s.rules.monthDays,g.hex]]]))};
 const events=s.events.slice(start.index).filter(e=>e.turn===s.turn),known=start.hexes;
 const steps=new Map(),clock=new Map(),at=new Map();
 for(const [id,hex] of Object.entries(known)){steps.set(id,[[0,hex]]);clock.set(id,0);at.set(id,hex)}
 for(const e of events){
  if(e.kind==="march"){if(!at.has(e.group))continue;let t=Math.max(clock.get(e.group),Number.isSafeInteger(e.depart)?e.depart:0),h=at.get(e.group);for(const x of e.traversed??[]){let c;try{c=S.edge(s,h,x)}catch{c=0}t=Math.min(s.rules.monthDays,t+c);h=x;steps.get(e.group).push([t,x])}clock.set(e.group,t);at.set(e.group,h)}
  else if(e.kind==="retreat"){if(!at.has(e.group))continue;let t=clock.get(e.group),c;try{c=S.edge(s,at.get(e.group),e.to)}catch{c=0}t=Math.min(s.rules.monthDays,t+c);steps.get(e.group).push([t,e.to]);clock.set(e.group,t);at.set(e.group,e.to)}
  else if(e.kind==="split"&&at.has(e.group)){const t=clock.get(e.group);const now=[t,at.get(e.group)];if(steps.has(e.newGroup))steps.get(e.newGroup).push(now);else steps.set(e.newGroup,[now]);clock.set(e.newGroup,t);at.set(e.newGroup,at.get(e.group))}
  else if(e.kind==="form"||e.kind==="garrison"){const d=s.sites.find(d=>d.id===e.site);if(d){steps.set(e.group,[[0,d.hex]]);clock.set(e.group,0);at.set(e.group,d.hex)}}
  else if(e.kind==="merge"||e.kind==="disband"){const g=e.group;if(steps.has(g))steps.get(g).push([clock.get(g),null])}
 }
 for(const g of s.groups)if(!steps.has(g.id))steps.set(g.id,[[0,g.hex]]);
 return {exact:true,steps};
}
function positionOn(steps,day){let hex;for(const [t,h] of steps){if(t>day)break;hex=h}return hex}
// One month of reconnaissance for the workspace w (orders already carried out, before end-month).
// untilDay: check only up to that march day (an interrupted month). Days already checked earlier in
// the month (r.cursor) are never checked again.
function month(w,S,{untilDay=null}={}){
 const s=w.state,r=cp(w.recon??blank(s)),cohorts=new Map(s.roster.cohorts.map(c=>[c.id,c])),hexes=new Map(s.hexes.map(h=>[h.id,h]));
 const live=s.groups.filter(g=>S.present(s,g)),byGroup=lotsByGroup(s),info=new Map(live.map(g=>[g.id,profile(s,g,cohorts,byGroup)])),owner=new Map(live.map(g=>[g.id,g.owner]));
 const tl=timeline(s,S,r.start),base=s.turn*s.rules.monthDays,last=untilDay??s.rules.monthDays,nLog=r.log.length;
 if(r.digest===undefined&&!nLog&&!r.trimmed)r.digest="0"; // new journals are digest-chained; legacy ones keep the older checks
 const days=(tl.exact?[...Array(s.rules.monthDays+1).keys()]:[s.rules.monthDays]).filter(d=>d<=last&&(r.cursor==null||base+d>r.cursor));
 const factions=[...new Set(live.map(g=>g.owner))].sort(),fresh=[],relc=new Map(),allied=(a,b)=>{const k=a+"|"+b;let v=relc.get(k);if(v===undefined){v=rel(s,a,b)==="allied";relc.set(k,v)}return v};
 const mounted=id=>info.get(id).mounted>0;
 // A formation split off in the same hex is the same physical presence: it inherits its parent's watch
 // (episode), so a split alone never earns a fresh roll. Only closing in or the 7-day refresh does.
 const parent=new Map();for(const e of s.events)if(e.kind==="split"&&e.newGroup&&e.group)parent.set(e.newGroup,e.group);
 const inherit=(f,tid,th,pos,abs)=>{let p=parent.get(tid);const seenIds=new Set();while(p&&!seenIds.has(p)){seenIds.add(p);const ep=r.episodes[f+"|"+p];if(ep?.active&&ep.out!==abs&&(!pos.has(p)||pos.get(p)===th||!s.groups.some(g=>g.id===p)))return {...ep};p=parent.get(p)}return null};
 let sig=null,cands=[];
 for(const day of days){
  const abs=s.turn*s.rules.monthDays+day,pos=new Map();
  for(const g of live){const h=positionOn(tl.steps.get(g.id)??[[0,g.hex]],day);if(h)pos.set(g.id,h)}
  const now=[...pos].map(x=>x.join("@")).join(";");
  // Only movement changes who is within range; on a quiet day just the 7-day refreshes are due.
  if(now!==sig){sig=now;cands=[];
   const conc=new Map();for(const [id,h] of pos){const k=owner.get(id)+"@"+h;const c=conc.get(k)??{people:0,ids:[]};c.people+=info.get(id).people;c.ids.push(id);conc.set(k,c)}
   const byOwner=new Map();for(const [id,h] of pos){const o=owner.get(id),[q,r]=h.split(",").map(Number);let a=byOwner.get(o);if(!a)byOwner.set(o,a=[]);a.push({id,hex:h,q,r})}
   for(const f of factions){
    const mine=byOwner.get(f);if(!mine)continue;
    for(const [tid,th] of pos){const to=owner.get(tid);if(to===f||allied(f,to))continue;
     const c=conc.get(to+"@"+th),range=c.range??=rangeFor(c.people),key=f+"|"+tid,[tq,tr]=th.split(",").map(Number);let best=null;
     for(const o of mine){const d=(Math.abs(o.q-tq)+Math.abs(o.r-tr)+Math.abs(o.q+o.r-tq-tr))/2;if(!best||d<best.d||d===best.d&&o.id<best.id)best={id:o.id,hex:o.hex,d}}
     if(best.d>range){const ep=r.episodes[key];if(ep&&ep.active){ep.active=false;ep.out=abs}continue}
     cands.push({f,tid,th,to,c,range,key,best})}}
  }
  for(const {f,tid,th,to,c,range,key,best} of cands){
    let ep=r.episodes[key];if(!ep){const inh=inherit(f,tid,th,pos,abs);if(inh){ep=r.episodes[key]=inh}}
    const band=bandOf(best.d);let trigger=null;
    if(!ep||!ep.active){if(ep&&ep.out===abs){ep.active=true;continue}trigger="entered range"}
    else if(band<ep.band)trigger="closed to "+(band===0?"the same hex":band===1?"an adjacent hex":band+" hexes");
    else if(abs-ep.last>=POLICY.refreshDays)trigger=POLICY.refreshDays+" days in range";
    if(!trigger)continue;
    const mods=[],add=(v,label)=>mods.push({value:v,label});const og=live.find(g=>g.id===best.id),oi=info.get(best.id);
    if(r.postures[best.id]?.scout&&mounted(best.id))add(1,"scouting order");
    if(oi.fighters&&oi.mounted*2>oi.fighters)add(1,"cavalry majority");
    if(hexes.get(best.hex)?.owner===og.owner)add(1,"observer on own ground");
    if(POLICY.conceal.includes(hexes.get(th)?.terrain))add(-1,"target in "+hexes.get(th).terrain);
    if(c.ids.some(id=>r.postures[id]?.screen&&mounted(id)))add(-1,"target screened");
    if(c.people<=POLICY.small)add(-1,"small target");
    const roll=die(r.seed,f,tid,abs),total=roll+sum(mods,m=>m.value),gain=total>=POLICY.major?2:total>=POLICY.success?1:0;
    r.episodes[key]={active:true,band:ep?.active?Math.min(ep.band,band):band,last:abs,out:ep?.out??null};
    const before=r.intel[f]?.[tid],level=gain?Math.min(POLICY.cap,(before?.level??0)+gain):before?.level;
    r.log.push({abs,turn:s.turn,day,observer:f,by:best.id,target:tid,distance:best.d,trigger,roll,mods,total,gain,level:level??null});
    if(!gain)continue;
    const ti=info.get(tid),near=best.d<=1;
    const report={level,label:LEVELS[level],abs,turn:s.turn,day,owner:to,by:best.id,distance:best.d,
     where:near?{hex:th}:{near:best.hex,within:bandOf(best.d),estimate:estimate(best.hex,th,bandOf(best.d))},size:sizeBand(c.people),
     ...(level>=2?{types:ti.types,name:live.find(g=>g.id===tid).name??tid}:{}),
     ...(level>=3?{roster:ti.roster,people:ti.people}:{}),
     ...(ti.creatures&&level>=1?{note:"Creature visibility is not modelled; size counts people only."}:{})};
    (r.intel[f]??={})[tid]=report;r.log.at(-1).report=h2(JSON.stringify(report));fresh.push({observer:f,by:best.id,target:tid,owner:to,level,day,size:report.size,first:!before,hostile:rel(s,f,to)==="hostile"});
  }
 }
 if(days.length)r.cursor=base+days.at(-1);
 if(r.digest!==undefined){r.digest=digestOf(r.digest,r.log.slice(nLog))}
 if(r.log.length>5000){const cut=r.log.slice(0,-5000),lv={...(r.trimmed?.levels??{})},rp={...(r.trimmed?.reports??{})};for(const x of cut){const k=x.observer+"|"+x.target;lv[k]=x.level;if(x.gain)rp[k]={abs:x.abs,level:x.level,...(typeof x.report==="string"?{report:x.report}:{})}}
  r.trimmed={count:(r.trimmed?.count??0)+cut.length,digest:digestOf(r.trimmed?.digest,cut),levels:lv,lastAbs:cut.at(-1).abs,reports:rp};r.trimmed.check=checkOf(r.trimmed);r.log=r.log.slice(-5000)}
 return {recon:r,fresh,exact:tl.exact};
}
// After end-month: remember where every formation starts the new month.
function startOf(r,s){return {...r,start:{turn:s.turn,index:s.events.length,hexes:Object.fromEntries(s.groups.map(g=>[g.id,g.hex]))}}}
// Before anyone marches in a month (every formation still has all its march days), remember where
// every formation starts it. Saves made mid-month without this check only the month-end positions.
function prime(w){
 const s=w.state;if(w.recon?.start?.turn===s.turn)return w;
 if(s.groups.some(g=>g.marchDays>0||g.spent>0))return w;
 return {...w,recon:startOf(w.recon??blank(s),s)};
}
function posture(w,id,patch){
 ok(w.state.groups.some(g=>g.id===id),"Unknown formation");ok(patch&&(patch.stance===undefined||patch.stance===null||STANCES.includes(patch.stance)),"Stance must be offensive, defensive or evasive");
 const r=cp(w.recon??blank(w.state)),p={...(r.postures[id]??{})};
 for(const k of ["stance","scout","screen"])if(Object.hasOwn(patch,k)){if(patch[k]===null||patch[k]===false&&k!=="stance")delete p[k];else p[k]=patch[k]}
 if(Object.keys(p).length)r.postures[id]=p;else delete r.postures[id];return {...w,recon:r};
}
function reports(w,faction){
 const known=w.recon?.intel?.[faction]??{},now=Math.max(w.state.turn*w.state.rules.monthDays,w.recon?.cursor??-Infinity);
 return Object.entries(known).map(([id,x])=>({id,...x,ageDays:now-x.abs,stale:now-x.abs>POLICY.refreshDays})).sort((a,b)=>b.abs-a.abs||a.id.localeCompare(b.id));
}
// Reported size bands become one working number: the middle of the band ("more than" bands count half as much again).
function sizeOf(x){if(Number.isSafeInteger(x.people))return x.people;const n=(x.size??"").match(/\d[\d,]*/g)?.map(v=>Number(v.replace(/,/g,"")))??[0];return /more than/.test(x.size)?n[0]*1.5:n.length>1?(n[0]+n[1])/2:n[0]}
api={sizeOf,prime,reseed,POLICY,LEVELS,STANCES,blank,validate,profile,stance,timeline,month,startOf,posture,reports,rangeFor,bandOf,sizeBand,die,dist};

return api;
})();
globalThis.EVSModules["encounter_matrix.cjs"] = (function(){
"use strict";
let api;
"use strict";
// P12 encounter classification: the owner-approved (2026-12-20) stance/awareness matrix recovered in
// P09 from Domains at War: Campaigns p. 67 (evs/runs/p09/encounter-matrix.json, checked against it by
// verify_p12_encounters.cjs) and the project's class-to-system mapping (LA2 lines 2877-2907).
// Rows are side A's stance, columns side B's. Both mutual tables are symmetric. For unilateral
// awareness the aware side is always A.
const ok=(v,m)=>{if(!v)throw Error(m)};
const STANCES=Object.freeze(["offensive","defensive","evasive"]);
const TABLES=Object.freeze({
 mutualAware:[["pitched-battle","pitched-battle","rearguard-action"],["pitched-battle","no-battle","no-battle"],["rearguard-action","no-battle","no-battle"]],
 mutualUnaware:[["meeting-engagement","meeting-engagement","skirmish"],["meeting-engagement","no-battle","no-battle"],["skirmish","no-battle","no-battle"]],
 unilateralAware:[["deep-envelopment","envelopment","rearguard-envelopment"],["ambush","no-battle","no-battle"],["no-battle","no-battle","no-battle"]]
});
const CLASSES=Object.freeze({
 "no-battle":{label:"No battle",system:null,participants:"none",surprised:null},
 "pitched-battle":{label:"Pitched battle",system:"LB",participants:"all vs all",surprised:null},
 "deep-envelopment":{label:"Deep envelopment",system:"LB",participants:"all vs all",surprised:"unaware"},
 "rearguard-action":{label:"Rearguard action",system:"WotR",participants:"offensive all vs evasive rearguard",surprised:null},
 "envelopment":{label:"Envelopment",system:"WotR",participants:"all vs all",surprised:"unaware"},
 "ambush":{label:"Ambush",system:"WotR",participants:"all vs all",surprised:"unaware"},
 "meeting-engagement":{label:"Meeting engagement",system:"SBG",participants:"vanguard vs vanguard",surprised:null},
 "rearguard-envelopment":{label:"Rearguard envelopment",system:"SBG",participants:"aware all vs unaware rearguard",surprised:"unaware"},
 "skirmish":{label:"Skirmish",system:"BC",participants:"offensive vanguard vs evasive rearguard",surprised:null,fallback:"SBG"}
});
const SYSTEMS=Object.freeze({LB:"Lost Battles",WotR:"War of the Ring",SBG:"Strategy Battle Game",BC:"Battle Companies"});
// sides: [{stance,aware},{stance,aware}] -> one classification, oriented and explained.
function classify(sides){
 ok(Array.isArray(sides)&&sides.length===2&&sides.every(x=>STANCES.includes(x?.stance)&&typeof x.aware==="boolean"),"Two sides with a stance and awareness are required");
 const [a,b]=sides,table=a.aware&&b.aware?"mutualAware":!a.aware&&!b.aware?"mutualUnaware":"unilateralAware";
 const rowSide=table==="unilateralAware"&&!a.aware?1:0,colSide=1-rowSide,row=STANCES.indexOf(sides[rowSide].stance),col=STANCES.indexOf(sides[colSide].stance);
 const id=TABLES[table][row][col],c=CLASSES[id];
 const surprised=c.surprised==="unaware"?(table==="unilateralAware"?colSide:null):null;
 const who=table==="mutualAware"?"both sides aware":table==="mutualUnaware"?"neither side aware":"side "+rowSide+" aware, side "+colSide+" unaware";
 return {table,rowSide,row,col,id,label:c.label,system:c.system,systemName:c.system?SYSTEMS[c.system]:null,fallback:c.fallback??null,participants:c.participants,surprised,
  explanation:`${who}; ${sides[rowSide].stance} (row, side ${rowSide}) against ${sides[colSide].stance} (column, side ${colSide}) gives ${c.label}`+(c.system?`; default system ${SYSTEMS[c.system]}`:"")+(c.fallback?` (optional; ${SYSTEMS[c.fallback]} or referee abstraction if Battle Companies is not used)`:"")+"."};
}
function cells(){const out=[];for(const [table,rows] of Object.entries(TABLES))rows.forEach((r,i)=>r.forEach((id,j)=>out.push({table,row:STANCES[i],col:STANCES[j],id})));return out}
api={STANCES,TABLES,CLASSES,SYSTEMS,classify,cells};

return api;
})();
globalThis.EVSModules["route_options.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Route and supply options (roadmap P04). A read-only planner over a strategic campaign state:
// it never changes the state, grants rights or invents food. For an actor and destination it
//  - finds several meaningfully different lawful routes (so a poor first corridor does not hide
//    alternatives), each scored for time, territory, forward supply points, the longest stretch on
//    carried rations, finite-transit feasibility for the chosen formations and a staging screen;
//  - when rights block the way, finds the routes needing the fewest foreign permissions and names
//    exactly which factions each would need, without granting anything;
//  - returns structured blockers instead of a single text message.
// Costs use the engine's own movement rules (terrain/road cost, blocked edges, contested hexes),
// so the best lawful candidate equals strategic_campaign.route().
const S=globalThis.EVSModules["strategic_campaign.cjs"];
const ok=(v,m)=>{if(!v)throw Error(m)},sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),DELTAS=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]];
const edgeKey=(a,b)=>a<b?a+"|"+b:b+"|"+a;

function graph(s){
 const ix=new Map(s.hexes.map(h=>[h.id,h])),blocked=new Set(s.blocked.map(([a,b])=>edgeKey(a,b))),roads=new Set(s.roads.map(([a,b])=>edgeKey(a,b)));
 const nbrs=id=>{const h=ix.get(id);return DELTAS.map(([dq,dr])=>ix.get(S.hexId(h.q+dq,h.r+dr))).filter(Boolean)};
 const cost=(a,b)=>{const k=edgeKey(a.id,b.id);if(blocked.has(k)||s.rules.terrainCost[a.terrain]==null||s.rules.terrainCost[b.terrain]==null)return null;return (roads.has(k)?s.rules.roadCost:s.rules.terrainCost[b.terrain])+S.ferry(s,a.id,b.id)};
 return {ix,nbrs,cost};
}
// Dijkstra with an extra per-edge penalty (for diverse alternatives) and an optional price for
// entering territory the actor may not enter (to find the fewest-permission route). The penalty
// for a denied owner is charged once per owner along a path by tracking owners in the label.
function search(s,g,rules,from,to,{penalty=new Map(),deniedPrice=null,banned=new Set()}={}){
 const dist=new Map([[from,0]]),prev=new Map(),heap=[[0,from]],closed=new Set();
 const push=x=>{heap.push(x);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=x[0])break;heap[i]=heap[p];heap[p]=x;i=p}};
 const pop=()=>{const top=heap[0],x=heap.pop();if(heap.length){heap[0]=x;let i=0;for(;;){let j=2*i+1;if(j>=heap.length)break;if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++;if(heap[j][0]>=heap[i][0])break;[heap[i],heap[j]]=[heap[j],heap[i]];i=j}}return top};
 while(heap.length){
  const [d,id]=pop();if(closed.has(id))continue;closed.add(id);
  if(id===to){const path=[id];while(path[0]!==from)path.unshift(prev.get(path[0]));return path}
  if(id!==from&&rules.contested(id))continue;
  const here=g.ix.get(id);
  for(const n of g.nbrs(id)){
   if(closed.has(n.id))continue;const w=g.cost(here,n);if(w===null)continue;
   let extra=penalty.get(edgeKey(id,n.id))??0;
   if(!rules.enter(n)){if(deniedPrice===null||banned.has(n.owner??"(unassigned)"))continue;if((here.owner??"(unassigned)")!==(n.owner??"(unassigned)")||rules.enter(here))extra+=deniedPrice}
   const nd=d+w+extra;if(nd<(dist.get(n.id)??Infinity)){dist.set(n.id,nd);prev.set(n.id,id);push([nd,n.id])}
  }
 }
 return null;
}
const pathCost=(g,p)=>{let c=0;for(let i=1;i<p.length;i++)c+=g.cost(g.ix.get(p[i-1]),g.ix.get(p[i]));return c};
const edgesOf=p=>new Set(p.slice(1).map((x,i)=>edgeKey(p[i],x)));
function overlap(a,b){const A=edgesOf(a),B=edgesOf(b);let n=0;for(const e of A)if(B.has(e))n++;return n/Math.max(1,Math.min(A.size,B.size))}
// Up to k distinct paths by iterative edge penalties. A candidate is kept when it is not mostly
// the same corridor as one already kept and is not absurdly longer than the best.
function diverse(s,g,rules,from,to,{k=3,maxStretch=1.6,maxOverlap=0.7,deniedPrice=null,banned}={}){
 const first=search(s,g,rules,from,to,{deniedPrice,banned});if(!first)return [];
 const out=[first],best=pathCost(g,first),penalty=new Map();
 for(let round=0;round<k*4&&out.length<k;round++){
  for(const e of edgesOf(out[out.length-1]))penalty.set(e,(penalty.get(e)??0)+Math.max(2,best/Math.max(1,first.length-1)));
  const p=search(s,g,rules,from,to,{penalty,deniedPrice,banned});if(!p)break;
  if(pathCost(g,p)>best*maxStretch)break;
  if(out.every(q=>overlap(p,q)<maxOverlap))out.push(p);
 }
 return out;
}

function supplySites(s,actor){
 const rules=S.routeRules(s,actor,true);
 return new Map(s.sites.filter(d=>{const r=rules.relation(d.owner);return (r==="self"||r==="allied")&&!rules.besieged(d.hex)&&!rules.contested(d.hex)}).map(d=>[d.hex,d]));
}
function formations(s,ids){
 return (ids??[]).map(id=>{const g=s.groups.find(x=>x.id===id);ok(g,"unknown formation "+id);return {id,hex:g.hex,owner:g.owner,demandPerDay:S.demand(s,g),stock:g.stock??0,capacity:g.capacity??g.stock??0}});
}
function describe(s,g,actor,path,forms,sites,rules){
 const cost=pathCost(g,path),move=s.rules.movement,monthDays=s.rules.monthDays;
 const owners=[];for(const id of path.slice(1)){const o=g.ix.get(id).owner??"(unassigned)";if(owners.at(-1)?.owner!==o)owners.push({owner:o,hexes:0});owners.at(-1).hexes++}
 const terrain={};for(const id of path.slice(1)){const t=g.ix.get(id).terrain;terrain[t]=(terrain[t]??0)+1}
 // Supply points: friendly/allied unbesieged sites on the path (origin included).
 let run=0,longest=0,acc=0;const stops=[];
 for(let i=0;i<path.length;i++){if(i)acc+=g.cost(g.ix.get(path[i-1]),g.ix.get(path[i]));const d=sites.get(path[i]);
  if(d){stops.push({site:d.id,hex:d.hex,owner:d.owner,atDay:acc,stock:d.stock,capacity:d.capacity,production:d.production});longest=Math.max(longest,acc-run);run=acc}}
 longest=Math.max(longest,acc-run);
 const demand=sum(forms,f=>f.demandPerDay);
 // Finite transit: each formation must carry the longest unsupported stretch; sites on the way
 // must hold enough to top everyone up. A screen, not a schedule: no freight or construction.
 const transit=forms.map(f=>{const need=f.demandPerDay*longest;return {id:f.id,need,canCarry:f.capacity,carried:f.stock,ok:f.capacity>=need}});
 // Each stop past the origin must replace what was eaten since the previous one (capped by what
 // the formations can hold); the final hex is the destination, not a stop on the way.
 const refill=[];for(let i=0;i<stops.length;i++){const st=stops[i];if(st.atDay===0||st.hex===path.at(-1))continue;const since=st.atDay-(i?stops[i-1].atDay:0);refill.push({site:st.site,stock:st.stock,need:Math.min(demand*since,sum(forms,f=>f.capacity))})}
 // Staging at the destination: sustained monthly need vs local production plus one freight
 // corridor (engine edge cap) from the nearest producing friendly site within freight range.
 const end=path.at(-1),local=sites.get(end)?.production??0,need=demand*monthDays;
 let feed=null;if(need>local){const fr=S.routeRules(s,actor,true),gf=g;let bestF=null;
  for(const d of sites.values()){if(d.hex===end||!(d.production>0))continue;if(S.dist(gf.ix.get(d.hex),gf.ix.get(end))>s.rules.freightRange)continue;
   const p=search(s,gf,fr,d.hex,end);if(p&&p.length-1<=s.rules.freightRange&&(!bestF||p.length<bestF.path.length))bestF={site:d.id,path:p}}
  feed=bestF?{site:bestF.site,edges:bestF.path.length-1,monthlyCap:s.rules.edgeFreight}:null}
 const sustained=local+(feed?Math.min(feed.monthlyCap,Infinity):0);
 const blockers=[];
 for(const t of transit)if(!t.ok)blockers.push({kind:"supply-gap",formation:t.id,days:longest,need:t.need,capacity:t.canCarry,text:t.id+" cannot carry "+longest+" days of rations ("+t.need.toLocaleString("en-US")+" needed, carries at most "+t.canCarry.toLocaleString("en-US")+")"});
 for(const r of refill)if(r.stock<r.need)blockers.push({kind:"thin-stop",site:r.site,stock:r.stock,need:r.need,text:"Supply stop "+r.site+" holds "+r.stock.toLocaleString("en-US")+" of the "+r.need.toLocaleString("en-US")+" needed to refill"});
 const staging={monthlyNeed:need,localProduction:local,freightFeed:feed,sustainedSupply:sustained,shortfall:Math.max(0,need-sustained)};
 return {path,mp:cost,days:cost,months:Math.ceil(cost/move),edges:path.length-1,miles:(path.length-1)*12,territory:owners,terrain,forwardStops:stops,longestUnsupportedDays:longest,demandPerDay:demand,transit:{ok:transit.every(t=>t.ok)&&refill.every(r=>r.stock>=r.need),formations:transit,refills:refill},staging,blockers};
}

const cache=new WeakMap();let hits=0,misses=0;
function options(s,{actor,from,to,groups=[],k=3,permissions=true}={}){
 ok(s&&s.factions.includes(actor),"unknown actor");const g0=graph(s);ok(g0.ix.has(from)&&g0.ix.has(to),"unknown route endpoints");
 const key=JSON.stringify([actor,from,to,groups,k,permissions]);let per=cache.get(s);if(!per){per=new Map();cache.set(s,per)}
 if(per.has(key)){hits++;return per.get(key)}misses++;
 const t0=Date.now(),g=g0,rules=S.routeRules(s,actor,false),forms=formations(s,groups),sites=supplySites(s,actor),dest=g.ix.get(to),blockers=[];
 let result;
 if(from===to)blockers.push({kind:"same-hex",text:"Already at "+to});
 else if(s.rules.terrainCost[dest.terrain]==null)blockers.push({kind:"impassable",hex:to,terrain:dest.terrain,text:"Destination "+to+" is impassable ("+dest.terrain+")"});
 const lawful=blockers.length?[]:diverse(s,g,rules,from,to,{k});
 const candidates=lawful.map((p,i)=>({id:"route-"+(i+1),lawful:true,...describe(s,g,actor,p,forms,sites,rules)}));
 // Fewest-permission alternatives: price entering forbidden territory very high, then ban each
 // required owner in turn to show other ways round. Reported, never granted.
 let permissionRoutes=[];
 if(permissions&&!blockers.length&&candidates.length){
  // A lawful but long way round: show a much shorter route that would need permissions.
  const p=search(s,g,rules,from,to,{deniedPrice:0}),need=p?[...new Set(p.slice(1).filter(id=>!rules.enter(g.ix.get(id))).map(id=>g.ix.get(id).owner??"(unassigned)"))].sort():[];
  if(p&&need.length&&pathCost(g,p)<=0.75*candidates[0].mp)permissionRoutes.push({id:"needs-1",lawful:false,needs:need,shortcut:true,...describe(s,g,actor,p,forms,sites,rules)});
 }
 if(permissions&&!blockers.length&&!candidates.length){
  const price=100000,seen=new Set(),queue=[new Set()];
  while(queue.length&&permissionRoutes.length<k){const banned=queue.shift(),p=search(s,g,rules,from,to,{deniedPrice:price,banned});if(!p)continue;
   const need=[...new Set(p.slice(1).filter(id=>!rules.enter(g.ix.get(id))).map(id=>g.ix.get(id).owner??"(unassigned)"))].sort(),sig=need.join("|");
   if(!seen.has(sig)){seen.add(sig);const d=describe(s,g,actor,p,forms,sites,rules);permissionRoutes.push({id:"needs-"+(permissionRoutes.length+1),lawful:false,needs:need,...d})}
   for(const o of need)queue.push(new Set([...banned,o]))}
  permissionRoutes.sort((a,b)=>a.needs.length-b.needs.length||a.mp-b.mp);
  if(permissionRoutes.length)blockers.push({kind:"passage",options:permissionRoutes.map(r=>r.needs),text:"No lawful route. Passage needed from "+permissionRoutes.map(r=>r.needs.join(" + ")).join(", or ")});
  else blockers.push({kind:"no-connection",text:"No traversable land connection from "+from+" to "+to})
 }
 const contestedEnd=rules.contested(to);
 result={schema:"EVS-route-options-v1",actor,from,to,groups:forms.map(f=>f.id),candidates,permissionRoutes,blockers,destination:{hex:to,owner:dest.owner,terrain:dest.terrain,hostileHeld:contestedEnd},
  best:candidates[0]?.id??null,ms:Date.now()-t0,notes:["Read-only screen: no orders, rights, food or construction are created. Days assume the engine's 1 movement point per march day.","Transit checks carried rations over the longest stretch between friendly supply sites; staging compares monthly need with local production plus one freight corridor at the engine's edge cap. Detailed freight and construction schedules are P05."]};
 per.set(key,result);return result;
}
const stats=()=>({hits,misses});
api={options,search,diverse,graph,stats};

return api;
})();
globalThis.EVSModules["supply_schedule.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Supply line schedule (roadmap P05). A read-only planner that turns a P04 route candidate into a
// concrete supply plan without changing the campaign state:
//  - places the forward depots (relays) a march needs, on lawful buildable hexes, so no stretch is
//    longer than the formations can carry and every relay is within the engine's freight range of
//    the stop that feeds it;
//  - sizes each relay in the engine's 100,000-ration modules and prices it with the campaign's own
//    construction rule (P02E: 15,000 SP per module), checking the actor's military SP over time;
//  - assigns real builder formations (the actor's own groups, not the marching army), with their
//    march time and a configurable construction time;
//  - schedules freight month by month under the engine's shared per-edge cap, including capacity
//    already reserved by other lines (so two lines competing for one corridor are staged);
//  - reports when each stop is commissioned (built and stocked) and the protected departure month
//    (every relay stocked before the army leaves) and the staged departure month (each relay
//    stocked by the month the army reaches it);
//  - tries every lawful P04 candidate and returns the earliest arrival, with structured reasons for
//    each candidate that cannot be supplied.
// It stops before chronological scheduling (P06): no orders are issued and nothing is reserved in
// the state. Construction time follows the owner-approved rule (2026-12-20): 40 builders per
// 100,000-ration module, about 30 days on site, more builders building more modules side by side
// (a gameplay assumption, 1,120 builder-days per Shirley 1996). `buildDays` overrides it with a
// fixed number of days for every relay (0 = the old instant rule).
const S=globalThis.EVSModules["strategic_campaign.cjs"],R=globalThis.EVSModules["route_options.cjs"],M=globalThis.EVSModules["economic_allocation_p02e.cjs"];
const ok=(v,m)=>{if(!v)throw Error(m)},sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const MODULE=100000,edgeKey=(a,b)=>a<b?a+"|"+b:b+"|"+a,fmt=n=>Math.round(n).toLocaleString("en-US");

// Shared ledger between competing lines: month index -> edge -> SP of freight already committed,
// and depot hex -> rations already promised to other lines out of its stock.
function ledger(){return {months:new Map(),sites:new Map(),groups:new Set(),sp:new Map()}}
const promised=(L,h)=>L?.sites.get(h)??0,promise=(L,h,q)=>{if(L&&q)L.sites.set(h,(L.sites.get(h)??0)+q)};
const used=(L,m,e)=>L?.months.get(m)?.get(e)??0;
function commit(L,m,e,q){if(!L||!q)return;let x=L.months.get(m);if(!x)L.months.set(m,x=new Map());x.set(e,(x.get(e)??0)+q)}

function funds(s,actor){
 const a=s.military?.accounts?.filter(x=>x.owner===actor)??[];
 return a.length?{balance:sum(a,x=>x.balanceSP),monthly:sum(a,x=>x.monthlySP??0)}:null;
}
const fundedMonth=(f,cost)=>!f?0:cost<=f.balance?0:f.monthly>0?Math.ceil((cost-f.balance)/f.monthly):Infinity;

// Place relays along the path. Stops are existing friendly sites on the path plus new relays.
function placeRelays(s,g,actor,path,forms,sites,freightRules){
 // Elapsed days, not movement points: a step that does not fit in what is left of the month waits
 // for the next one, and the army eats on those idle days too (as the engine charges them).
 const acc=[0],cap=Math.min(s.rules.monthDays,s.rules.movement);let used=0;
 for(let i=1;i<path.length;i++){const c=g.cost(g.ix.get(path[i-1]),g.ix.get(path[i]));let t=acc[i-1];if(used+c>cap){t+=s.rules.monthDays-used;used=0}acc.push(t+c);used+=c}
 const demand=sum(forms,f=>f.demandPerDay),carryFull=forms.length?Math.min(...forms.map(f=>f.demandPerDay>0?Math.floor(f.capacity/f.demandPerDay):Infinity)):Infinity;
 const carryNow=forms.length?Math.min(...forms.map(f=>f.demandPerDay>0?Math.floor(f.stock/f.demandPerDay):Infinity)):Infinity;
 const range=s.rules.freightRange,rules=S.routeRules(s,actor,false);
 const buildable=i=>{const h=g.ix.get(path[i]);return !sites.has(h.id)&&!s.sites.some(d=>d.hex===h.id)&&S.constructionFriend(s,actor,h.owner)&&!rules.contested(h.id)&&!rules.besieged(h.id)};
 const stops=[],problems=[];
 let i=0;if(sites.has(path[0]))stops.push({index:0,hex:path[0],site:sites.get(path[0]).id,existing:true,atDay:0});
 else{ // The army starts away from a depot: its first stretch runs on what it carries now.
  let j=0;while(j+1<path.length&&acc[j+1]<=carryNow&&!sites.has(path[j+1]))j++;
  const k=path.findIndex((h,x)=>x>0&&x<=j+1&&sites.has(h));
  if(k>0){stops.push({index:k,hex:path[k],site:sites.get(path[k]).id,existing:true,atDay:acc[k]});i=k}
  else if(acc.at(-1)<=carryNow)return {acc,stops,demand,carry:carryFull,problems,noSource:true};
  else{problems.push({kind:"no-source",text:"The army is not at a depot and reaches none on what it carries ("+carryNow+" days)"});return {acc,stops,demand,carry:carryFull,problems}}
 }
 while(acc.at(-1)-acc[i]>carryFull){
  // Prefer an existing friendly site in reach, otherwise the furthest buildable hex in reach.
  let reach=i;while(reach+1<path.length&&acc[reach+1]-acc[i]<=carryFull&&reach+1-i<=range)reach++;
  // An existing depot is used only if it can hold the refill the army will need there.
  const totalCap=sum(forms,f=>f.capacity),fits=j=>sites.get(path[j]).capacity>=Math.min(demand*(acc[j]-acc[i]),totalCap);
  let next=-1;for(let j=reach;j>i;j--)if(sites.has(path[j])&&fits(j)){next=j;break}
  if(next<0)for(let j=reach;j>i;j--)if(buildable(j)){next=j;break}
  if(next<0){problems.push({kind:"no-relay-site",from:path[i],within:path.slice(i+1,reach+1),text:"No lawful buildable hex within "+Math.min(carryFull,acc[reach]-acc[i])+" days of "+path[i]+" (needs own or construction-permitted, uncontested ground)"});break}
  const d=sites.get(path[next]);stops.push(d?{index:next,hex:path[next],site:d.id,existing:true,atDay:acc[next]}:{index:next,hex:path[next],site:null,existing:false,atDay:acc[next],owner:g.ix.get(path[next]).owner});i=next;
 }
 // Freight between consecutive stops must stay within range and on freight-lawful ground.
 for(let k=1;k<stops.length;k++){const a=stops[k-1],b=stops[k],seg=path.slice(a.index,b.index+1);
  if(seg.length-1>range)problems.push({kind:"freight-range",from:a.hex,to:b.hex,text:"Stops "+a.hex+" and "+b.hex+" are "+(seg.length-1)+" hexes apart, beyond freight range "+range});
  const bad=seg.find(h=>!freightRules.enter(g.ix.get(h)));if(bad)problems.push({kind:"freight-corridor",hex:bad,owner:g.ix.get(bad).owner,text:"Freight cannot pass "+bad+" ("+(g.ix.get(bad).owner??"unassigned")+"): needs supply rights or is contested"})}
 return {acc,stops,demand,carry:carryFull,problems};
}

// Builders: the actor's own present formations outside the marching army, each able to reach
// its relays on its own carried food. Greedy assignment by earliest finish.
const PER_MODULE=40,MODULE_DAYS=30;
function people(s,g){return sum(s.roster.lots.filter(l=>l.place==="group:"+g.id&&["ready","regrouping"].includes(l.status)&&s.roster.cohorts.find(c=>c.id===l.cohortId)?.domain==="personnel"),l=>l.quantity)}
function constructionDays(s,g,capacity,buildDays=null){if(buildDays!==null)return buildDays;const crews=Math.floor(people(s,g)/PER_MODULE);return crews?MODULE_DAYS*Math.ceil(Math.ceil(capacity/MODULE)/crews):null}
function assignBuilders(s,actor,relays,exclude,{builders=null,buildDays=null}={}){
 const g=R.graph(s),rules=S.routeRules(s,actor,false),memo=new Map();
 const route=(a,b)=>{const k=a+">"+b;if(!memo.has(k)){const p=R.search(s,g,rules,a,b);let c=0;if(p)for(let i=1;i<p.length;i++)c+=g.cost(g.ix.get(p[i-1]),g.ix.get(p[i]));memo.set(k,p?{cost:c,path:p}:null)}return memo.get(k)};
 const pool=(builders??s.groups.filter(x=>x.owner===actor&&!exclude.has(x.id)).map(x=>x.id)).map(id=>{const x=s.groups.find(g=>g.id===id);ok(x,"unknown builder "+id);return x})
  .filter(x=>x.owner===actor&&!exclude.has(x.id)).map(x=>({id:x.id,g:x,hex:x.hex,day:0,stock:x.stock,demand:S.demand(s,x)}));
 const out=[],problems=[];
 for(const r of relays){let best=null;
  // Only the nearest few formations by map distance are routed, to keep the plan interactive.
  const near=[...pool].sort((a,b)=>S.dist(g.ix.get(a.hex),g.ix.get(r.hex))-S.dist(g.ix.get(b.hex),g.ix.get(r.hex))||a.id.localeCompare(b.id)).slice(0,8);
  for(const b of near){const p=b.hex===r.hex?{cost:0,path:[r.hex]}:route(b.hex,r.hex);if(!p)continue;const work=constructionDays(s,b.g,r.capacity??MODULE,buildDays);if(work===null)continue;const need=b.demand*(p.cost+work);if(need>b.stock)continue;const done=b.day+p.cost+work;if(!best||done<best.done||done===best.done&&b.id<best.b.id)best={b,p,done,need}}
  if(!best){problems.push({kind:"no-builder",hex:r.hex,text:"No "+actor+" formation outside the army can reach "+r.hex+" on its own rations to build"});out.push(null);continue}
  const b=best.b;out.push({builder:b.id,from:b.hex,marchDays:best.p.cost,startDay:b.day,readyDay:best.done});b.hex=r.hex;b.day=best.done;b.stock-=best.need}
 return {assignments:out,problems};
}

// Month-by-month freight from upstream stops with stock to downstream stops with deficits,
// farthest first, sharing each edge's monthly cap with whatever the ledger already holds.
function scheduleFreight(s,path,stops,openMonth,maxMonths,L){
 const cap=s.rules.edgeFreight,segEdges=stops.map((st,k)=>k?path.slice(stops[k-1].index,st.index+1).slice(1).map((h,i)=>edgeKey(path[stops[k-1].index+i],h)):[]);
 const local=ledger(),have=stops.map(st=>st.stock-promised(L,st.hex)),need=stops.map(st=>st.need),done=stops.map((st,k)=>have[k]>=need[k]?(openMonth[k]??0):null),moves=[];let bottleneck=false;
 for(let m=0;m<maxMonths&&done.some(x=>x===null);m++){
  const spare=segEdges.map(es=>es.length?Math.min(...es.map(e=>cap-used(L,m,e)-used(local,m,e))):Infinity);
  if(spare.some((x,k)=>k&&x<cap))bottleneck=true;
  for(let k=stops.length-1;k>0;k--){if(openMonth[k]>m||have[k]>=need[k])continue;
   for(let src=k-1;src>=0&&have[k]<need[k];src--){if(openMonth[src]>m)break;const surplus=have[src]-need[src];if(surplus<=0)continue;
    let q=Math.min(need[k]-have[k],surplus);for(let j=src+1;j<=k;j++){if(openMonth[j]>m){q=0;break}q=Math.min(q,spare[j])}if(q<=0)continue;
    for(let j=src+1;j<=k;j++){spare[j]-=q;for(const e of segEdges[j])commit(local,m,e,q)}have[src]-=q;have[k]+=q;if(stops[src].existing)promise(local,stops[src].hex,q);moves.push({month:m,from:stops[src].hex,to:stops[k].hex,quantity:q})}}
  for(let k=0;k<stops.length;k++)if(done[k]===null&&openMonth[k]<=m&&have[k]>=need[k])done[k]=m;
  // Source stops gain their production at each month's end.
  for(let k=0;k<stops.length;k++)have[k]+=stops[k].production??0;
 }
 // What the army will eat at existing depots is promised to it, so another line cannot count it.
 for(const st of stops)if(st.existing)promise(local,st.hex,st.need);
 return {done,moves,bottleneck,local};
}

function scheduleCandidate(s,actor,cand,forms,{builders,buildDays=null,bufferDays=0,maxMonths=24,ledger:L=null,selfBuild=true}={}){
 const g=R.graph(s),sites=new Map(cand.forwardStops.map(x=>[x.hex,s.sites.find(d=>d.id===x.site)]));
 for(const d of s.sites){const r=S.routeRules(s,actor,true);const rel=r.relation(d.owner);if((rel==="self"||rel==="allied")&&!r.besieged(d.hex)&&!r.contested(d.hex))sites.set(d.hex,d)}
 const freightRules=S.routeRules(s,actor,true),path=cand.path,md=s.rules.monthDays;
 const placed=placeRelays(s,g,actor,path,forms,sites,freightRules),totalCap=sum(forms,f=>f.capacity);
 const base=placed.stops.map((st,k)=>{const d=st.site?s.sites.find(x=>x.id===st.site):null,last=k?placed.stops[k-1].atDay:0;
  return {...st,baseNeed:k===0?0:Math.min(placed.demand*(st.atDay-last),totalCap)+placed.demand*bufferDays,stock:d?d.stock:0,siteCapacity:d?d.capacity:null,production:d?d.production??0:0}});
 const relays0=base.filter(x=>!x.existing),exclude=new Set([...forms.map(f=>f.id),...(L?.groups??[])]);
 const built=relays0.length?assignBuilders(s,actor,relays0,exclude,{builders,buildDays}):{assignments:[],problems:[]};
 // With no formation to spare, the army builds its own relays as it reaches them and waits
 // there, eating, until freight has stocked them (what the engine's own logistics does).
 const assignments=built.assignments.map((a,i)=>a??(selfBuild&&forms.length?{builder:forms[0].id,self:true,from:path[0],marchDays:relays0[i].atDay,startDay:0,readyDay:relays0[i].atDay+(constructionDays(s,s.groups.find(x=>x.id===forms[0].id),relays0[i].capacity??MODULE,buildDays)??Infinity)}:null));
 const builderProblems=built.problems;
 const selfLine=assignments.some(a=>a?.self);
 let extra=new Map(),result=null;
 for(let pass=0;pass<4;pass++){
  const problems=[...placed.problems,...(selfBuild&&forms.length?[]:builderProblems)];
  if(selfLine&&placed.demand*md>=s.rules.edgeFreight){const r=relays0[assignments.findIndex(a=>a?.self)];problems.push({kind:"self-build-starves",hex:r.hex,text:"No spare formation can build the relay at "+r.hex+"; the army would have to build it and wait there, eating "+fmt(placed.demand*md)+" rations a month, more than the "+fmt(s.rules.edgeFreight)+" a month freight can bring"})}
  const stops=base.map(st=>{const need=st.baseNeed+(extra.get(st.hex)??0),capacity=st.existing?st.siteCapacity:Math.max(MODULE,Math.ceil(need/MODULE)*MODULE);return {...st,need,capacity,cost:st.existing?0:M.constructionCost(capacity)}});
  for(const st of stops)if(st.existing&&st.need>st.capacity)problems.push({kind:"stop-capacity",site:st.site,text:"Depot "+st.site+" can store "+fmt(st.capacity)+", short of the "+fmt(st.need)+" refill the army needs there"});
  const relays=stops.filter(x=>!x.existing);
  // Funds: relays are paid in build order; each waits for the SP to be issued if need be.
  const f=funds(s,actor);let spent=L?.sp.get(actor)??0;
  relays.forEach((r,i)=>{const a=assignments[i];spent+=r.cost;const pay=fundedMonth(f,spent),ready=a?Math.ceil(a.readyDay/md):Infinity;r.builder=a;r.fundedMonth=pay;r.openMonth=Math.max(ready,pay);
   if(pay===Infinity)problems.push({kind:"insufficient-sp",hex:r.hex,cost:r.cost,text:actor+" has no military SP income to pay "+fmt(r.cost)+" SP for the relay at "+r.hex})});
  const openMonth=stops.map(x=>x.existing?0:x.openMonth);
  // The whole line must be fed from somewhere: source stock and production over the horizon.
  const supply=sum(stops,x=>x.stock+x.production*maxMonths),demandAll=sum(stops,x=>x.need);
  if(supply<demandAll)problems.push({kind:"source-stock",need:demandAll,available:supply,text:"Stops on the line hold and produce "+fmt(supply)+" over "+maxMonths+" months, short of the "+fmt(demandAll)+" the relays need"});
  let fr={done:stops.map(()=>0),moves:[],bottleneck:false,local:null};
  if(!problems.length){fr=scheduleFreight(s,path,stops,openMonth,maxMonths,L);
   const late=stops.filter((x,k)=>fr.done[k]===null);if(late.length)problems.push({kind:"horizon",stops:late.map(x=>x.hex),text:"Freight cannot stock "+late.map(x=>x.hex).join(", ")+" within "+maxMonths+" months under the shared edge cap"})}
  stops.forEach((x,k)=>{x.openMonth=openMonth[k];x.commissionedMonth=fr.done[k]});
  const feasible=!problems.length,elapsed=placed.acc.at(-1),months=Math.ceil(elapsed/md);let departure=null,arrival=null,waits=new Map();
  if(feasible&&!selfLine){const p=Math.max(0,...fr.done),st=Math.max(0,...stops.map((x,k)=>fr.done[k]-Math.floor(x.atDay/md)));departure={protected:p,staged:st};arrival={protected:p+months,staged:st+months}}
  else if(feasible){ // The army leaves now and waits at each self-built relay until it is stocked.
   let day=0,prev=0;for(const x of stops){day+=x.atDay-prev;prev=x.atDay;if(x.builder?.self&&x.commissionedMonth*md>day){waits.set(x.hex,x.commissionedMonth*md-day);day=x.commissionedMonth*md}}
   day+=elapsed-prev;departure={protected:0,staged:0};arrival={protected:Math.ceil(day/md),staged:Math.ceil(day/md)}}
  result={route:cand.id,path,days:cand.mp,elapsedDays:elapsed,edges:path.length-1,carryDays:placed.carry,demandPerDay:placed.demand,feasible,problems,selfBuilt:selfLine,
   stops:stops.map(x=>({hex:x.hex,site:x.site,existing:x.existing,atDay:x.atDay,need:x.need,stock:x.stock,capacity:x.capacity,modules:x.existing?0:x.capacity/MODULE,costSP:x.cost,builder:x.builder??null,fundedMonth:x.fundedMonth??0,openMonth:x.openMonth,commissionedMonth:x.commissionedMonth,waitDays:waits.get(x.hex)??0})),
   relaysToBuild:relays.length,constructionSP:sum(relays,x=>x.cost),freight:fr.moves,sharedBottleneck:fr.bottleneck,departure,arrival,_local:fr.local};
  // Waiting at a relay eats rations there too: add them to the relay's stock and replan.
  const next=new Map([...waits].map(([h,d])=>[h,placed.demand*d]));
  if(!feasible||[...next].every(([h,q])=>(extra.get(h)??0)>=q))break;
  for(const [h,q] of next)extra.set(h,Math.max(extra.get(h)??0,q));
 }
 return result;
}

// Plan one army's move: every lawful P04 candidate is scheduled and the earliest protected
// arrival wins. A shared ledger, when given, is updated with the winning line's freight.
function plan(s,{actor,from,to,groups=[],builders=null,buildDays=null,bufferDays=0,maxMonths=24,ledger:L=null,k=3,selfBuild=true}={}){
 ok(buildDays===null||Number.isInteger(buildDays)&&buildDays>=0,"buildDays must be whole days");ok(Number.isInteger(bufferDays)&&bufferDays>=0,"buildDays and bufferDays must be whole days");
 ok(!groups.some(id=>L?.groups.has(id)),"a formation is already committed to another line in this plan");
 const o=R.options(s,{actor,from,to,groups,k,permissions:true}),forms=groups.map(id=>{const x=s.groups.find(g=>g.id===id);return {id,demandPerDay:S.demand(s,x),stock:x.stock??0,capacity:x.capacity??0}});
 const lines=o.candidates.map(c=>scheduleCandidate(s,actor,c,forms,{builders,buildDays,bufferDays,maxMonths,ledger:L,selfBuild}));
 const feasible=lines.filter(l=>l.feasible).sort((a,b)=>a.arrival.protected-b.arrival.protected||a.constructionSP-b.constructionSP||a.days-b.days);
 const best=feasible[0]??null;
 if(best&&L&&best._local){for(const [m,es] of best._local.months)for(const [e,q] of es)commit(L,m,e,q);for(const [h,q] of best._local.sites)promise(L,h,q);for(const id of groups)L.groups.add(id);L.sp.set(actor,(L.sp.get(actor)??0)+best.constructionSP);for(const x of best.stops)if(x.builder)L.groups.add(x.builder.builder)}
 for(const l of lines)delete l._local;
 const blockers=o.blockers.length?o.blockers:best?[]:[{kind:"unsupplied",text:"No lawful candidate can be supplied: "+[...new Set(lines.flatMap(l=>l.problems.map(p=>p.kind)))].join(", ")}];
 return {schema:"EVS-supply-schedule-v1",actor,from,to,groups,assumptions:{buildDays,bufferDays,maxMonths,selfBuild,edgeFreight:s.rules.edgeFreight,freightRange:s.rules.freightRange,module:MODULE,modulePriceSP:M.constructionCost(MODULE)},
  best:best?best.route:null,lines,permissionRoutes:o.permissionRoutes.map(r=>({id:r.id,needs:r.needs,days:r.mp})),blockers,
  notes:["Read-only plan: no depots, freight or orders are created and nothing is reserved in the campaign.","Construction takes 30 days per round of modules, with 40 builders per module working at once (owner-approved gameplay assumption, 2026-12-20)"+(buildDays!==null?"; overridden here by a fixed "+buildDays+" days":"")+". Relays are fed from the stop before them; freight through an unbuilt relay is not assumed.","Builders are existing formations outside the marching army; with none to spare, the army builds its own relays and waits at each until it is stocked (selfBuild). Mobilising new builders is not modelled."]};
}
// Several moves competing for the same corridors, planned in the order given.
function planMany(s,requests,opts={}){const L=ledger();return requests.map(r=>plan(s,{...opts,...r,ledger:L}))}
api={plan,planMany,ledger,placeRelays,scheduleCandidate,MODULE};

return api;
})();
globalThis.EVSModules["tactical_ai.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Native LB opponent. Heuristic choices only: the native engine remains the sole rules authority.
// No future dice, scripted historical winner, hidden bonuses or campaign casualty inference.
function build(C,B,G,O){
 const clone=x=>JSON.parse(JSON.stringify(x)),alive=u=>u&&["fresh","spent"].includes(u.status),fresh=u=>u.status==="fresh",valid=z=>Number.isInteger(z)&&z>=0&&z<20,sub=u=>u.code.slice(1),type=u=>C.type(u),vet=u=>u.code[0]==="V",levy=u=>u.code[0]==="L",wt=u=>levy(u)?2:1;
 const at=(s,z,i)=>valid(z)?s.units.filter(u=>alive(u)&&u.zone===z&&(i===undefined||u.side===i)):[],by=(s,id)=>s.units.find(u=>u.id===id),gz=(s,g)=>g.code[1]==="L"?by(s,g.guardId)?.zone:g.zone,active=g=>g.status==="active",gs=(s,i)=>s.generals.filter(g=>g.side===i&&active(g)),tags=(s,z,...t)=>t.some(k=>(s.terrain[z]??[]).includes(k)),dist=(a,b)=>Math.abs(a%5-b%5)+Math.abs((a/5|0)-(b/5|0)),edge=z=>z%5===0||z%5===4||z<5||z>=15;
 const value=u=>C.value(u),sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0),forward=i=>i?0:2,back=i=>i?2:0,home=i=>i?3:0,front=(s,u)=>B.step(u.zone,u.facing),facing=(z,t)=>[0,1,2,3].find(f=>B.step(z,f)===t);
 // How a side spreads out, found by playing the settings against each other: it forms up in three bodies, a centre and
 // two wings, whatever its size. In one zone each counter more than such a body is worth `crowd`, and a single counter
 // that goes up to the enemy alone costs `lone`. "massed" is the earlier player, which put everybody in the centre.
 const spread={crowd:-.2,lone:3},massed={wing:Infinity,crowd:.9,lone:0};
 const profiles={balanced:{allOut:.75,bonus:.38,attack:1,retreat:false},aggressive:{allOut:.4,bonus:.22,attack:1.18,retreat:false},cautious:{allOut:1.25,bonus:.53,attack:.88,retreat:false},withdraw:{allOut:2,bonus:1,attack:0,retreat:true}};
 function options(opt={}){let style=opt.style??"balanced";if(!profiles[style])throw Error("unknown AI style");return {...spread,...profiles[style],...(opt.massed?massed:{}),...opt,style}}
 function dice(seed){if(!Number.isInteger(seed))throw Error("integer seed required");let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return 1+Math.floor(x/4294967296*6)}}
 const opposing=(s,z,i)=>[0,1,2,3].map(f=>at(s,B.step(z,f),1-i).length>0);
 function ctx(s,a,d,p,lead,half,bon,helper){
  let {from,to}=p,def=at(s,to,d.side),e=opposing(s,from,a.side),af=p.facing??a.facing;
  return {lead,halfWeight:half,bonus:bon>=1,guardSecondBonus:bon>=2,pairedFreshAverage:helper,surrounded:e[0]&&e[2]||e[1]&&e[3],defenderNotFacing:B.step(to,d.facing)!==from,defenderFacingAway:af===d.facing,defenderHasFreshMobile:def.some(u=>fresh(u)&&["LI","HC","LC","CH"].includes(type(u))),enemyHopliteStayed:def.some(u=>sub(u)==="HO"&&u.entered!==s.serial-1),phalanxFlankedOrTerrain:B.near(from).some(w=>w!==to&&at(s,w,d.side).length)||tags(s,from,"camp","fortifiedCamp","woods","marsh","hill","stream","river","shoreline")||tags(s,to,"camp","fortifiedCamp","woods","marsh","hill","stream","river","shoreline"),edgeBoth:edge(from)&&edge(to),downhill:tags(s,from,"hill")&&!tags(s,to,"hill"),intoRiver:!tags(s,from,"river")&&tags(s,to,"river"),movedOrTurned:p.movedOrTurned,roughTerrain:tags(s,p.start,"woods","marsh","hill","fortifiedCamp")||tags(s,to,"woods","marsh","hill","fortifiedCamp"),ownFortifiedCamp:from===s.campZones[a.side]&&tags(s,from,"fortifiedCamp"),enemyIndianElephant:def.some(u=>u.code==="IEL"),fatigued:s.fatigued[a.side],wet:s.wet,streamOrRiver:tags(s,from,"stream","river"),screen:type(d)==="LI"&&def.every(fresh)&&def.some(u=>type(u)==="HI")};
 }
 function allOut(a,d,r,opt,s){
  if(!fresh(a)||sub(a)==="SCH"||type(d)==="LC"&&!["LI","LC"].includes(type(a)))return false;
  let kill=!fresh(d)||levy(d)&&r.delta===3,guard=gs(s,a.side).some(g=>g.guardId===a.id);
  return (kill?1.85:1)*(value(d)/value(a))*(guard?.65:1)>opt.allOut;
 }
 function expect(s,a,d,c,opt){
  if(sub(d)==="SCH")return .8;
  let total=0;
  for(let roll=2;roll<=12;roll++){let n=6-Math.abs(7-roll),r=C.attackResult(a,d,roll,c);if(allOut(a,d,r,opt,s))r=C.attackResult(a,d,roll,{...c,allOut:true});total+=n*(r.hits*(fresh(d)?1:1.35)*(value(d)/3)-(r.allOut?.28*value(a)/3:0))}
  return total/36;
 }
 function forecast(s,a,d,c,opt,p,reserved=0){
  let plain=expect(s,a,d,c,opt);if(!s.evsTactical)return plain;
  const R=globalThis.EVSModules["evs_tactical_rules.cjs"],attacker={...a,zone:p.from},defender={...d,zone:p.to};
  // Local pre-roll forecast. For future movement this is conservative:
  // attachment hosts are evaluated at their currently known position.
  let eligible=R.candidates(s,attacker,defender,c,reserved,a.side),off=eligible.length?answer(s,{kind:"support",context:{side:a.side,offensive:true,attacker,defender,context:c,eligible,net:0}},opt):null;
  eligible=R.candidates(s,attacker,defender,c,reserved,d.side);
  let def=eligible.length?answer(s,{kind:"support",context:{side:d.side,offensive:false,attacker,defender,context:c,eligible,net:off?1:0}},{}):null;
  let net=+!!off-+!!def;if(!net)return plain;
  let total=0;for(let roll=2;roll<=12;roll++){let n=6-Math.abs(7-roll),r=C.attackResult(a,d,roll+net,c);if(allOut(a,d,r,opt,s))r=C.attackResult(a,d,roll+net,{...c,allOut:true});total+=n*(r.hits*(fresh(d)?1:1.35)*value(d)/3-(r.allOut?.28*value(a)/3:0))}
  return total/36-(off?.10:0);
 }
 function leadChoice(s,us,z){
  // Retain resilient fresh screens; preserve guards when alternatives can absorb damage.
  const rank=u=>(fresh(u)?5:0)+(type(u)==="LI"&&fresh(u)&&us.some(v=>type(v)==="HI")?1.7:0)+(sub(u)==="CA"?1:0)+(u.code==="ALE"&&fresh(u)?1:0)-(levy(u)?1.5:0)-(gs(s,u.side).some(g=>g.guardId===u.id)?2:0)+.12*value(u);
  return [...us].sort((a,b)=>rank(b)-rank(a))[0].id;
 }
 function attackChoice(s,x,opt){
  let lead=x.performed.length===0,p=s.pending,d=x.defender;let best;
  for(let v of x.choices){let a=by(s,v.id)??v;for(let bonus of v.optionalBonusAffordable&&v.mandatoryBonus===0?[false,true]:[false]){
   let helper=v.helperIds.find(id=>{let u=by(s,id);return u&&x.used+v.weight+C.weight(u)/2>x.limit});
   let c=ctx(s,a,d,p,lead,v.halfWeight,v.mandatoryBonus||+bonus,!!helper);
   let utility=forecast(s,a,d,c,opt,p,bonus?(v.bonusCommands??2):0)/(lead?Math.max(.75,v.weight):v.weight);
   let pay=bonus?(v.bonusCommands??2):0;
   // Prefer preserving commands while other zones have not activated.
   let reserve=s.units.some(u=>alive(u)&&u.side===a.side&&!u.activated&&u.zone!==p.from);
   utility-=pay*opt.bonus*(reserve?1:.4);if(lead&&a.id===p.initialLead)utility+=.025;
   if(!best||utility>best.utility)best={id:a.id,bonus,...(helper?{helperId:helper}:{}),utility};
  }}let {utility,...answer}=best;return answer;
 }
 function rallyChoice(s,g,u){
  let rv=B.rally(g,u,12,{ownGuard:g.guardId===u.id,leaderHasHopliteGuard:sub(by(s,g.guardId)??{code:"AHI"})==="HO"});if(!rv.allowed)return false;if(rv.mandatory)return true;
  let save=0,risk=0;for(let i=2;i<=12;i++){let n=6-Math.abs(7-i),r=B.rally(g,u,i);save+=n*+r.success;risk+=n*(+r.killed+.3*+r.closeShave)}
  let local=at(s,u.zone,u.side),gain=value(u)*(fresh(u)?.65:1.6)+(local.length===1?4:0);
  return save*gain>risk*C.generalValue(g)*1.5;
 }
 function advanceChoice(s,x,opt){
  if(opt.retreat)return {ids:[],commander:false};
  let side=s.side,enemy=1-side,hopBlocked=B.near(x.from).some(w=>at(s,w,enemy).some(u=>type(u)==="HI")),cap=B.cap(s,x.to),ids=[],leader=null;
  let generalAt=gs(s,side).find(g=>gz(s,g)===x.to),candidates=x.units.filter(u=>(!x.discount||u.id===x.lead)&&!(sub(u)==="HO"&&hopBlocked));
  let targetThreat=sum(B.near(x.to),z=>at(s,z,enemy).filter(u=>front(s,u)===x.to).length);
  let fromThreat=sum(B.near(x.from),z=>at(s,z,enemy).length);
  candidates.sort((a,b)=>Number(fresh(b))-Number(fresh(a))||value(b)-value(a));
  for(let u of candidates){let g=gs(s,side).find(g=>g.guardId===u.id);
   if(wt(u)>cap||g&&(generalAt||leader))continue;
   // Maintain a threatened origin and do not send an isolated spent unit into a strong counterattack.
   if(x.units.length>1&&ids.length>=x.units.length-1&&fromThreat&&x.from===s.keyZones[side])continue;
   if(!fresh(u)&&targetThreat>2&&ids.length===0&&x.to!==s.keyZones[enemy])continue;
   ids.push(u.id);cap-=wt(u);if(g)leader=g;
  }
  let commander=!!x.commander&&!leader&&!generalAt&&ids.length>0&&(ids.length===x.units.length||ids.length>=2&&fromThreat===0);
  // A commander who stays must retain friendly company if possible.
  if(x.commander&&!commander&&ids.length===x.units.length)ids.pop();
  return {ids,commander};
 }
 function answer(s,p,opt={}){
  opt=options(opt);let x=p.context;
  switch(p.kind){
   case "attacker":return attackChoice(s,x,opt);
   case "defender":case "lead":return leadChoice(s,x.eligible,x.zone);
   case "allOut":return allOut(x.attacker,x.defender,x.result,opt,s);
   case "rally":return rallyChoice(s,x.general,x.unit);
   case "advance":return advanceChoice(s,x,opt);
   case "support":{let best=null,bestScore=0;for(let e of x.eligible){let gain=0;for(let roll=2;roll<=12;roll++){let n=6-Math.abs(7-roll),base=C.attackResult(x.attacker,x.defender,roll+x.net,x.context).hits,next=C.attackResult(x.attacker,x.defender,roll+x.net+(x.offensive?1:-1),x.context).hits;gain+=n*(x.offensive?next-base:base-next)/36}let utility=gain*(fresh(x.defender)?1:1.7)*value(x.defender)/3-e.cost*opt.bonus*.30-(e.remaining===1?.035:0);if(utility>bestScore){bestScore=utility;best=e.id}}return best;}
   default:throw Error("AI cannot answer "+p.kind);
  }
 }
 function reversalSide(s){if(s.phase==="ready"&&s.orderIndex===0&&s.turn>1&&!s.reversed&&!s.dust&&!s.initialBrilliant.every(Boolean)&&gs(s,s.order[1]).some(g=>g.code[0]==="B"))return s.order[1];return null}
 function wantsReverse(s,i){if(reversalSide(s)!==i)return false;
  let enemy=1-i,opportunities=s.units.filter(u=>alive(u)&&u.side===i&&valid(u.zone)&&!s.previousAttacks.includes(u.zone)&&at(s,front(s,u),enemy).length).length;
  return s.turn>=3&&(opportunities>=2||s.turn>=5);
 }
 function beginOptions(s,side,weatherRoll){if(s.dust&&s.orderIndex===0&&s.turn>1&&Number.isInteger(weatherRoll))side=(weatherRoll>=4?[...s.scenarioOrder].reverse():s.scenarioOrder)[0];let g=gs(s,side).filter(g=>!g.shavePending).sort((a,b)=>B.generalExemption(b)-B.generalExemption(a))[0];return {...(wantsReverse(s,side)?{reverse:true}:{}),...(g?{exemptionGeneral:g.id}:{})}}
 function groupCandidates(s,us,wing=Infinity){
  let out=[],seen=new Set(),add=a=>{if(!a.length)return;let k=a.map(u=>u.id).sort().join("|");if(!seen.has(k)){seen.add(k);out.push(a)}};
  let guard=u=>gs(s,u.side).some(g=>g.guardId===u.id),key=u=>u.code+":"+u.status+":"+guard(u)+":"+(s.startLeads[u.zone]===u.id);
  add(us);let map=new Map();
  for(let u of us){let k=key(u);if(!map.has(k))map.set(k,[]);map.get(k).push(u)}
  for(let a of map.values()){add(a.slice(0,1));add(a.slice(0,2));add(a.slice(0,4));add(a)}
  let fast=us.filter(u=>C.moveAllowance(u)===2);add(fast);add(us.filter(u=>!fast.includes(u)));
  if(us.length>2){add(us.filter(fresh));add(us.filter(u=>!fresh(u)));add(us.filter(u=>!guard(u)))}
  // Before they deploy: also a mixed body no larger than one zone can use, with every kind in proportion.
  if(us.length>wing){const kinds=[...map.values()].sort((a,b)=>b.length-a.length);
   for(const size of new Set([wing,wing-1,Math.ceil(us.length/2),Math.ceil(us.length/3)])){if(size<2||size>=us.length)continue;const got=[],taken=kinds.map(()=>0);
    while(got.length<size){let k=-1,most=-Infinity;kinds.forEach((a,i)=>{const lack=size*a.length/us.length-taken[i];if(taken[i]<a.length&&lack>most){most=lack;k=i}});got.push(kinds[k][taken[k]++])}add(got)}}
  return out;
 }
 function estimateAttack(s,p,us,ex,opt){
  let {from,to,discount}=p.attack,enemy=1-us[0].side,ds=at(s,to,enemy),d=ds.find(u=>u.id===s.leads[to])??ds[0];if(!d)return 0;
  let e=opposing(s,from,us[0].side),limit=s.AL+(B.near(from).some(z=>z!==to&&at(s,z,enemy).length)&&!(e[0]&&e[2]||e[1]&&e[3])?1:0);
  if(tags(s,from,"stream","river","shoreline")&&tags(s,to,"stream","river","shoreline"))limit=Math.ceil(limit/2);
  let used=0,score=0,remaining=us.filter(u=>p.ids.includes(u.id)),geom={...p.attack,start:us[0].zone,facing:p.facing};
  for(let k=0;k<remaining.length+8&&remaining.length;k++){
   let lead=k===0,choices=remaining.filter(u=>!lead||!remaining.some(v=>sub(v)==="SCH")||sub(u)==="SCH");
   if(lead&&choices.some(u=>type(u)!=="LI"||fresh(u)))choices=choices.filter(u=>type(u)!=="LI"||fresh(u));
   let best;for(let u of choices){let w=C.weight(u,lead&&u.id===s.startLeads[from]),half=used+w>limit;if(half&&used+w/2!==limit)continue;if(half)w/=2;
    let cost=C.bonusCost(u,lead),bon=ex>=cost?1:0;
    let v=forecast(s,u,d,ctx(s,u,d,geom,lead,half,bon,false),opt,geom);
    if(!best||v/w>best.v/best.w)best={u,w,v,cost:bon*cost};
   }
   if(!best)break;score+=best.v;used+=best.w;ex-=best.cost;remaining=remaining.filter(u=>u!==best.u);if(discount)break;
  }
  return score;
 }
 function select(s,opt={}){
  opt=options(opt);if(s.phase!=="acting"||s.ended||s.pending)throw Error("AI select requires active, uncommitted turn");
  let side=s.side,enemy=1-side,own=s.units.filter(u=>alive(u)&&u.side===side),foes=s.units.filter(u=>alive(u)&&u.side===enemy&&valid(u.zone)),ready=own.filter(u=>!u.activated),generals=gs(s,side);
  const wing=opt.wing??Math.max(2,Math.ceil(s.units.filter(u=>u.side===side).length/3));
  let retreat=opt.retreat||opt.allowRetreat&&C.breakWeight(own)<Math.max(3,C.breakWeight(s.units.filter(u=>u.side===enemy))*.35)&&s.turn>=4;
  let index=Array.from({length:20},(_,z)=>at(s,z)),targets=[...new Set(foes.map(u=>u.zone))],goal=s.keyZones[enemy],nearGoal=z=>targets.length?Math.min(...targets.map(t=>dist(z,t))):dist(z,goal),frontThreat=z=>sum(B.near(z),w=>index[w].filter(u=>u.side===enemy&&front(s,u)===z).length);
  let ranked=[],seen=new Set(),considered=0;
  function consider(us,actions,mode){
   let start=us[0].zone,ids=us.map(u=>u.id),attached=generals.find(g=>g.guardId&&ids.includes(g.guardId)),comm=generals.find(g=>g.code[1]==="C"&&!g.activated&&g.zone===start);
   if(attached?.activated)return;
   let p;try{p=B.activationPlan(s,ids,actions,{mode})}catch{return}
   considered++;if(p.attack&&(s.attackedZones.includes(p.attack.from)||s.blockedAttacks.includes(p.attack.from)||retreat))return;
   let available=s.commands+sum(generals.filter(g=>!g.activated&&!g.shavePending&&g.startZone===start),g=>g.activationLeft??0);if(p.cost>available)return;
   for(let g of comm&&!attached?[comm,null]:[attached??null]){
    let opts={mode,...(g&&g.code[1]==="C"?{commander:g.id}:{})};
    if(g&&[...p.visits,p.zone].some(z=>valid(z)&&generals.some(h=>h!==g&&gz(s,h)===z)))continue;
    let sig=ids.join("|")+":"+mode+":"+p.zone+":"+p.facing+":"+p.attack?.to+":"+p.exit+":"+g?.id+":"+p.removals.map(v=>v.id).join()+":"+p.moved+":"+p.turned;
    if(seen.has(sig))continue;seen.add(sig);
    let n=p.ids.length,z=p.zone,f=p.facing,paid=Math.max(0,p.cost-(available-s.commands)),score=-.65*paid-.12*p.cost-4*p.removals.length;
    if(p.exit){if(!retreat)continue;score+=10+n*3-(g?1:0)}
    else if(retreat){if(!valid(start))continue;score+=4*n*(Math.abs((start/5|0)-home(side))-Math.abs((z/5|0)-home(side)))+(f===back(side)?1.1:0)-(start===z?.25:0)-.5*frontThreat(z);}
    else if(p.attack){
     let gain=estimateAttack(s,p,us,g?.attackLeft??0,opt);score+=opt.attack*(2.5+4.5*gain)+.12*n;
     if(p.attack.to===goal)score+=1.5;if(p.attack.to===s.campZones[enemy])score+=1;
     if(p.attack.to===s.keyZones[side])score+=1.4;
     if(g&&g.code[1]==="C")score+=.25;
     if(start!==z)score+=.3;
    }else{
     let enemyAhead=index[B.step(z,f)]?.some(u=>u.side===enemy),adj= B.near(z).filter(w=>index[w].some(u=>u.side===enemy)),oldAdj=valid(start)?B.near(start).filter(w=>index[w].some(u=>u.side===enemy)):[];
     let friendly=index[z].filter(u=>u.side===side&&!ids.includes(u.id));
     const room=Math.max(0,Math.min(n,wing-friendly.length));
     if(start===null)score+=3.3+room*.9+(n-room)*opt.crowd+(side===0?z/5|0:3-(z/5|0))*.5;
     else {if(n+friendly.length<2&&own.length>=4&&nearGoal(z)<=1)score-=opt.lone;score+=Math.min(n,5)*.65*(nearGoal(start)-nearGoal(z))+.45*(dist(start,goal)-dist(z,goal));if(z===start&&f===us[0].facing)continue;}
     if(enemyAhead)score+=1.7+Math.min(3,n)*.35;if(valid(start)&&front(s,us[0])!==null&&index[front(s,us[0])].some(u=>u.side===enemy))score-=2.1;
     // Avoid needlessly leaving own key open; seek enemy rear/flank pressure and guard friendly rear.
     if(z===goal&&start!==z)score+=3;if(z===s.campZones[enemy]&&start!==z)score+=4;
     if(z===s.keyZones[side]&&start!==z&&!friendly.length)score+=1.1;
     if(start===s.keyZones[side]&&z!==start&&index[start].every(u=>ids.includes(u.id)))score-=1.6;
     if(enemyAhead&&adj.some(w=>index[w].some(u=>u.side===enemy&&B.step(w,u.facing)!==z)))score+=1.2;
     score+=.45*(adj.length-oldAdj.length)-.42*Math.max(0,frontThreat(z)-Math.max(1,n))-.32*friendly.length;
     if(g&&g.code[1]==="C")score+=.25;
    }
    // Don't abandon a commander who has already acted.
    if(valid(start)&&start!==z&&index[start].filter(u=>u.side===side).every(u=>ids.includes(u.id))&&generals.some(h=>h.code[1]==="C"&&h!==g&&h.zone===start&&h.activated))score-=12;
    if(score>.05)ranked.push({score,command:{kind:"activate",ids,actions,options:opts}});
   }
  }
  const T=f=>({kind:"turn",facing:f}),M={kind:"move"},A={kind:"attack"},X={kind:"exit"};
  function paths(us,mode,start,f,prefix=[],moves=0,visited=new Set([start])){
   let max=Math.min(...us.map(u=>C.moveAllowance(u)))*(mode==="double"||mode==="fastDeployment"?2:mode==="triple"?3:1),canAttack=mode==="normal"||mode==="discount";
   for(let d of [f,(f+1)%4,(f+3)%4,(f+2)%4]){
    let a=d===f?prefix:[...prefix,T(d)],z=B.step(start,d);
    if(d!==f&&a.length)consider(us,a,mode);
    if(!valid(z)){if(retreat)consider(us,[...a,X],mode);continue}
    if(index[z].some(u=>u.side===enemy)){if(canAttack)consider(us,[...a,A],mode);continue}
    if(mode==="discount"||moves>=max||visited.has(z))continue;
    let next=[...a,M];consider(us,next,mode);
    // Occupied destinations may require a final alignment, but may not be passed through.
    if(index[z].length){let align=index[z][0].facing;if(align!==d)consider(us,[...next,T(align)],mode);continue}
    if(tags(s,z,"camp","fortifiedCamp","impassable"))continue;
    // Only extend a legal prefix; final turn/attack can still be tested at its destination.
    let ok=false;try{B.activationPlan(s,us.map(u=>u.id),next,{mode});ok=true}catch{}
    if(ok&&moves+1<max+1)paths(us,mode,z,d,next,moves+1,new Set([...visited,z]));
   }
  }
  for(let z=0;z<20;z++){let us=ready.filter(u=>u.zone===z);if(!us.length)continue;
   for(let group of groupCandidates(s,us)){
    let modes=["normal"];if(group.length>1)modes.push("discount");if(group.length===1){modes.push("double");if(group[0].code==="VLE")modes.push("triple")}
    for(let mode of modes)paths(group,mode,z,group[0].facing);
   }
  }
  if(!retreat){let off=ready.filter(u=>u.zone===null);for(let group of groupCandidates(s,off,wing)){
   let modes=group.length===1?["normal","double",...(group[0].code==="VLE"?["triple"]:[]),...(type(group[0])==="LI"||type(group[0])==="EL"?["fastDeployment"]:[])]:["normal"];
   for(let mode of modes)for(let col of [2,1,3]){let z=home(side)*5+col;for(let f of [forward(side),...(col===1?[3]:col===3?[1]:[])]){
    let a=[{kind:"deploy",zone:z,facing:f}];consider(group,a,mode);try{B.activationPlan(s,group.map(u=>u.id),a,{mode});paths(group,mode,z,f,a,0,new Set([z]))}catch{}
   }}
  }}
  for(let g of generals.filter(g=>g.code[1]==="C"&&!g.activated)){
   let current=valid(g.zone)?index[g.zone].filter(u=>u.side===side):own.filter(u=>u.zone===null);
   let rank=z=>{let us=index[z].filter(u=>u.side===side);return us.length*.65+Math.min(3,B.near(z).filter(w=>index[w].some(u=>u.side===enemy)).length)*1.2+ (z===s.keyZones[side]?.5:0)-Math.max(0,frontThreat(z)-us.length)*1.2};
   for(let z=0;z<20;z++)if(z!==g.zone&&index[z].some(u=>u.side===side)&&!generals.some(h=>h!==g&&gz(s,h)===z)){
    let score=!current.length?30+rank(z):rank(z)-(valid(g.zone)?rank(g.zone):1)-1.8;if(score>.05)ranked.push({score,command:{kind:"commander",id:g.id,zone:z}});
   }
   if(retreat&&!current.length&&!index.some(us=>us.some(u=>u.side===side)))ranked.push({score:1,command:{kind:"commander",id:g.id,zone:null}});
  }
  ranked.sort((a,b)=>b.score-a.score);
  // Verify against authoritative engine, not just board planner. No actual dice are consumed.
  for(let x of ranked){let t=clone(s);try{let c=x.command;if(c.kind==="activate")G.activate(t,c.ids,c.actions,c.options);else G.moveCommander(t,c.id,c.zone);return {...x,considered,legalCandidates:ranked.length}}catch{}}
  return {command:{kind:"finish"},score:0,considered,legalCandidates:ranked.length};
 }
 function takeTurn(s,die,opt={},defense={}){
  opt=options(opt);let actions=0,attacks=0,hits=0,trace=[];
  while(!s.ended&&s.phase==="acting"){
   if(actions>100)throw Error("AI turn action bound exceeded");
   if(s.pending){let p=s.pending,result=G.attack(s,x=>answer(s,{kind:"attacker",context:x},opt),{die,chooseDefender:defense.nativeDefault?undefined:(eligible,zone)=>answer(s,{kind:"defender",context:{eligible,zone}},defense),chooseAllOut:x=>answer(s,{kind:"allOut",context:x},opt),chooseRally:defense.nativeDefault?()=>!!defense.rally:x=>answer(s,{kind:"rally",context:x},defense),chooseSupport:x=>answer(s,{kind:"support",context:x},x.side===s.side?opt:defense),advance:x=>answer(s,{kind:"advance",context:x},opt)});attacks+=result.length;hits+=sum(result,x=>x.hits);trace.push({turn:s.turn,side:s.side,from:p.from,to:p.to,attacks:result.length,hits:sum(result,x=>x.hits)});continue}
   let {command:c}=select(s,opt);if(c.kind==="finish"){G.finish(s,{chooseLead:(eligible,zone)=>leadChoice(s,eligible,zone)});break}
   if(c.kind==="activate")G.activate(s,c.ids,c.actions,c.options);else G.moveCommander(s,c.id,c.zone);actions++;
  }return {actions,attacks,hits,trace};
 }
 function play(fixture,seed,opt={}){
  let s=G.create(fixture.config??fixture),die=dice(seed),actions=0,attacks=0,trace=[],turns=0;
  while(!s.ended){let side=s.order[s.orderIndex],rev=reversalSide(s);if(rev!==null&&wantsReverse(s,rev))side=rev;let roll=die(),weatherRoll=die();G.begin(s,roll,weatherRoll,beginOptions(s,side,weatherRoll));let x=takeTurn(s,die,opt.sides?.[s.side]??opt,opt.sides?.[1-s.side]??opt);actions+=x.actions;attacks+=x.attacks;trace.push(...x.trace);if(++turns>20)throw Error("AI battle turn bound exceeded")}
  G.validate(s);return {outcome:O.metrics(s),score:G.score(s),turns,actions,attacks,trace,initialFV:s.initial,state:s};
 }
 return {context:ctx,select,answer,beginOptions,reversalSide,wantsReverse,takeTurn,play,dice};
}
api=build(globalThis.EVSModules["native_core.cjs"],globalThis.EVSModules["native_board.cjs"],globalThis.EVSModules["native_game.cjs"],globalThis.EVSModules["campaign_outcome.cjs"]);
api.withGame=game=>build(globalThis.EVSModules["native_core.cjs"],globalThis.EVSModules["native_board.cjs"],game,globalThis.EVSModules["campaign_outcome.cjs"]);

return api;
})();
globalThis.EVSModules["tactical_session.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Human/AI control of the existing replayable manual session. All actual choices are journaled.
function build(A,S){
 const ok=(v,m)=>{if(!v)throw Error(m)},clone=x=>JSON.parse(JSON.stringify(x));
 function settings(opt={}){
  let aiSides=opt.aiSides??[1];ok(Array.isArray(aiSides)&&new Set(aiSides).size===aiSides.length&&aiSides.every(i=>i===0||i===1),"invalid AI sides");
  return {...opt,aiSides,profiles:opt.profiles??{},defaultProfile:opt.defaultProfile??{style:"balanced"}};
 }
 function profile(opt,side){return opt.profiles[side]??opt.defaultProfile}
 function owner(prompt,s){
  switch(prompt.kind){
   case "attacker":return prompt.context.side;
   case "allOut":return prompt.context.attacker.side;
   case "advance":return s.side;
   case "rally":return prompt.context.general.side;
   case "support":return prompt.context.side;
   case "defender":case "lead":return prompt.context.eligible[0].side;
   case "die":return null;
   default:throw Error("unknown prompt owner "+prompt.kind);
  }
 }
 function apply(session,command,opt={}){
  opt=settings(opt);return S.apply(session,command,(p,s)=>{
   let side=owner(p,s);
   if(side===null){ok(typeof opt.die==="function","dice source required");return opt.die(p,s)}
   if(opt.aiSides.includes(side))return A.answer(s,p,profile(opt,side));
   ok(typeof opt.human==="function","human decision required for side "+side);
   return opt.human(clone(p),clone(s),side);
  })
 }
 function next(session,opt={}){
  opt=settings(opt);let s=session.state;
  if(s.ended)return null;
  if(s.phase==="ready"){
   let side=s.order[s.orderIndex],rev=A.reversalSide(s);
   if(rev!==null&&opt.aiSides.includes(rev)&&A.wantsReverse(s,rev))side=rev;
   if(!opt.aiSides.includes(side))return null;
   ok(typeof opt.die==="function","dice source required");
   let roll=opt.die(),weatherRoll=opt.die(),actual=side;
   if(s.dust&&s.orderIndex===0&&s.turn>1)actual=(weatherRoll>=4?[...s.scenarioOrder].reverse():s.scenarioOrder)[0];
   let begin=opt.aiSides.includes(actual)?A.beginOptions(s,actual,weatherRoll):{};
   return {kind:"begin",roll,weatherRoll,options:begin};
  }
  if(!opt.aiSides.includes(s.side))return null;
  if(s.pending)return {kind:"attack"};
  return A.select(s,profile(opt,s.side)).command;
 }
 function auto(session,opt={},onEntry=()=>{}){
  let count=0;
  while(true){let c=next(session,opt);if(!c)return count;if(count>=2500)throw Error("automated session action bound exceeded");let e=apply(session,c,opt);count++;onEntry(e,session)}
 }
 return {apply,next,auto,owner};
}
api=build(globalThis.EVSModules["tactical_ai.cjs"],globalThis.EVSModules["manual_session.cjs"]);

api.withSession=(A,S)=>build(A,S);

return api;
})();
globalThis.EVSModules["campaign_player.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Player workspace. Engine remains authoritative; drafts are not campaign changes.
const S=globalThis.EVSModules["strategic_campaign.cjs"],U=globalThis.EVSModules["unified_roster.cjs"],K=globalThis.EVSModules["campaign_commitment.cjs"],P=globalThis.EVSModules["tabletop_roster.cjs"],F=globalThis.EVSModules["battle_fates.cjs"],B=globalThis.EVSModules["battle_components.cjs"],Grades=globalThis.EVSModules["troop_grades.cjs"];
const cp=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
// Lists of a campaign state are frozen and long (tens of thousands of lots), so each is indexed once.
const listed=new WeakMap(),find=(a,id)=>{let m=listed.get(a);if(!m){if(a.length<50||!Object.isFrozen(a))return a.find(x=>x.id===id);m=new Map();for(const x of a)if(!m.has(x.id))m.set(x.id,x);listed.set(a,m)}return m.get(id)};
function create(state){S.validate(state);return {schema:"EVS-player-workspace-v1",state:cp(state),actor:null,drafts:[]}}
function select(w,actor){ok(actor===null||w.state.factions.includes(actor),"unknown faction");return {...w,actor}}
const lot=(s,id)=>find(s.roster.lots,id),group=(s,id)=>find(s.groups,id),site=(s,id)=>find(s.sites,id),ownerOf=(s,p)=>p?.startsWith("group:")?group(s,p.slice(6))?.owner:p?.startsWith("site:")?site(s,p.slice(5))?.owner:null;
function authorize(w,e){
 let a=w.actor,s=w.state;if(a===null)return;
 let own=x=>ok(x===a,"switch to owning faction or referee for this order"),lots=ms=>{for(let m of ms??[])own(lot(s,m.lotId)?.owner)};
 switch(e.kind){
 case "march":case "retreat":case "occupy":case "siege":case "depot":case "split":case "train-load":own(group(s,e.group)?.owner);break;
 case "merge":own(group(s,e.group)?.owner);own(group(s,e.into)?.owner);break;
 case "form":case "garrison":case "recruit":case "deploy":case "draft":own(site(s,e.site)?.owner);lots(e.moves);break;
 case "load":case "unload":case "disband":own(group(s,e.group)?.owner);own(site(s,e.site)?.owner);break;
 case "freight":own(site(s,e.from)?.owner);own(site(s,e.to)?.owner);break;
 case "transfer":own(ownerOf(s,e.from));own(ownerOf(s,e.to));lots(e.moves);break;
 case "disposition":lots(e.moves);break;
 case "schedule":lots(e.plans);break;
 case "cancel-plan":own(lot(s,find(s.roster.plans,e.planId)?.lotId)?.owner);break;
 case "lift-siege":own(find(s.sieges,e.siege)?.attacker);own(e.actor);break;
 case "permission":own(e.owner);break;
 default:throw Error("joint/referee order: switch to referee");
 }
}
function order(w,ledger,refs,input){
 let e={...cp(input),id:input.id??(()=>{let n=w.state.events.length+1;while(S.hasEventId(w.state,"order-"+n))n++;return "order-"+n})(),turn:w.state.turn,reason:input.reason??"Manual campaign order"};
 authorize(w,e);
 if(e.kind==="capture-site"&&e.returnTo===undefined){const g=find(w.state.groups,e.group),d=find(w.state.sites,e.site),ally=g&&d&&S.freedFor(w.state,g.owner,d);if(ally)e.returnTo=ally}
 // held:true (a skirmish, which beats no army) frees nobody and is not written down.
 const held=e.held;delete e.held;if(!held&&e.freed===undefined){const freed=S.rescue(w.state,e);if(freed.length)e.freed=freed}
 let state=S.apply(w.state,ledger,refs,e);
 return {...w,state,drafts:w.drafts.filter(d=>find(state.engagements,d.id)?.status==="reserved")}
}
// Atomic sequential freight/load/unload only; authority checked for every input.
function resourceBatch(w,ledger,refs,inputs){
 ok(Array.isArray(inputs)&&inputs.length>0,"nonempty resource batch required");
 const prepared=[],added=new Set();
 for(let input of inputs){
  let n=w.state.events.length+prepared.length+1,id=input.id;
  if(id==null){while(S.hasEventId(w.state,"order-"+n)||added.has("order-"+n))n++;id="order-"+n}
  let e={...cp(input),id,turn:w.state.turn,reason:input.reason??"Manual campaign order"};
  authorize(w,e);ok(!added.has(id),"invalid or repeated strategic order");added.add(id);prepared.push(e)
 }
 let state=S.applyResourceBatch(w.state,prepared);
 return {...w,state,drafts:w.drafts.filter(d=>find(state.engagements,d.id)?.status==="reserved")}
}
function lots(w,{place,owner,status,query}={}){
 let s=w.state,ix=new Map(s.roster.cohorts.map(c=>[c.id,c])),q=(query??"").toLowerCase();
 return s.roster.lots.filter(l=>(place===undefined||place==="unplaced"&&!l.place||l.place===place)&&(!owner||l.owner===owner||l.custodian===owner)&&(!status||l.status===status)).map(l=>({...cp(l),cohort:cp(ix.get(l.cohortId))})).filter(l=>!q||[l.owner,l.custodian,l.cohort.profile,l.cohort.label,l.cohort.code,l.cohort.kind].join(" ").toLowerCase().includes(q))
}
function map(w,center,radius=3){
 let s=w.state,h=find(s.hexes,center);ok(h&&nat(radius)&&radius<=12,"map center/radius invalid");
 let symbols={open:".",forest:"F",hills:"h",mountain:"^",wetland:"~",water:"W",tundra:"t",desolation:"d",review:"?"},ix=new Map(s.hexes.map(x=>[x.id,x])),cells=[];
 for(let r=h.r-radius;r<=h.r+radius;r++){let row=[];for(let q=h.q-radius;q<=h.q+radius;q++){
  let x=ix.get(S.hexId(q,r));if(!x||S.dist(h,x)>radius){row.push(null);continue}
  let gs=s.groups.filter(g=>g.hex===x.id),d=s.sites.find(d=>d.hex===x.id);row.push({...cp(x),symbol:(symbols[x.terrain]??"?")+(d?"S":" ")+(gs.length?"A":" "),site:d?.id??null,groups:gs.map(g=>g.id)});}
 cells.push(row)}
 return {center,radius,cells,legend:"F forest, h hills, ^ mountain, ~ wetland, W water, t tundra, d desolation, ? review, . open; S site, A army"}
}
function manifest(w,id){let b=find(w.state.roster.battles,id);ok(b?.status==="reserved","active battle required");return b.manifest}
function battleOrder(w,ledger,refs,request,groups,componentGroups,musterEvidence){
 ledger=Grades.forCampaign(ledger,w.state);
 let m=U.buildManifest(ledger,request),s=w.state,owners={},sides=[[],[]];
 for(let c of m.components){let g=group(s,componentGroups[c.id]);ok(g&&groups.includes(g.id),"assign each component to actual group");if(!sides[c.side].includes(g.owner))sides[c.side].push(g.owner);if(g.owner!==c.faction)owners[c.id]=g.owner}
 // The guided brief records the referee's cavalry confirmation on every mounted line (mountReadinessConfirmed).
 // That recorded confirmation is the muster statement for riders and their paired mounts; special packages
 // (crews, escorts, draught teams) still need explicit evidence, and unconfirmed lines are still refused.
 if(!(typeof musterEvidence==="string"&&musterEvidence.trim())){const rows=(request.ordinary??[]).filter(o=>Object.hasOwn(o,"mountReadinessConfirmed")),pk=(m.specialAssignments??[]).some(a=>a.parts.some(p=>p.crewPer||p.kind==="marauder")||a.packageParts?.length||a.escort||a.draught);
  if(rows.length&&rows.every(o=>o.mountReadinessConfirmed===true)&&!pk)musterEvidence="Referee confirmed rider and paired-mount readiness on all "+rows.length+" cavalry line(s) of this request (guided battle brief, day "+request.day+")"}
 let input={kind:"battle",request,groups,sides,componentGroups,owners,musterEvidence:musterEvidence||null};
 // Full engine dry run, not a second independent availability rule.
 let trial=order(w,ledger,refs,input);return {input,manifest:m,trial}
}
function ordinaryRequest(w,ledger,system,id,hex,selected,{M=1,rounding="strict",maxDistortion=.2,muster=false,config,scenario=null}={}){
 ledger=Grades.forCampaign(ledger,w.state);
 let ordinary=[],mapping=new Map(),s=w.state;ok(["LB","SBG","WotR"].includes(system),"unknown battle system");
 for(let x of selected){let l=lot(s,x.lotId),c=l&&find(s.roster.cohorts,l.cohortId);ok(l&&l.status==="ready"&&l.place?.startsWith("group:")&&c.kind==="ordinary"&&!c.roleStockId&&nat(x.quantity)&&x.quantity>0&&x.quantity<=l.quantity&&[0,1].includes(x.side),"ordinary guided selection requires ready ordinary lot");
 let g=l.place.slice(6),prior=ordinary.find(p=>p.stockId===c.stockId);ok(!prior||prior.side===x.side&&mapping.get(c.stockId)===g,"one source stock per group in guided request; merge groups first");
 if(!prior){ordinary.push({stockId:c.stockId,quantity:x.quantity,side:x.side,...(["HC","LC","CA"].includes(c.code.slice(1))?{mountReadinessConfirmed:muster}:{})});mapping.set(c.stockId,g)}else prior.quantity+=x.quantity
 }
 ok(new Set(selected.map(x=>x.lotId)).size===selected.length,"duplicate lot selection");
 let request={system,id,day:s.day,location:hex,ordinary},allocation=null;
 if(system==="LB"){
  let reservation={id,day:s.day,location:hex,reason:"Manual ordinary battle",commitments:ordinary},scale={M,rounding,maxDistortion},base=K.reserve(K.create(ledger,{assumption:"Preview only",day:s.day}),reservation);
  allocation=K.allocate(base,id,scale);ok(allocation.eligible,"LB minimum not met; change scale or use tabletop");
  request={system,reservation,scale,config:config??{startTurn:1,AL:4,units:allocation.units}};
 }
 request.lotPicks=selected.map(x=>({lotId:x.lotId,quantity:x.quantity}));
 // A full scenario: the campaign's ground, conditions, generals, heroes, creatures and engines (battle_scenario.cjs).
 let scene=null;
 if(scenario){ok(system==="LB"&&!config,"a scenario belongs to a Lost Battles request without its own configuration");
  let V=globalThis.EVSModules["battle_scenario.cjs"],lots=[],assets=new Map(),names=scenario.names??{};
  for(let x of scenario.lots??[]){let l=lot(s,x.lotId),c=l&&find(s.roster.cohorts,l.cohortId);ok(l?.status==="ready"&&l.place?.startsWith("group:")&&group(s,l.place.slice(6))?.hex===hex&&nat(x.quantity)&&x.quantity>0&&x.quantity<=l.quantity&&[0,1].includes(x.side)&&!c.roleStockId&&c.kind!=="ordinary","scenario assets must be ready beside the armies");
   let g=l.place.slice(6),a=assets.get(c.stockId);if(!a)assets.set(c.stockId,a={side:x.side,stockId:c.stockId,quantity:0,group:g,name:names[c.id],...(c.kind==="draft"?{draft:c.faction}:{})});
   ok(a.side===x.side&&a.group===g,"one source stock per group in guided request; merge groups first");a.quantity+=x.quantity;lots.push({...x,stockId:c.stockId})}
  scene=V.plan({...scenario,ledger,M,units:allocation.units,membership:allocation.membership,assets:[...assets.values()]});
  let used=new Map((scene.specialRequest?.commitments??[]).map(c=>[c.stockId,c.quantity]));for(let d of Object.values(scene.options.draftTeams??{}))used.set(d.stockId,(used.get(d.stockId)??0)+d.quantity);
  for(let x of lots){let n=Math.min(used.get(x.stockId)??0,x.quantity);if(n){used.set(x.stockId,used.get(x.stockId)-n);request.lotPicks.push({lotId:x.lotId,quantity:n})}}
  for(let [id,a] of assets)if(!mapping.has(id))mapping.set(id,a.group);
  request={...request,config:scene.config,...(scene.specialRequest?{specialRequest:scene.specialRequest,options:scene.options}:{})}
 }
 let m=U.buildManifest(ledger,request),componentGroups={};
 for(let c of m.components){let g=mapping.get(c.stockId);if(c.riderComponent)g=componentGroups[c.riderComponent];ok(g,"guided component mapping failed");componentGroups[c.id]=g}
 // An army that puts nobody on the board, such as one whose engines or trolls find no place there, is not named in the battle.
 return {request,allocation,manifest:m,componentGroups,groups:[...new Set(Object.values(componentGroups))],...(scene?{scene}:{})}
}
// Guided local tabletop selection, including embedded roles, named heroes
// and standalone creatures. Multipart companion membership is explicit.
function tabletopRequest(w,ledger,system,id,hex,selected,packages=[],muster=false){
 ledger=Grades.forCampaign(ledger,w.state);
 ok(["SBG","WotR"].includes(system),"tabletop system required");
 let s=w.state,T=globalThis.EVSModules["evs_tactical_manifest.cjs"],cat=T.catalog(ledger),ordinary=[],allocations=[],commitments=[],links={},draftTeams={},mapping=new Map(),used=new Map(),groupMap=new Map();
 function get(x){let l=lot(s,x.lotId),c=l&&find(s.roster.cohorts,l.cohortId);ok(l?.status==="ready"&&l.place?.startsWith("group:")&&group(s,l.place.slice(6))?.hex===hex&&nat(x.quantity)&&x.quantity>0&&[0,1].includes(x.side),"local ready selection required");
  let n=(used.get(l.id)??0)+x.quantity;ok(n<=l.quantity,"selected lot overdraw");used.set(l.id,n);return {l,c,g:l.place.slice(6)}}
 function setGroup(stock,g,side){let k=JSON.stringify([stock,side]),old=groupMap.get(k);ok(!old||old===g,"same source must be in one participating group; merge first");groupMap.set(k,g)}
 function addSpecial(stock,quantity,side,g){let r=find(cat,stock);ok(r,"unknown special stock");let p=commitments.find(x=>x.stockId===stock);ok(!p||p.side===side,"same source on opposing sides");if(p)p.quantity+=quantity;else commitments.push({stockId:stock,quantity,side,locationEvidence:"Explicit local ready lot selection",mobilizationConfirmed:true});setGroup(stock,g,side);return {stockId:stock,quantity}}
 for(let x of selected){let {l,c,g}=get(x);ok(c.code&&(c.kind==="ordinary"||c.roleStockId),"select ordinary/embedded personnel");
  let p=ordinary.find(x=>x.stockId===c.stockId);ok(!p||p.side===x.side,"same stock on opposing sides");if(p)p.quantity+=x.quantity;else ordinary.push({stockId:c.stockId,quantity:x.quantity,side:x.side,...(["HC","LC","CA"].includes(c.code.slice(1))?{mountReadinessConfirmed:muster}:{})});setGroup(c.stockId,g,x.side);
  if(c.roleStockId){let a=allocations.find(a=>a.parts[0].stockId===c.roleStockId&&a.side===x.side);if(!a){a={id:"role-"+(allocations.length+1),mode:"encounter",side:x.side,system,reason:"Explicit local specialist",parts:[{stockId:c.roleStockId,quantity:0}]};allocations.push(a)}
   a.parts[0].quantity+=x.quantity;addSpecial(c.roleStockId,x.quantity,x.side,g);
   let k=JSON.stringify([a.id,c.roleStockId]),ls=links[k]??[],row=JSON.stringify(["ordinary",null,c.stockId,ordinary.indexOf(ordinary.find(p=>p.stockId===c.stockId))]);let old=ls.find(l=>l.componentId===row);if(old)old.quantity+=x.quantity;else ls.push({componentId:row,quantity:x.quantity});links[k]=ls
  }
 }
 for(let p of packages){let x=p.primary,{c,g}=get(x),r=find(cat,c.stockId);ok(r?.modes.includes("encounter")&&!r.includedInOrdinary,"primary requires encounter-capable special source");
  let a={id:p.id??"asset-"+(allocations.length+1),side:x.side,mode:"encounter",system,reason:p.reason??"Explicit local special asset",parts:[addSpecial(c.stockId,x.quantity,x.side,g)]};
  for(let [k,kind] of [["crewParts","crew"],["trollParts","giant"],["riderParts","marauderCrew"]])if(p[k]?.length){let by=new Map(); // after a battle one crew can stand in several lots; it is still one part
   for(let y of p[k]){let z=get({...y,side:x.side});ok(z.c.kind===kind&&z.g===g,"package companion must be co-located in same army");addSpecial(z.c.stockId,y.quantity,x.side,g);by.set(z.c.stockId,(by.get(z.c.stockId)??0)+y.quantity)}
   a[k]=[...by].map(([stockId,quantity])=>({stockId,quantity}))}
  if(r.crewPer){a.crewConfirmed=x.quantity*r.crewPer;a.crewEvidence=p.evidence}
  if(r.kind==="chariot"){let y=p.draft,z=get({...y,side:x.side});ok(z.c.kind==="draft"&&z.g===g,"local draft pool required");a.horsesPerVehicle=p.horsesPerVehicle;a.draughtConfirmed=y.quantity;a.draughtEvidence=p.evidence;draftTeams[a.id]={stockId:z.c.stockId,quantity:y.quantity,faction:z.c.faction,evidence:p.evidence};setGroup(z.c.stockId,g,x.side)}
  if(p.parentEncounter)a.parentEncounter=p.parentEncounter;
  allocations.push(a)
 }
 let request={system,id,day:s.day,location:hex,ordinary,specialCommitments:commitments,specialAllocations:allocations,options:{embeddedLinks:links,draftTeams},lotPicks:[...used].map(([lotId,quantity])=>({lotId,quantity}))},m=U.buildManifest(ledger,request),componentGroups={};
 for(let c of m.components){let g=c.riderComponent?componentGroups[c.riderComponent]:groupMap.get(JSON.stringify([c.roleStockId??c.stockId,c.side]));ok(g,"unmapped special component");componentGroups[c.id]=g}
 return {request,manifest:m,componentGroups,groups:[...new Set(Object.values(componentGroups))]}
}
function tactical(config){
 let M=globalThis.EVSModules["manual_session.cjs"],A=globalThis.EVSModules["tactical_ai.cjs"],Q=globalThis.EVSModules["tactical_session.cjs"];
 if(config.evsTactical){let G=globalThis.EVSModules["native_game.cjs"].withExperiment(globalThis.EVSModules["evs_tactical_rules.cjs"]);M=M.withGame(G);A=A.withGame(G);Q=Q.withSession(A,M)}
 return {M,A,Q}
}
function startDraft(w,id){let m=manifest(w,id);if(find(w.drafts,id))return w;return {...w,drafts:[...w.drafts,{id,actions:[],fates:F.start(m),rosters:{},transcript:null}]}}
function stepDraft(d,action,refs){
 let t=cp(d),f=t.fates,m=f.manifest,e={id:"assessment-"+(f.events.length+1),day:f.day,reason:action.reason??"Manual battle assessment",...cp(action.event??{})};
 switch(action.kind){
 case "pack":ok(f.scopes.find(x=>x.id===action.scope)?.status==="open","scope closed");t.rosters[action.scope]=P.pack(m,action.scope,refs,action.plan);break;
 // The table scenario a War of the Ring game is played by. It changes nothing in the campaign.
 case "scenario":{const x=action.scenario;ok(f.scopes.some(y=>y.id==="main"&&y.system==="WotR"&&y.status==="open")&&x&&/^[a-z-]{1,40}$/.test(x.id)&&/^[a-z-]{1,40}$/.test(x.deploy)&&Object.keys(x).length===2,"invalid War of the Ring scenario");t.scenario=cp(x);break}
 case "transcript":{ok(f.scopes[0].system==="LB"&&f.scopes[0].status==="open"&&same(action.document.config,m.config),"wrong or closed tactical scenario");let {M}=tactical(m.config);t.transcript=M.exportSession(M.replay(action.document));break}
 case "tabletop":ok(t.rosters[action.scope],"pack roster first");t.fates=F.recordTabletop(f,t.rosters[action.scope],e);break;
 case "LB":ok(t.transcript,"play/import tactical transcript first");t.fates=F.recordLB(f,t.transcript,e);break;
 case "cancel-scope":t.fates=F.cancel(f,action.scope,e);break;
 case "reserves":t.fates=F.assessReserves(f,e);break;
 case "finalize":t.fates=F.finalize(f,e);break;
 case "transfer":t.fates=F.transfer(f,e);break;
 case "schedule":t.fates=F.schedule(f,e);break;
 case "cancel-plan":t.fates=F.cancelPlan(f,e);break;
 case "muster":t.fates=F.muster(f,e);break;
 default:throw Error("unknown draft action")
 }
 t.actions.push(cp(action));return t
}
function draft(w,id,action,refs){manifest(w,id);let x=startDraft(w,id),d=find(x.drafts,id),t=stepDraft(d,action,refs);if(action.kind==="pack")U.validateRosterRoles(w.state.roster,t.fates.manifest,t.rosters[action.scope],refs);return {...x,drafts:x.drafts.map(a=>a.id===id?t:a)}}
// beaten:false when only detachments fought, so that no army was driven off and no prisoners go free.
function settle(w,ledger,refs,id,custody,capturePlaces,{beaten=true}={}){
 let d=find(w.drafts,id);ok(d?.fates.finalized,"finalize draft first");return order(w,ledger,refs,{kind:"settle",battleId:id,settlement:F.exportSettlement(d.fates),custody,capturePlaces,...(beaten?{}:{held:true})})
}
// state: an already proven strategic state (compact saves replay the journal first).
function replay(ledger,refs,w,state){
 ok(w?.schema==="EVS-player-workspace-v1"&&Array.isArray(w.drafts),"unsupported workspace");let s=state??S.replay(ledger,refs,w.state),x=select(state?(S.validate(state),{schema:"EVS-player-workspace-v1",state,actor:null,drafts:[]}):create(s),w.actor);
 for(let d of w.drafts){ok(!find(x.drafts,d.id),"duplicate draft");x=startDraft(x,d.id);for(let a of d.actions)x=draft(x,d.id,a,refs)}
 ok(state?same({...x,state:null},{...w,state:null}):same(x,w),"workspace snapshot/draft journal mismatch");return x
}
api={create,select,order,resourceBatch,lots,map,manifest,battleOrder,ordinaryRequest,tabletopRequest,tactical,startDraft,draft,settle,replay};

return api;
})();
globalThis.EVSModules["evs_opening_v55a.cjs"] = (function(){
"use strict";
let api;
"use strict";
// v55a provisional SA1693 land opening, not a reconstruction of missing v42 polygons.
const S=globalThis.EVSModules["strategic_campaign.cjs"];
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),assert=(v,m)=>{if(!v)throw Error(m)};
const rows=s=>{let [h,...a]=s.trim().split(/\r?\n/);h=h.split(",");return a.map(l=>Object.fromEntries(l.split(",").map((x,i)=>[h[i],x])))};
const homeNames={"home-06":"Ost-in-Edhil (regional anchor)","home-07":"Eregion eastern muster","home-18":"Khazad-dûm","home-20":"Lindon principal muster","home-19":"Lindon western muster","home-27":"Western Mordor muster","home-28":"Eastern Mordor muster","home-33":"Northern Longbeard muster","home-24":"Mainland Númenórean muster"};
const regionAnchor={"Fangorn":"home-02","Western woods":"home-26","Gardens east of Anduin":"home-21","Western Drúedain refuge":"home-40","Eastern Drúedain refuge":"home-41","Northwestern Forodwaith":"home-33","Northern Misty Mountains":"home-34","Númenor off-map":"relief-north","Western Ephel Dúath":"home-27","Northern Greenwood":"home-09","Southern Greenwood":"home-10","Central/southern Misty Mountains":"home-18","Grey Mountains":"home-34","Iron Hills":"home-15","Southern Misty Mountains":"home-21","Grey Mountains / Withered Heath":"home-16","Khazad-dûm depths":"home-18","Northern Ered Luin depths":"home-00","Grey Mountains depths":"home-34","Northern Misty Mountains caves":"home-34","Ered Lithui":"home-28","Mordor / Núrn":"home-28","Sauron external networks":"home-28","Barad-dûr":"home-28","Morannon":"home-27","Sammath Naur":"home-28","Old Forest":"home-30","Beyond mapped Middle-earth":"relief-south","Harad trade network":"home-11"};
function axial(q,v){return {q,r:v-(q%2)-Math.floor(q/2)}}
function make(ledger,source){
 let hexes=S.screenMap(source("v44e_idraluna_terrain_screen.csv")),ix=new Map(hexes.map(h=>[h.id,h])),sites=[],used=new Set();
 const old=rows(source("v43g_site_mobilization.csv")),cols=rows(source("v43f_opening_reserve_candidates.csv")),factions=[...new Set([...ledger.factions.map(f=>f.faction),...ledger.independent.map(x=>x.region)])];
 const siteMap={},alloc={}; 
 function hAt(q,r,t="open"){let id=S.hexId(q,r);if(!ix.has(id)){let h={id,q,r,terrain:t,owner:null,evidence:"Provisional off-screen extension corridor; terrain not surveyed"};ix.set(id,h);hexes.push(h)}return ix.get(id)}
 function nearest(h){return hexes.filter(x=>!used.has(x.id)&&x.terrain!=="water"&&x.terrain!=="review").sort((a,b)=>S.dist(a,h)-S.dist(b,h)||a.id.localeCompare(b.id))[0]}
 function site(id,owner,h,opts={}){assert(h&&!used.has(h.id),"duplicate site "+id);used.add(h.id);h.owner=owner;sites.push({id,hex:h.id,owner,stock:0,capacity:0,production:0,recruitCap:0,fort:0,...opts});siteMap[id]=sites.at(-1);return sites.at(-1)}
 function homeHex(s){
  let m=s.match(/I2026-C(\d+)-R(\d+)/);if(m){let {q,r}=axial(+m[1],+m[2]);let h=ix.get(S.hexId(q,r));assert(h,"missing screen anchor "+s);if(h.terrain==="review"){h.terrain="open";h.adjudication="Provisional passable settlement on ambiguous raster"}return h}
  m=s.match(/EXT-Q\+(\d+)-R\+(\d+)/);assert(m,"unknown old hex "+s);
  // EXT interpreted as visible-grid coordinates, provisional until original crosswalk recovered.
  let {q,r}=axial(+m[1],+m[2]);let h=hAt(q,r);
  // Join off-map home to nearest original passable screen edge by a chain of provisional land hexes.
  let end=hexes.filter(x=>x.sourceColumn!==undefined&&x.terrain!=="water"&&x.terrain!=="review").sort((a,b)=>S.dist(a,h)-S.dist(b,h))[0];
  let cur=h;while(S.dist(cur,end)>0){let n=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]].map(([dq,dr])=>({q:cur.q+dq,r:cur.r+dr})).find(x=>S.dist(x,end)<S.dist(cur,end)&&!["water","review"].includes(ix.get(S.hexId(x.q,x.r))?.terrain));if(!n)break;cur=hAt(n.q,n.r)}
  return h
 }
 for(let row of old){
  let id=row.Depot,cs=cols.filter(x=>x["Home depot"]===id),names=[...new Set(cs.map(x=>x.Region))];
  let owner=names[0];if(owner==="Harad")owner=id==="home-11"?"Near Harad":"Far Harad";
  assert(factions.includes(owner)&&names.length===1,"ambiguous home "+id+" "+names);
  let h=homeHex(row.Hex),production=+row["Hybrid conservative monthly market"],cap=+row["Reserve people"];
  site(id,owner,h,{name:homeNames[id]??owner+" "+id,sourceHex:row.Hex,stock:production*2,capacity:Math.max(100000,production*4),production,recruitCap:Math.max(cap,1),fort:["home-06","home-18","home-20","home-27","home-28","home-33"].includes(id)?1:0,referenceReserve:cap,stagedTarget:+row["Hybrid staged people"],evidence:"v43f/g home; name/fort/food scenario proxies"});
 }
 // Recover accepted Near/Far split without changing total. Near stock at old west Harad anchor; Far at two inland anchors.
 // Delayed relief: two adjacent port-staging proxies, no free supply production or initial stores.
 const relief="Númenórean relief (1700)";
 for(let [id,base,name] of [["relief-north","home-19","Mithlond landing proxy"],["relief-south","home-24","Lond Daer landing proxy"]]){
  let b=siteMap[base],h=nearest(ix.get(b.hex));site(id,relief,h,{name,capacity:600000,recruitCap:15000,evidence:"v43h split landing concept; adjacent port staging proxy, not surveyed port location"})
 }
 // Local ownership screen only: nearest military home within eight hexes, otherwise unassigned.
 const anchors=sites.filter(d=>!d.id.startsWith("relief")).map(d=>({d,h:ix.get(d.hex)}));
 for(let h of hexes){if(h.owner!==null||["water","review"].includes(h.terrain))continue;let best=9,owners=new Set();for(let a of anchors){let z=S.dist(h,a.h);if(z<best){best=z;owners=new Set([a.d.owner])}else if(z===best)owners.add(a.d.owner)}if(best<=8&&owners.size===1){h.owner=[...owners][0];h.adjudication="Provisional eight-hex nearest home influence; not historical boundary"}}
 // Conditional/nonfield assets receive distinct local reserve sites, but remain inactive.
 for(let region of new Set(ledger.independent.map(x=>x.region))){
  if(ledger.factions.some(f=>f.faction===region))continue;
  let base=siteMap[regionAnchor[region]];assert(base,"missing conditional region "+region);let h=nearest(ix.get(base.hex));let id="conditional-"+sites.length;site(id,region,h,{name:region+" conditional reserve proxy",capacity:60000,production:0,recruitCap:ledger.independent.filter(x=>x.region===region).reduce((n,x)=>n+x.quantity,0),evidence:"Regional independent stock, approximate nearby anchor; no activation or political alignment implied"});alloc[region]=[id]
 }
 for(let f of ledger.factions){let a=sites.filter(d=>d.owner===f.faction).map(d=>d.id);assert(a.length,"no home "+f.faction);alloc[f.faction]=a}
 const relations=[];const rel=(a,b,kind)=>{if(a!==b&&!relations.some(x=>[x.a,x.b].includes(a)&&[x.a,x.b].includes(b)))relations.push({a,b,kind})};
 for(let a of ["Lindon","Eregion","Khazad-dûm","Mainland Númenóreans","Númenórean relief (1700)"])for(let b of ["Lindon","Eregion","Khazad-dûm","Mainland Númenóreans","Númenórean relief (1700)"])rel(a,b,"allied");
 for(let a of ["Lindon","Eregion","Khazad-dûm","Mainland Númenóreans","Númenórean relief (1700)"])rel(a,"Mordor","hostile");
 rel("Northern Longbeards","Northern mountain Orcs","hostile");rel("Iron Hills","Iron Hills Orcs","hostile");
 // Other reference alignments do not imply initial belligerency.
 const permissions=[];for(let a of ["Lindon","Eregion"])permissions.push({actor:a,owner:"Native Eriador Men",transit:true,supply:true});
 return {options:{assumption:"SA1693 March provisional land opening, v43f/g home anchors + v44e TA raster; not v42 political polygon replay. All new choices discretionary.",calendarStart:{year:1693,month:3,era:"S.A."},factions,roster:{baseline:"inactive",assumption:"v47a exact physical roster; opening home split and foot musters are scenario choices",day:0},hexes,sites,relations,permissions,releaseTurn:{[relief]:84}},alloc};
}
function weights(s,ids){return ids.map(id=>s.sites.find(d=>d.id===id)?.referenceReserve??(id==="relief-north"?2:1))}
function split(n,w){let total=sum(w,x=>x),a=w.map((x,i)=>({i,n:Math.floor(n*x/total),rem:n*x%total}));let left=n-sum(a,x=>x.n);a.sort((x,y)=>y.rem-x.rem||x.i-y.i);for(let i=0;i<left;i++)a[i].n++;return a.sort((x,y)=>x.i-y.i).map(x=>x.n)}
function opening(ledger,refs,source,scenario=make){
 let {options,alloc}=scenario(ledger,source),s=S.create(ledger,options),i=0;
 const go=(kind,x)=>{s=S.apply(s,ledger,refs,{kind,id:"opening-"+(++i),turn:s.turn,reason:"v55a opening scenario",...x})};
 // Allocate every conserved source cohort to a home. For paired riders and mounts, identical profile totals
 // use the same site weights; individual rounding residuals stay inactive until explicit muster.
 for(let f of s.factions){let cs=s.roster.cohorts.filter(c=>c.faction===f);if(!cs.length)continue;let ids=alloc[f],w=weights(s,ids);
  for(let [k,id] of ids.entries()){let moves=[];for(let c of cs){let n=split(c.quantity,w)[k],l=s.roster.lots.find(l=>l.cohortId===c.id&&!l.place);if(n){assert(l&&l.quantity>=n,"home allocation exceeds source");moves.push({lotId:l.id,quantity:n})}}if(moves.length)go("deploy",{site:id,moves,evidence:"v43f home weights; proportional allocation of current conserved cohorts; conditional stock remains inactive"})}
 }
 // Opening standing forces: conservative foot-only active screen, <= prior staged cap and
 // <= half recurring local food capacity. All other people/assets retained as mobilisable reserves.
 for(let d of s.sites.filter(d=>d.production>0&&d.stagedTarget>0)){
  let candidates=s.roster.lots.filter(l=>l.place===S.sitePlace(d.id)&&l.status==="inactive").filter(l=>{let c=s.roster.cohorts.find(c=>c.id===l.cohortId);return c.kind==="ordinary"&&c.domain==="personnel"&&["HI","LI","AR","PH","LE","HO"].includes(c.code?.slice(1))});
  let n=Math.min(d.stagedTarget,Math.floor(d.production/60),sum(candidates,l=>l.quantity));if(!n)continue;
  let q=split(n,candidates.map(l=>l.quantity)),moves=candidates.map((l,k)=>({lotId:l.id,quantity:q[k]})).filter(x=>x.quantity);
  go("recruit",{site:d.id,moves,evidence:"Conservative foot screen: half of reference market at one abstract food/person/day; not historical standing army"});
  let ready=s.roster.lots.filter(l=>l.place===S.sitePlace(d.id)&&l.status==="ready");
  go("form",{site:d.id,group:"army-"+d.id,capacity:n*60,stock:n*60,moves:ready.map(l=>({lotId:l.id,quantity:l.quantity}))});
 }
 go("seal",{});assert(s.roster.lots.every(l=>l.place),"unplaced cohort");return s
}
api={make,opening,split};

return api;
})();
globalThis.EVSModules["evs_opening_v63a.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Restore the user's v42 geographic state. Keep v55a's roster/food allocation,
// and preserve legacy authority where no approved modern sub-boundary exists.
const S=globalThis.EVSModules["strategic_campaign.cjs"],Old=globalThis.EVSModules["evs_opening_v55a.cjs"];
const alias={"Lorinand":"Lórinand","Rhun":"Rhûn","Mainland Numenoreans":"Mainland Númenóreans","Native coastal Men of future Umbar":"Native peoples of future Umbar","White Mountains and Calenardhon":"Hostile Mountain Men"};
const umbrella={"Longbeard Dwarves":["Khazad-dûm","Northern Longbeards","Iron Hills"],"Northern Orcs":["Northern mountain Orcs","Iron Hills Orcs"],"Native Men of the Southern Westlands":["Calenardhon allies","Central Anduin frontier Men","Harondor Men","Lower Anduin Men","Men of Anórien and Ithilien","Western coastal Men"],"Men of Minhiriath and Enedwaith":["Dunlending ancestors","Men of Eryn Vorn"],"Native Eriador Men":["Bruinen valley local inhabitants"]};
const family=(f,q,r)=>f==="Harad"?(r+Math.floor(q/2)+(q%2+2)%2>=130?"Far Harad":"Near Harad"):(alias[f]??f);
const sourceId=(q,r,ext)=>{const row=r+Math.floor(q/2)+(ext?0:(q%2+2)%2),pad=(n)=>String(Math.abs(n)).padStart(3,"0"),sign=n=>(n<0?"-":"+")+pad(n);return ext?"EXT-Q"+sign(q)+"-R"+sign(row):"I2026-C"+pad(q)+"-R"+pad(row)};
function make(ledger,source){
 const {options,alloc}=Old.make(ledger,source),data=JSON.parse(source("v63a_recovered_map.json")),old=new Map(options.hexes.map(h=>[h.id,h])),ix=new Map(),bySource=new Map(),territories=new Set(options.factions);
 const hexes=data.cells.map(([q,r,ext,t,dt,a,o,c,alt,status,grade])=>{
  const origin=sourceId(q,r,ext),claim=data.names[a],owner=data.names[o],controller=data.names[c],actual=family(controller,q,r);
  if(actual)territories.add(actual);
  const h={id:S.hexId(q,r),q,r,terrain:data.terrains[t],owner:actual,sourceId:origin,archiveOwner:owner,archiveController:controller,claim:family(claim,q,r),claimStatus:data.statuses[status],alternateClaim:family(data.names[alt],q,r),evidence:"Recovered v42 geographic state; provisional SA geography"};
  if(data.terrains[dt]!==h.terrain)h.displayTerrain=data.terrains[dt];if(data.mountainGrades[grade])h.mountainGrade=data.mountainGrades[grade];
  ix.set(h.id,h);bySource.set(origin,h);return h
 });
 if(ix.size!==data.counts.geometry)throw Error("Recovered map cell collision");
 const used=new Set(),pass=h=>h&&!["water","review","outside"].includes(h.terrain);
 const nearest=(point,predicate)=>{let best=null,d=Infinity;for(const h of hexes){if(!pass(h)||used.has(h.id)||!predicate(h))continue;let n=S.dist(point,h);if(n<d){d=n;best=h}}if(!best)throw Error("No restored local site for "+point.id);return best};
 const oldSite=new Map(options.sites.map(d=>[d.id,old.get(d.hex)]));const siteRef={};
 // Explicit historical home anchors, not nearest-home territorial polygons.
 for(const d of options.sites){
  let h=bySource.get(d.sourceHex),p=oldSite.get(d.id);
  if(d.id.startsWith("home-")){
   if(!pass(h))throw Error("Original home not passable: "+d.id);
   if(d.owner==="Far Harad"&&h.claim!=="Far Harad"){
    h=nearest(h,x=>x.claim==="Far Harad"&&x.owner==="Far Harad");
    d.evidence+="; Far Harad muster relocated within accepted R130 region";
   }
  }else if(d.id==="relief-north"||d.id==="relief-south"){
   const sponsor=siteRef[d.id==="relief-north"?"home-19":"home-24"];
   h=nearest(sponsor,x=>x.owner===sponsor.owner||x.owner===sponsor.archiveController);
   // Site-neighbour selection prioritises archived legal land edge.
   if(S.dist(sponsor,h)!==1)throw Error("Relief staging not adjacent to sponsor");
  }else{
   // Conditional independent inventory sites are local camps, not new sovereign polygons.
   h=nearest(p,()=>true);
  }
  if(!h||used.has(h.id))throw Error("Duplicate restored site "+d.id);
  used.add(h.id);siteRef[d.id]=h;d.hex=h.id;d.sourceHexRestored=h.sourceId;
  if(h.owner!==d.owner){
   h.siteControl=d.owner;h.adjudication="Local military or reserve site control; archived territorial affiliation retained";
   h.owner=d.owner;
  }
 }
 // Broad archived jurisdictions remain separate neutral actors with no added
 // personnel. Explicit internal access permits constituent military factions to
 // use their old jurisdiction, without inventing borders or new alliances.
 options.factions=[...territories];
 const permission=(actor,owner)=>{if(actor!==owner&&options.factions.includes(actor)&&options.factions.includes(owner)&&!options.permissions.some(x=>x.actor===actor&&x.owner===owner))options.permissions.push({actor,owner,transit:true,supply:true})};
 for(const [parent,children] of Object.entries(umbrella))for(const child of children){permission(child,parent);permission(parent,child)}
 // Preserve each actual opening hostility on its known common territory.
 const relation=(a,b)=>{if(a!==b&&!options.relations.some(x=>[x.a,x.b].includes(a)&&[x.a,x.b].includes(b)))options.relations.push({a,b,kind:"hostile"})};
 for(const d of ["Northern Longbeards","Iron Hills"])relation(d,"Northern Orcs");
 for(const o of ["Northern mountain Orcs","Iron Hills Orcs"])relation(o,"Longbeard Dwarves");
 relation("Longbeard Dwarves","Northern Orcs");
 options.hexes=hexes;options.blocked=data.blocked.map(([a,b,c,d])=>[S.hexId(a,b),S.hexId(c,d)]);
 options.rules={...options.rules,terrainCost:{desert:4,outside:null}}; // desert is a newly necessary provisional movement class, not a revised old cost.
 options.geographyRevision="v42-restored-v63a";
 options.assumption="SA1693: v42 archived geography and R130 Harad division; v55a conserved roster and food opening; legacy broad political jurisdictions retained where finer boundaries are unapproved.";
 return {options,alloc}
}
function opening(ledger,refs,source){return Old.opening(ledger,refs,source,make)}
api={make,opening,sourceId,family,umbrella};

return api;
})();
globalThis.EVSModules["evs_opening_v63b.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Owner-requested correction of two v63a restoration defects. Keep the archived
// source map intact so the previous revision and its journals remain replayable.
const O=globalThis.EVSModules["evs_opening_v63a.cjs"],Old=globalThis.EVSModules["evs_opening_v55a.cjs"];
const steps=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]];
const offshoreIds=new Set([
 ...Array.from({length:7},(_,i)=>"I2026-C"+String(2*i+2).padStart(3,"0")+"-R000"),
 ...Array.from({length:42},(_,i)=>"I2026-C"+String(2*i+15).padStart(3,"0")+"-R116")
]);
const eastHaradIds=new Set(["192,33","193,32","194,31","194,32","195,31","196,29","196,30","196,31","197,29","197,30"]);
function make(ledger,source){
 const {options,alloc}=O.make(ledger,source),hexes=options.hexes,index=new Map(hexes.map(h=>[h.id,h]));
 let sea=0,harad=0;
 for(const h of hexes){
  if(offshoreIds.has(h.sourceId)){
   // Alternating source-raster edge samples, unclaimed, surrounded only by water/outside.
   if(h.terrain!=="review"||h.claim!==null||h.owner!==null||h.archiveOwner!==null||h.displayTerrain!==undefined||
      steps.some(([dq,dr])=>{const n=index.get((h.q+dq)+","+(h.r+dr));return n&&!["outside","water"].includes(n.terrain)}))
    throw Error("Offshore artifact no longer matches reviewed evidence: "+h.id);
   h.terrain="water";h.adjudication="Offshore source-raster edge artifact; corrected to water in v63b.";sea++;
  }
  if(eastHaradIds.has(h.id)){
   if(h.claim!=="Near Harad"||h.owner!=="Near Harad"||h.archiveOwner!=="Harad"||
      h.archiveController!=="Harad"||h.alternateClaim!==null||options.sites.some(d=>d.hex===h.id))
    throw Error("Harad exclave no longer matches reviewed evidence: "+h.id);
   h.claim="Far Harad";h.owner="Far Harad";
   h.adjudication="Owner requested contiguous Harad; isolated eastern R127–129 pocket assigned to adjacent Far Harad in v63b.";harad++;
  }
 }
 if(sea!==offshoreIds.size||harad!==eastHaradIds.size)throw Error("Incomplete geographic corrections");
 options.geographyRevision="v42-restored-v63b";
 options.assumption+=" Owner correction v63b: offshore raster fragments are water; the ten-cell eastern Near Harad pocket belongs to contiguous Far Harad.";
 return {options,alloc}
}
function opening(ledger,refs,source){return Old.opening(ledger,refs,source,make)}
api={make,opening};

return api;
})();
globalThis.EVSModules["evs_opening_v64a.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Owner-approved terrain adjudication over v63b. Keep the recovered archive,
// old opening modules and all existing edge overrides intact.
const B=globalThis.EVSModules["evs_opening_v63b.cjs"],Old=globalThis.EVSModules["evs_opening_v55a.cjs"];
const expected={open:24,forest:20,hills:6,mountain:23,tundra:552,desolation:34};
function make(ledger,source){
 const {options,alloc}=B.make(ledger,source),counts={};
 for(const h of options.hexes){
  if(h.terrain!=="review")continue;
  const terrain=h.displayTerrain;
  if(!Object.hasOwn(expected,terrain)||!h.claim||!options.factions.includes(h.claim)||
     !["claim","local_authority"].includes(h.claimStatus)||h.alternateClaim!==null||
     h.owner!==null||h.archiveOwner!==null||h.archiveController!==null||
     options.sites.some(d=>d.hex===h.id))
   throw Error("Unresolved cell no longer matches adjudicated land evidence: "+h.id);
  // These undisputed archived affiliations match opening control on ordinary
  // playable land. Extend control into the same claim, not a new border.
  h.terrain=terrain;delete h.displayTerrain;h.owner=h.claim;
  h.adjudication="Owner-approved v64a: recovered land terrain "+terrain+
   " is provisionally playable; existing undisputed territorial affiliation supplies opening control. Archived owner/controller remains absent.";
  counts[terrain]=(counts[terrain]??0)+1;
 }
 if(Object.keys(counts).length!==Object.keys(expected).length||
    Object.entries(expected).some(([t,n])=>counts[t]!==n))
  throw Error("Unexpected terrain adjudication counts: "+JSON.stringify(counts));
 options.geographyRevision="v42-restored-v64a";
 options.assumption+=" Owner-approved v64a: 659 unresolved land cells use recovered terrain and undisputed territorial affiliations; all previous passable land, water, sites, and 41 blocked edges are unchanged.";
 return {options,alloc};
}
function opening(ledger,refs,source){return Old.opening(ledger,refs,source,make)}
api={make,opening};

return api;
})();
globalThis.EVSModules["evs_opening_p02e.cjs"] = (function(){
"use strict";
let api;
"use strict";
// The optional P02E genesis is independent of the legacy v81a staged opening.
const S=globalThis.EVSModules["strategic_campaign.cjs"],Old=globalThis.EVSModules["evs_opening_v64a.cjs"];
const assert=(v,m)=>{if(!v)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x));
function make(ledger,source){
 const {options}=Old.make(ledger,source),input=JSON.parse(source("p02e_genesis_input.json"));
 assert(input.schema==="EVS-P02E-input-v1","wrong P02E input");
 const sites=new Map(options.sites.map(x=>[x.id,x])),hexes=new Map(options.hexes.map(x=>[x.id,x]));
 // All legacy POI/recruitment locations remain, but only approved sites
 // receive opening provisions and issue. Delayed/conditional stocks remain inactive.
 for(const site of options.sites){site.stock=0;site.production=0}
 for(const d of input.depots){
  const h=hexes.get(d.hex);assert(h?.owner===d.owner&&h.terrain!=="water"&&h.terrain!=="review","unlawful P02E depot "+d.id);
  let site=sites.get(d.id);
  if(!site){assert(!options.sites.some(s=>s.hex===d.hex),"duplicate P02E site "+d.id);site={id:d.id,owner:d.owner,hex:d.hex,recruitCap:0,fort:0};options.sites.push(site);sites.set(d.id,site)}
  assert(site.hex===d.hex&&site.owner===d.owner,"P02E site changed "+d.id);
  Object.assign(site,{stock:d.stock,capacity:d.capacity,production:d.production});
 }
 options.openingVersion="p02e-v1";options.assumption+=" P02E: owner-approved economic-value regional allocation, fully mobilised ordinary roster, revised local supply endowment, finite military SP accounts. Finite route readiness has unresolved P02D shortfalls.";
 options.rules=copy(input.rules);
 options.roster.openingDeployment={refs:input.refs,draft:input.draft,groups:input.groups.map(g=>({id:g.id,owner:g.owner,parts:g.parts})),fixed:input.fixed,reserves:input.reserves};
 options.p02e={sources:input.sources,slotCap:input.slotCap,groups:input.groups.map(({parts,...g})=>g),accounts:input.depots.map(d=>({site:d.id,owner:d.owner,monthlySP:d.production,firstIssueDebitSP:d.firstIssueDebitSP}))};
 return options;
}
function opening(ledger,refs,source){return S.create(ledger,make(ledger,source))}
api={make,opening};

return api;
})();
globalThis.EVSModules["evs_opening_p02f.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Independent opening variant. Never modify the source P02E input or its genesis.
const P02E=globalThis.EVSModules["evs_opening_p02e.cjs"],S=globalThis.EVSModules["strategic_campaign.cjs"];
// Browser-linkable checks (no node:assert); JSON plain data only, so key-ordered JSON equality is exact.
const assert=(v,m)=>{if(!v)throw Error(m||"P02F restationing check failed")};assert.equal=(a,b,m)=>assert(a===b,m||"P02F expected "+b+", got "+a);assert.deepEqual=(a,b,m)=>assert(JSON.stringify(a)===JSON.stringify(b),m||"P02F restationing changed protected data");
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
function project(base,manifest){
 assert.equal(base.schema,"EVS-P02E-input-v1");assert.equal(manifest.schema,"EVS-P02F-restationing-v1");
 const input=JSON.parse(JSON.stringify(base)),ds=new Map(input.depots.map(d=>[d.id,d])),gs=new Map(input.groups.map(g=>[g.id,g]));
 const original=new Map(input.depots.map(d=>[d.id,d.stock-60*sum(input.groups.filter(g=>g.owner===d.owner&&g.hex===d.hex),g=>g.dailySP)]));
 assert([...original.values()].every(n=>Number.isSafeInteger(n)&&n>=0));
 const seen=new Set();
 for(const m of manifest.moves){
  const g=gs.get(m.formation),a=ds.get(m.from),b=ds.get(m.to);
  assert(g&&a&&b&&!seen.has(g.id)&&a.id!==b.id&&g.owner===a.owner&&a.owner===b.owner&&g.hex===a.hex);
  assert(manifest.scope.includes(g.owner));assert.equal(g.dailySP*30,m.monthlyDemandSP);assert.equal(m.fromHex,a.hex);assert.equal(m.toHex,b.hex);
  seen.add(g.id);g.hex=b.hex;
 }
 for(const d of input.depots){
  const stock=original.get(d.id)+60*sum(input.groups.filter(g=>g.owner===d.owner&&g.hex===d.hex),g=>g.dailySP);
  assert(stock<=d.capacity,"restationing exceeds original depot capacity "+d.id);
  d.stock=stock;
 }
 assert.equal(sum(input.depots,d=>d.stock),sum(base.depots,d=>d.stock));
 assert.deepEqual(input.depots.map(({stock,...d})=>d),base.depots.map(({stock,...d})=>d));
 assert.deepEqual(input.groups.map(({hex,...g})=>g),base.groups.map(({hex,...g})=>g));
 return input;
}
function make(ledger,source){
 const base=JSON.parse(source("p02e_genesis_input.json")),manifest=JSON.parse(source("p02f_restationing.json"));
 const input=project(base,manifest),options=P02E.make(ledger,n=>n==="p02e_genesis_input.json"?JSON.stringify(input):source(n));
 options.openingVersion="p02f-v1";
 options.assumption+=" P02F: owner-approved whole-formation restationing within the same connected home territory; original local economic issue and capacity retained, unresolved shortages explicitly reported.";
 return options;
}
function opening(ledger,refs,source){return S.create(ledger,make(ledger,source))}
api={project,make,opening};

return api;
})();
globalThis.EVSModules["evs_opening_p02f_v2.cjs"] = (function(){
"use strict";
let api;
"use strict";
// Browser-linkable independent opening; P02F-v1 and P02E remain untouched.
const P02F=globalThis.EVSModules["evs_opening_p02f.cjs"],P02E=globalThis.EVSModules["evs_opening_p02e.cjs"],S=globalThis.EVSModules["strategic_campaign.cjs"];
const ok=(v,m)=>{if(!v)throw Error(m||"Invalid P02F-v2 projection")},cp=x=>JSON.parse(JSON.stringify(x)),sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0),equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function project(base,manifest){
 ok(base.schema==="EVS-P02E-input-v1"&&manifest.schema==="EVS-P02F-restationing-v2");const input=cp(base),by=new Map(base.groups.map(g=>[g.id,g])),depots=new Map(base.depots.map(d=>[d.id,d])),changed=new Map();
 const fixed=new Map(base.depots.map(d=>[d.id,d.stock-60*sum(base.groups.filter(g=>g.owner===d.owner&&g.hex===d.hex),g=>g.dailySP)]));
 for(const r of manifest.placements){
  const original=by.get(r.parent);ok(original&&!changed.has(r.parent)&&r.pieces.length>0&&manifest.scope.includes(original.owner),"bad parent "+r.parent);
  ok(r.pieces[0].id===original.id,"main package must retain parent identity");
  const parts=new Map(original.parts),seen=new Set();let daily=0,slots=0;
  for(const p of r.pieces){
   const d=depots.get(p.site);ok(d&&d.owner===original.owner&&p.parts.length>0,"bad receiving depot");
   for(const [i,n] of p.parts){ok(parts.has(i)&&parts.get(i)===n&&!seen.has(i),"whole source lot violated");seen.add(i)}
   ok(Number.isSafeInteger(p.dailySP)&&p.dailySP>0&&p.slots===sum(p.parts,x=>x[1])&&p.slots<=base.slotCap);
   daily+=p.dailySP;slots+=p.slots;
  }
  ok(seen.size===parts.size&&daily===original.dailySP&&slots===original.slots,"parent assets/rations changed");
  changed.set(r.parent,r.pieces.map(p=>({...original,id:p.id,hex:depots.get(p.site).hex,parts:p.parts,dailySP:p.dailySP,slots:p.slots,stock:60*p.dailySP,capacity:60*p.dailySP})));
 }
 input.groups=base.groups.flatMap(g=>changed.get(g.id)??[cp(g)]);ok(new Set(input.groups.map(g=>g.id)).size===input.groups.length,"duplicate group");
 for(const d of input.depots){
  const stock=fixed.get(d.id)+60*sum(input.groups.filter(g=>g.hex===d.hex&&g.owner===d.owner),g=>g.dailySP);
  ok(Number.isSafeInteger(stock)&&stock>=0);d.stock=stock;d.capacity=Math.max(d.capacity,stock);
 }
 const capacities=input.depots.filter(d=>d.capacity!==depots.get(d.id).capacity).map(d=>({site:d.id,oldCapacitySP:depots.get(d.id).capacity,newCapacitySP:d.capacity}));
 ok(equal(capacities,manifest.capacityChanges.map(({site,oldCapacitySP,newCapacitySP})=>({site,oldCapacitySP,newCapacitySP}))),"capacity manifest mismatch");
 ok(sum(base.depots,d=>d.stock)===sum(input.depots,d=>d.stock)&&sum(base.groups,g=>g.stock)===sum(input.groups,g=>g.stock),"stock created");
 ok(equal(base.depots.map(({stock,capacity,...d})=>d),input.depots.map(({stock,capacity,...d})=>d)),"site issue or identity changed");
 return input;
}
function make(ledger,source){
 const base=P02F.project(JSON.parse(source("p02e_genesis_input.json")),JSON.parse(source("p02f_restationing.json")));
 const input=project(base,JSON.parse(source("p02f_restationing_v2.json"))),options=P02E.make(ledger,n=>n==="p02e_genesis_input.json"?JSON.stringify(input):source(n));
 options.openingVersion="p02f-v2";
 options.assumption+=" P02F-v2: owner-approved local stationing, whole compatible-lot subdivision only where whole placement cannot meet local issue, exact necessary two-month depot storage; no added food or economy.";
 return options;
}
function opening(ledger,refs,source){return S.create(ledger,make(ledger,source))}
api={project,make,opening};

return api;
})();
globalThis.EVSModules["evs_opening_p02f_v3.cjs"] = (function(){
"use strict";
let api;
"use strict";
// P02F-v3 (owner decision 2026-12-21): the P02F-v2 opening plus free, empty starting depots where the 120
// controlled-POI screens had to build, so factions can field their armies within their own territory.
// No food, production or military SP is added; capacity only. P02F-v2 remains untouched.
const V2=globalThis.EVSModules["evs_opening_p02f_v2.cjs"],S=globalThis.EVSModules["strategic_campaign.cjs"];
const ok=(v,m)=>{if(!v)throw Error(m||"Invalid P02F-v3 depot manifest")};
function make(ledger,source){
 const options=V2.make(ledger,source),m=JSON.parse(source("p02f_depots_v3.json"));
 ok(m.schema==="EVS-P02F-depots-v3"&&m.base==="p02f-v2"&&Array.isArray(m.depots)&&m.depots.length>0,"wrong P02F-v3 manifest");
 const hexes=new Map(options.hexes.map(h=>[h.id,h])),ids=new Set(options.sites.map(d=>d.id)),taken=new Set(options.sites.map(d=>d.hex));
 for(const d of m.depots){
  const h=hexes.get(d.hex);ok(h&&h.owner===d.owner&&h.terrain!=="water"&&h.terrain!=="review","P02F-v3 depot outside its owner's land "+d.id);
  ok(!ids.has(d.id)&&!taken.has(d.hex)&&Number.isSafeInteger(d.capacitySP)&&d.capacitySP>0,"duplicate or invalid P02F-v3 depot "+d.id);
  ids.add(d.id);taken.add(d.hex);options.sites.push({id:d.id,owner:d.owner,hex:d.hex,recruitCap:0,fort:0,stock:0,capacity:d.capacitySP,production:0});
 }
 options.openingVersion="p02f-v3";
 options.assumption+=" P02F-v3: owner-approved (2026-12-21) free empty starting depots at "+m.depots.length+" own-territory hexes where the controlled-POI screens had to build; capacity only, no food or economy added.";
 return options;
}
function opening(ledger,refs,source){return S.create(ledger,make(ledger,source))}
api={make,opening};

return api;
})();
globalThis.EVSModules["evs_opening_p02f_v4.cjs"] = (function(){
"use strict";
let api;
"use strict";
// P02F-v4 (owner decision 2026-12-22): the P02F-v2 opening plus one free, empty starting depot (the only one the 120 POI
// screens still need once borders are settled), so each faction crosses its land with as few hubs as necessary.
// No food, production or military SP is added; capacity only. P02F-v2 and P02F-v3 remain untouched.
const V2=globalThis.EVSModules["evs_opening_p02f_v2.cjs"],S=globalThis.EVSModules["strategic_campaign.cjs"];
const ok=(v,m)=>{if(!v)throw Error(m||"Invalid P02F-v4 depot manifest")};
// Owner decision 2026-12-22: "resolve the border disputes, just have the boundaries established in the middle".
// Every unowned hex disputed between two claimants goes to the claimant whose held land is nearer (hex steps,
// measured from the land each held before settlement); exact ties alternate by hex parity. Held hexes keep their owner.
function settleBorders(hexes){
 const id=(q,r)=>q+","+r,byId=new Map(hexes.map(h=>[h.id,h])),dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]];
 const open=hexes.filter(h=>h.owner===null&&h.claimStatus==="disputed"&&h.claim&&h.alternateClaim&&h.claim!==h.alternateClaim);
 const names=[...new Set(open.flatMap(h=>[h.claim,h.alternateClaim]))],dist=new Map();
 for(const f of names){const d=new Map();let front=hexes.filter(h=>h.owner===f).map(h=>h.id);for(const x of front)d.set(x,0);
  for(let k=1;front.length;k++){const next=[];for(const x of front){const h=byId.get(x);for(const [a,b] of dirs){const y=id(h.q+a,h.r+b);if(byId.has(y)&&!d.has(y)){d.set(y,k);next.push(y)}}}front=next}
  dist.set(f,d)}
 for(const h of open){const a=dist.get(h.claim).get(h.id)??Infinity,b=dist.get(h.alternateClaim).get(h.id)??Infinity;
  ok(a<Infinity||b<Infinity,"disputed hex with no held claimant land "+h.id);
  const win=a<b?h.claim:b<a?h.alternateClaim:((h.q+h.r)%2===0?h.claim:h.alternateClaim),lose=win===h.claim?h.alternateClaim:h.claim;
  h.owner=win;h.claim=win;h.alternateClaim=lose;h.claimStatus="settled";h.evidence+="; border settled at the midline (owner decision 2026-12-22)"}
 return open.length;
}
function make(ledger,source){
 const options=V2.make(ledger,source),m=JSON.parse(source("p02f_depots_v4.json"));
 const settled=settleBorders(options.hexes);
 ok(m.schema==="EVS-P02F-depots-v4"&&m.base==="p02f-v2"&&Array.isArray(m.depots)&&m.depots.length>0,"wrong P02F-v4 manifest");
 const hexes=new Map(options.hexes.map(h=>[h.id,h])),ids=new Set(options.sites.map(d=>d.id)),taken=new Set(options.sites.map(d=>d.hex));
 for(const d of m.depots){
  const h=hexes.get(d.hex);ok(h&&h.owner===d.owner&&h.terrain!=="water"&&h.terrain!=="review","P02F-v4 depot outside its owner's land "+d.id);
  ok(!ids.has(d.id)&&!taken.has(d.hex)&&Number.isSafeInteger(d.capacitySP)&&d.capacitySP>0,"duplicate or invalid P02F-v4 depot "+d.id);
  ids.add(d.id);taken.add(d.hex);options.sites.push({id:d.id,owner:d.owner,hex:d.hex,recruitCap:0,fort:0,stock:0,capacity:d.capacitySP,production:0});
 }
 options.openingVersion="p02f-v4";
 options.assumption+=" P02F-v4 borders: owner decision (2026-12-22) settles every unowned disputed hex at the midline between its two claimants ("+settled+" hexes): each goes to the claimant whose held land is nearer, ties alternating; gameplay parameter, not a historical boundary.";
 options.assumption+=" P02F-v4: owner-approved (2026-12-22) free empty starting depots at "+m.depots.length+" own-territory hexes, the minimum the 120 controlled-POI screens need with construction off; capacity only, no food or economy added.";
 return options;
}
function opening(ledger,refs,source){return S.create(ledger,make(ledger,source))}
api={make,opening};

return api;
})();
globalThis.EVSModules["evs_opening_p02f_v5.cjs"] = (function(){
"use strict";
let api;
"use strict";
// P02F-v5 (2026-12-23): the P02F-v4 opening with each army's officers serving beside their own troops.
// The P02B formation packing placed whole role lots (captains, banner bearers, musicians) round-robin across a
// faction's armies, so about half of all role personnel opened in an army holding none, or fewer, of the men they
// lead (for example 114 Dunlending horse captains, with their 114 horses, in an army with no Dunlending riders).
// v5 re-apportions every role cohort placed in armies among the armies holding that cohort's ordinary troops, in
// proportion to those troops (largest remainder), and moves paired mounts with their riders. Faction totals, lots
// in garrisons and reserves, depots, borders and military accounts are unchanged; each army's carried food follows
// its new headcount and the total carried is unchanged. P02F-v4 and earlier openings remain untouched.
const V4=globalThis.EVSModules["evs_opening_p02f_v4.cjs"],U=globalThis.EVSModules["unified_roster.cjs"],S=globalThis.EVSModules["strategic_campaign.cjs"];
const ok=(v,m)=>{if(!v)throw Error(m||"Invalid P02F-v5 regrouping")},sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0);
// Split total among weights by largest remainder; ties go to the earlier entry.
function apportion(total,weights){
 const w=sum(weights,x=>x),raw=weights.map(x=>total*x/w),out=raw.map(Math.floor);let left=total-sum(out,x=>x);
 for(const i of raw.map((x,i)=>[x-Math.floor(x),i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).map(x=>x[1])){if(!left)break;out[i]++;left--}
 return out;
}
// Hand out a pool of [refIndex, quantity] pieces to groups in order, filling each group's target exactly.
function deal(pool,targets){
 const out=targets.map(()=>[]);let k=0,rest=pool.length?pool[0][1]:0;
 targets.forEach((t,g)=>{while(t>0){ok(k<pool.length,"role pool exhausted");const n=Math.min(t,rest);out[g].push([pool[k][0],n]);t-=n;rest-=n;if(!rest&&++k<pool.length)rest=pool[k][1]}});
 return out;
}
function regroup(options,ledger){
 const dep=options.roster.openingDeployment,refs=dep.refs,cohorts=new Map(U.partition(ledger,options.roster).map(c=>[c.id,c]));
 const C=i=>cohorts.get(refs[i][0]),dom=i=>refs[i][0]===dep.draft.stockId?"creature":C(i).domain,rules=options.rules,food={personnel:rules.personFood,creature:rules.creatureFood,hardware:rules.hardwareFood};
 const groups=dep.groups,meta=new Map(options.p02e.groups.map(g=>[g.id,g])),parts=groups.map(g=>g.parts.map(([i,n])=>[i,n]));
 const before=sum(groups,g=>meta.get(g.id).stock);let moved=0;
 const owners=[...new Set(groups.map(g=>g.owner))];
 for(const owner of owners){
  const ix=groups.map((g,k)=>k).filter(k=>groups[k].owner===owner);
  // Role cohorts follow their ordinary troops.
  const roles=new Map();
  for(const k of ix)for(const [i] of parts[k]){const c=C(i);if(c&&c.domain==="personnel"&&c.kind==="embedded")roles.set(c.id,c)}
  for(const r of roles.values()){
   const weights=ix.map(k=>sum(parts[k].filter(([i])=>{const c=C(i);return c&&c.kind==="ordinary"&&c.domain==="personnel"&&c.stockId===r.stockId}),x=>x[1]));
   if(!sum(weights,x=>x))continue;
   const pool=[];for(const k of ix)for(const p of parts[k])if(C(p[0])?.id===r.id)pool.push(p);
   const was=ix.map(k=>sum(parts[k].filter(([i])=>C(i)?.id===r.id),x=>x[1])),targets=apportion(sum(pool,x=>x[1]),weights),dealt=deal(pool,targets);
   moved+=sum(was.map((n,j)=>Math.max(0,n-targets[j])),x=>x);
   ix.forEach((k,j)=>{parts[k]=parts[k].filter(([i])=>C(i)?.id!==r.id).concat(dealt[j])});
  }
  // Paired mounts follow their riders: each army keeps exactly one mount per rider of the mount's profile.
  const pools=new Map();
  for(const k of ix)for(const [i] of parts[k]){const c=C(i);if(c&&c.kind==="pairedMount")pools.set(c.id,c)}
  for(const m of pools.values()){
   const riders=ix.map(k=>sum(parts[k].filter(([i])=>{const c=C(i);return c&&c.domain==="personnel"&&c.profile===m.mountProfile}),x=>x[1]));
   const pool=[];for(const k of ix)for(const p of parts[k])if(C(p[0])?.id===m.id)pool.push(p);
   ok(sum(pool,x=>x[1])===sum(riders,x=>x),"mounts do not match riders for "+owner+" "+m.mountProfile);
   const dealt=deal(pool,riders);ix.forEach((k,j)=>{parts[k]=parts[k].filter(([i])=>C(i)?.id!==m.id).concat(dealt[j])});
  }
  // Officers can push a full army past the formation slot cap. Send the same number of its own soldiers (a kind the
  // receiving army already fields if possible, never the last of a kind) to an army with room, same hex first.
  const cap=options.p02e.slotCap,size=k=>sum(parts[k],x=>x[1]),mounted=new Set();
  for(const k of ix)for(const [i] of parts[k]){const c=C(i);if(c&&c.kind==="pairedMount")mounted.add(c.mountProfile)}
  const troops=(k,st)=>parts[k].filter(([i])=>{const c=C(i);return c&&c.kind==="ordinary"&&c.domain==="personnel"&&c.stockId===st});
  const shift=(k,h,pick,n)=>{for(const p of parts[k].filter(pick)){const t=Math.min(n,p[1]);if(!t)continue;p[1]-=t;parts[h].push([p[0],t]);n-=t;if(!n)break}parts[k]=parts[k].filter(x=>x[1]>0);ok(!n,"regroup shift short")};
  for(const k of ix){
   const hex=meta.get(groups[k].id).hex,others=ix.filter(h=>h!==k).sort((a,b)=>(meta.get(groups[b].id).hex===hex)-(meta.get(groups[a].id).hex===hex)||a-b);
   // Foot first; riders only when nothing else fits, each taking their horse.
   for(const pass of ["same","foot","riders"])for(const h of others){
    const stocks=[...new Set(parts[k].map(([i])=>C(i)).filter(c=>c&&c.kind==="ordinary"&&c.domain==="personnel"&&(pass==="riders"||!mounted.has(c.profile))).map(c=>c.stockId))];
    for(const st of stocks){
     const excess=size(k)-cap,room=cap-size(h);if(excess<=0||room<=0||pass==="same"&&!troops(h,st).length)continue;
     const prof=C(troops(k,st)[0][0]).profile,w=mounted.has(prof)?2:1;
     const n=Math.min(Math.ceil(excess/w),Math.floor(room/w),sum(troops(k,st),x=>x[1])-1);if(n<=0)continue;moved+=n;
     shift(k,h,([i])=>{const c=C(i);return c&&c.kind==="ordinary"&&c.domain==="personnel"&&c.stockId===st},n);
     if(w===2)shift(k,h,([i])=>{const c=C(i);return c&&c.kind==="pairedMount"&&c.mountProfile===prof},n);
    }
   }
   ok(size(k)<=cap,"army over the formation slot cap "+groups[k].id);
  }
 }
 // Merge pieces of the same source lot, then restate slots, rations and carried food.
 groups.forEach((g,k)=>{
  const q=new Map();for(const [i,n] of parts[k])q.set(i,(q.get(i)??0)+n);
  g.parts=[...q].filter(([,n])=>n>0).sort((a,b)=>a[0]-b[0]);
  const m=meta.get(g.id);m.slots=sum(g.parts,x=>x[1]);m.dailySP=sum(g.parts,([i,n])=>n*food[dom(i)]);
  m.stock=m.capacity=60*m.dailySP;ok(m.slots>0&&m.slots<=options.p02e.slotCap,"army over the formation slot cap "+g.id);
 });
 ok(sum(groups,g=>meta.get(g.id).stock)===before,"carried food changed");
 return moved;
}
function make(ledger,source){
 const options=V4.make(ledger,source),moved=regroup(options,ledger);
 options.openingVersion="p02f-v5";
 options.assumption+=" P02F-v5: officers (captains, banner bearers, musicians) placed in armies are re-apportioned to the armies holding their own troops, in proportion ("+moved+" moved), with paired mounts following their riders; packing correction, no totals changed.";
 return options;
}
function opening(ledger,refs,source){return S.create(ledger,make(ledger,source))}
api={make,opening,regroup};

return api;
})();
globalThis.EVSModules["evs_opening_p02f_v6.cjs"] = (function(){
"use strict";
let api;
"use strict";
// P02F-v6 (2026-12-23, owner decision): the P02F-v5 opening with one grade for each troop type (troop_grades.cjs).
// Soldiers, places, depots, borders, food and military accounts are unchanged; only the grades differ.
const V5=globalThis.EVSModules["evs_opening_p02f_v5.cjs"],G=globalThis.EVSModules["troop_grades.cjs"],S=globalThis.EVSModules["strategic_campaign.cjs"];
function make(ledger,source){
 const options=V5.make(ledger,source);
 options.roster.grades=G.ONE_GRADE;options.openingVersion="p02f-v6";
 options.assumption+=" P02F-v6: one grade for each troop type, every faction (owner decision): guards, household retainers and knights veteran, militia and Wild Men levy, everyone else ordinary; a gameplay rating, no counts changed.";
 return options;
}
function opening(ledger,refs,source){return S.create(ledger,make(ledger,source))}
api={make,opening};

return api;
})();
globalThis.EVSModules["evs_opening_p02f_v7.cjs"] = (function(){
"use strict";
let api;
"use strict";
// P02F-v7 (2026-12-23, owner decision): the P02F-v6 opening with fortress storehouses that hold a year's food at most.
// Tacitus says that Agricola's forts were made safe against long sieges with a year's supplies (Agricola 22, "annuis
// copiis"). The garrison is the fortress's own troops there when the war begins (a gameplay reading). Only the room
// changes: the food in store, the harvest and everything else stay as they are, so a storehouse fills only from surplus.
const V6=globalThis.EVSModules["evs_opening_p02f_v6.cjs"],S=globalThis.EVSModules["strategic_campaign.cjs"];
const YEAR=12;
function make(ledger,source){
 const options=V6.make(ledger,source),before=S.create(ledger,options),days=YEAR*before.rules.monthDays;
 for(const d of options.sites)if(d.fort>0){
  const room=days*before.groups.filter(g=>g.hex===d.hex&&g.owner===d.owner).reduce((n,g)=>n+S.demand(before,g),0);
  if(room<d.stock||!room)throw Error("no garrison to size the storehouse of "+d.id);d.capacity=room}
 options.openingVersion="p02f-v7";
 options.assumption+=" P02F-v7: a fortress can store up to a year's food for the troops it starts with (owner decision, after Tacitus, Agricola 22); room only, no food added.";
 return options;
}
function opening(ledger,refs,source){return S.create(ledger,make(ledger,source))}
api={make,opening,YEAR};

return api;
})();
globalThis.EVSModules["evs_opening_p02f_v8.cjs"] = (function(){
"use strict";
let api;
"use strict";
// P02F-v8 (2026-12-24, owner decision): the P02F-v7 opening with the Númenórean relief at the 26,133 people its
// population and rate give, as every other people already is (relief_size.cjs has the calculation). Two thirds still
// land by Mithlond and one third by Lond Daer in March 1700. Nothing else changes.
const V7=globalThis.EVSModules["evs_opening_p02f_v7.cjs"],R=globalThis.EVSModules["relief_size.cjs"],S=globalThis.EVSModules["strategic_campaign.cjs"],U=globalThis.EVSModules["unified_roster.cjs"];
const NORTH="relief-north",SOUTH="relief-south";
function make(ledger,source){
 const options=V7.make(ledger,source),d=options.roster.openingDeployment,rule=R.RULES[R.FULL],people=rule.people;
 options.roster.relief=R.FULL;options.openingVersion="p02f-v8";
 const quantity=new Map(U.partition(ledger,options.roster).filter(c=>c.faction===R.RELIEF).map(c=>[c.id,c])),place=new Map();
 for(const r of d.reserves)if(r.owner===R.RELIEF)for(const part of r.parts)place.set(part[0],{site:r.site,part});
 const halves=new Map();for(const i of place.keys()){const id=d.refs[i][0];halves.set(id,[...(halves.get(id)??[]),i])}
 for(const [id,refs] of halves){
  // A third goes south, rounded down; an engine's crew goes with it.
  const c=quantity.get(id),all=c?.quantity,per=c?.kind==="crew"?rule.crew[c.profile]:1,south=refs.length>1?Math.floor(all/per/3)*per:place.get(refs[0]).site===SOUTH?all:0;if(!all||refs.length>2)throw Error("relief stock without a landing "+id);
  for(const i of refs){const at=place.get(i),n=at.site===SOUTH?south:at.site===NORTH?all-south:0;if(!n)throw Error("relief stock without a landing "+id);d.refs[i][2]=n;at.part[1]=n}}
 // The landing places can muster and feed the larger force: 60 days of its food, as before.
 for(const x of options.sites)if(x.id===NORTH||x.id===SOUTH){x.recruitCap=people;x.capacity=people*60}
 options.assumption+=" P02F-v8: the relief of 1700 numbers 26,133, by the same calculation as the other peoples (owner decision); conditional, Tolkien gives no number.";
 return options;
}
function opening(ledger,refs,source){return S.create(ledger,make(ledger,source))}
api={make,opening};

return api;
})();
globalThis.EVSModules["evs_opening_p02f_v9.cjs"] = (function(){
"use strict";
let api;
"use strict";
// P02F-v9 (2026-12-24, owner decisions): the P02F-v8 opening with two changes.
// Only Lindon and Eregion are at war with Mordor in March 1693. Khazad-dûm and the mainland Númenóreans keep their
// alliance with the Elves and are at peace with Mordor until the ordinary proposal "join a war" calls them in. The
// relief of 1700 is still at war when it lands.
// Erebor belongs to the Longbeards of the Iron Hills, without a town, and they have the soldiers and the food that the
// two hexes give by the project's own rates (dwarf_size.cjs).
const V8=globalThis.EVSModules["evs_opening_p02f_v8.cjs"],D=globalThis.EVSModules["dwarf_size.cjs"],S=globalThis.EVSModules["strategic_campaign.cjs"],U=globalThis.EVSModules["unified_roster.cjs"];
const CALLED=["Khazad-dûm","Mainland Númenóreans"],LAND=["136,-41","137,-42"],BEFORE="Northmen";
// Food a month: what the land gives the Dwarves, and what the Northmen's nearest depot loses.
const FOOD={"home-15":9174,"p02c-139,-39":-396},DAYS=60;
function erebor(ledger,options){
 for(const id of LAND){const h=options.hexes.find(h=>h.id===id);if(h?.owner!==BEFORE)throw Error("Erebor has changed hands: "+id);h.owner=h.claim=D.OWNER;h.evidence+="; Longbeard land from at least the early Second Age (The Peoples of Middle-earth, Of Dwarves and Men); no town"}
 options.roster.dwarves=D.EREBOR;const people=D.RULES[D.EREBOR].people,d=options.roster.openingDeployment;
 const quantity=new Map(U.partition(ledger,options.roster).filter(c=>c.faction===D.OWNER).map(c=>[c.id,c.quantity])),parts=[...d.groups,...d.reserves].flatMap(x=>x.parts);
 const mine=d.refs.map((r,i)=>[r,i]).filter(([r])=>r[1]===D.OWNER),known=new Set(mine.map(([r])=>r[0])),spare=[...quantity.keys()].filter(id=>!known.has(id));
 // The grades are shared out again over the larger stocks, so an officer can move from one grade to the other.
 for(const [r,i] of mine){const at=parts.filter(p=>p[0]===i);if(at.length!==1||at[0][1]!==r[2])throw Error("unexpected Iron Hills deployment "+r[0]);
  if(!quantity.has(r[0]))r[0]=spare.shift();const n=quantity.get(r[0]);if(!n)throw Error("Iron Hills troops have changed");r[2]=at[0][1]=n;quantity.delete(r[0])}
 if(quantity.size)throw Error("Iron Hills troops without a place");
 for(const [id,change] of Object.entries(FOOD)){const x=options.sites.find(x=>x.id===id);x.production+=change;x.capacity+=change;options.p02e.accounts.find(a=>a.site===id).monthlySP+=change;
  if(x.owner!==D.OWNER)continue;
  const more=people-x.recruitCap,g=options.p02e.groups.find(g=>g.owner===D.OWNER);x.recruitCap=x.referenceReserve=people;g.slots+=more;g.dailySP+=more*options.rules.personFood;
  for(const y of [x,g]){y.stock+=more*DAYS;y.capacity+=more*DAYS}}
}
function make(ledger,source){
 const options=V8.make(ledger,source),at=x=>x.kind==="hostile"&&[x.a,x.b].includes("Mordor")&&CALLED.some(f=>[x.a,x.b].includes(f));
 if(options.relations.filter(at).length!==CALLED.length)throw Error("the wars of the P02F-v8 opening have changed");
 options.relations=options.relations.filter(x=>!at(x));erebor(ledger,options);options.openingVersion="p02f-v9";
 options.assumption+=" P02F-v9: Khazad-dûm and the mainland Númenóreans begin at peace with Mordor, as allies of the Elves who can be called in; Erebor belongs to the Iron Hills Dwarves, who number 5,784 with it (owner decisions).";
 return options;
}
function opening(ledger,refs,source){return S.create(ledger,make(ledger,source))}
api={make,opening};

return api;
})();
