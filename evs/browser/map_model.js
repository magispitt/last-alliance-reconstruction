/* EVS v57a — read-only strategic presentation model. No parallel game state. */
(function(root){
"use strict";
const SQ=Math.sqrt(3), modes=["terrain","political","diplomatic","military","economic","logistics"];
const terrain={water:"#4c8ca3",open:"#d9e6a4",forest:"#638c55",hills:"#b7b08b",mountain:"#8b7f72",wetland:"#7ea79b",tundra:"#d9e2d5",desolation:"#9b9078",desert:"#dcc18a",review:"#b4a5a0",outside:"#4c8ca3"};
// Display-only repair of place names whose accented letters were lost (U+FFFD) in the archived hydrography source.
const placeNames={"Amon D\ufffdn": "Amon D\u00een", "Ann\ufffdminas": "Ann\u00faminas", "An\ufffdrien": "An\u00f3rien", "Barad-d\ufffdr": "Barad-d\u00fbr", "Carn D\ufffdm": "Carn D\u00fbm", "Dr\ufffdwaith Iaur": "Dr\u00fawaith Iaur", "Haudh-in-Gwan\ufffdr": "Haudh-in-Gwan\u00fbr", "Khazad D\ufffdm": "Khazad-d\u00fbm", "L\ufffdrien": "L\u00f3rien", "Nan Curun\ufffdr": "Nan Curun\u00edr", "Tiauar-in-Dr\ufffdedain": "Tiauar-in-Dr\u00faedain", "Ud\ufffdn": "Ud\u00fbn"};
// When each name on the map came into use, so that the map can show the names of the campaign's own year.
// Every step is [first year, name from then on, source]; without a name it is the register's own. null: older than
// any year the sources give. Years count on from the Second Age, which ended in 3441: T.A. 1 is 3442. "c." marks a
// year the source gives only roughly, or one read from the event the name depends on. A place that is not listed has
// no date in the sources used here and is always shown. Checked on 2026-12-24 against the passages quoted by Tolkien
// Gateway, not against the printed books. LotR = The Lord of the Rings, UT = Unfinished Tales, PM = The Peoples of
// Middle-earth, VT = Vinyar Tengwar.
const TA=y=>3441+y,B="LotR, Appendix B",A="LotR, Appendix A",F="LotR, Appendix F",CE="UT, Cirion and Eorl",GC="UT, Galadriel and Celeborn",GF="UT, The Disaster of the Gladden Fields";
const DATED={
 "Khazad-dûm":[[null,,"The Silmarillion, Of the Sindar"],[TA(1981),"Moria",B+", c."]],"Bree":[[null,,"LotR, At the Sign of the Prancing Pony"]],
 "Edhellond":[[null,,GC]],"Tharbad":[[null,,GC]],"Umbar":[[null,,F]],"Erech":[[null,,F]],"Eilenach":[[null,,"VT 42"]],"Min-Rimmon":[[null,,F]],
 "Mithlond":[[1,,B]],"Grey Havens":[[1,,B]],"Eregion":[[750,,B+", c."]],"Ost-in-Edhil":[[750,,GC+", c."]],
 "Lond Daer":[[800,"Vinyalondë","UT, Aldarion and Erendis, c."],[2350,,GC+", c."]],
 "Mordor":[[1000,,B+", c."]],"Morannon Gate":[[1000,,"LotR, The Black Gate is Closed, c."]],"Barad-dûr":[[1600,,B]],
 "Rivendell":[[1697,,B]],"Old Forest":[[1701,,"UT, Aldarion and Erendis, c."]],"Pelargir":[[2350,,B]],
 "Annúminas":[[3320,,"PM, The Tale of Years of the Second Age"]],"Fornost Erain":[[3320,,B+", c."]],"Osgiliath":[[3320,,B+", c."]],
 "Minas Ithil":[[3320,,B+", c."],[TA(2002),"Minas Morgul",B+", c."]],"Minas Tirith":[[3320,"Minas Anor",B+", c."],[TA(2002),,"LotR, Minas Tirith, c."]],
 "Anórien":[[3320,,CE+", c."]],"Isengard":[[3320,,B+", c."]],"Dor-en-Ernil":[[3320,,CE+", c."]],"Emyn Arnen":[[3320,,"VT 42, c."]],
 "Mt Doom":[[null,"Orodruin",B],[3429,,A]],"Dagorlad":[[3434,,B+", c."]],"Dead Marshes":[[3434,,"LotR, The Passage of the Marshes, c."]],
 "Cirith Ungol":[[null,"Cirith Dúath",GF],[TA(1),,GF+", c."]],"Cerin Amroth":[[TA(1),,GC+", c."]],"Durthang":[[TA(1),,"LotR, The Land of Shadow, c."]],
 "Harondor":[[TA(830),,A+", c."]],"Arthedain":[[TA(861),,B]],"Cardolan":[[TA(861),,B]],"Rhudaur":[[TA(861),,B]],"Trollsahws":[[TA(861),,"PM, The Heirs of Elendil, c."]],
 "Emyn-nu-Fuin":[[null,"Emyn Duir",GF],[TA(1000),,GF+", c."]],"Rhosgobel":[[TA(1000),,B+", c."]],
 "Mirkwood":[[null,"Greenwood the Great",B],[TA(1050),,B+", c."],[TA(3019),"Eryn Lasgalen",B]],"Halls of the Elven King":[[TA(1050),,GC+", c."]],
 "Dol Guldur":[[null,"Amon Lanc",GF],[TA(1100),,B+", c."]],"Argonath":[[TA(1248),,A+", c."]],
 "Angmar":[[TA(1300),,B+", c."]],"Carn Dûm":[[TA(1300),,B+", c."]],"Shire":[[TA(1601),,B]],
 "Buhr Fram":[[TA(1977),,CE+", c."]],"Dol Amroth":[[TA(1981),,GC+", c."]],
 "Lórien":[[null,"Lórinand",GC],[TA(1981),,GC+", c."]],"Caras Galadhon":[[TA(1981),,GC+", c."]],
 "Goblin Gate":[[TA(2480),,B+", c."]],"Rohan":[[TA(2510),,B]],"Dunland":[[TA(2510),,F+", c."]],
 "Firien Wood":[[null,"Eryn Fuir","VT 42"],[TA(2510),,"VT 42, c."]],
 "Halifirien":[[null,"Eilenaer",CE],[TA(2),"Amon Anwar",CE+", c."],[TA(2510),,CE+", c."]],
 "Edoras":[[TA(2569),,B+", c."]],"Dale":[[TA(2590),,B+", c."]],
 "Helm's Deep":[[TA(2759),,A+", c."]],"Nan Curunír":[[TA(2759),,A+", c."]],"The Greenway":[[TA(2759),,"LotR, At the Sign of the Prancing Pony, c."]],
 "Haudh-in-Gwanûr":[[TA(2885),,B]],"Henneth Arnen":[[TA(2901),,B]],"Carrock":[[TA(2941),,"The Hobbit, Queer Lodgings, c."]]
};
// The villages are at most as old as the Shire; no text gives their own years.
for(const name of ["The Hill","The Stockbrook","The Marish","Overbourne Marshes","Rushock Bog","Bindbale Wood","Girdley Island","Bridge Fields","Michel Delving","Oatbarton","Hobbiton","Sackville","Greenfields","Whitfurrows","Waterbury","Bywater","Overhill","BrackenBorings","Little Delving","Frogmorton","Nobottle","NeedleHole","Scary","Stock","Tuckborough","Gamwich","Greenholm","Hardbottle","Rushey","Willowbottom","Pincup","Waymeet","Whitwell","Tookbank","Longbottom","Tighfield","Long Cleeve"])DATED[name]=[[TA(1601),,B+", c."]];
for(const name of ["Bucklebury","The High Hay","Haysend","Newbury"])DATED[name]=[[TA(2340),,B+", c."]];
// What became of places and realms in canon: [year, what happened, source]. A ruin keeps its name on the map, as on
// Tolkien's own; a campaign that starts after the year can read here that the place is empty.
const ENDS={
 "Eregion":[[1697,"laid waste",B]],"Ost-in-Edhil":[[1697,"destroyed",B]],
 "Barad-dûr":[[3441,"levelled",B],[TA(2951),"rebuilt",B],[TA(3019),"destroyed",B]],
 "Annúminas":[[TA(861),"deserted by then","PM, The Tale of Years of the Third Age"]],
 "Cardolan":[[TA(1409),"overrun by Angmar",A],[TA(1636),"emptied by the Great Plague",B]],"Rhudaur":[[TA(1409),"held by Angmar",A]],
 "Arthedain":[[TA(1974),"ended",B]],"Fornost Erain":[[TA(1974),"taken by Angmar",B]],"Angmar":[[TA(1975),"ended",B]],
 "Khazad-dûm":[[TA(1981),"abandoned",B]],"Edhellond":[[TA(1981),"deserted",GC]],"Minas Ithil":[[TA(2002),"taken by the Nazgûl",B]],
 "Osgiliath":[[TA(2475),"ruined",B]],"Buhr Fram":[[TA(2510),"abandoned",B+", c."]],"Dale":[[TA(2770),"destroyed",B],[TA(2944),"rebuilt",B]],
 "Tharbad":[[TA(2912),"ruined and deserted",B]],"Esgaroth":[[TA(2941),"burnt by Smaug, then rebuilt",B]],"Dol Guldur":[[TA(3019),"destroyed",B]]
};
const absolute=c=>c.year+(c.era==="T.A."?3441:0),inWords=y=>y>3441?"T.A. "+(y-3441):"S.A. "+y;
// The name a place bore in a year; null when it had none yet.
function nameIn(name,year){const steps=DATED[name];if(!steps)return name;const at=steps.filter(([from])=>from===null||from<=year).at(-1);return at?at[1]??name:null}
const cite=source=>" ("+source.replace(/, c\.$/,"")+")",about=source=>source.endsWith(", c.")?"about ":"";
// Where the date of a place's name comes from, for the search list.
function nameDate(name){
 const place=DATED[name]?name:Object.keys(DATED).find(k=>DATED[k].some(x=>x[1]===name)),step=place&&DATED[place].find(x=>(x[1]??place)===name),ends=ENDS[place??name]??[];
 return [!step?"no date known for this name":step[0]===null?"an older name, year unknown"+cite(step[2]):"name from "+about(step[2])+inWords(step[0])+cite(step[2]),
  ...ends.map(([y,what,source],i)=>(i?"":"in canon ")+what+" "+about(source)+inWords(y)+cite(source))].join("; ")
}
let chosen=null;const pointsMemo=new Map(),LAST=TA(3021);
// The map shows the names of the campaign's own year, or of another year the player asks for: null goes back.
function namesOf(year){chosen=year}
// "S.A. 3429", "TA 3018" or "3018 t.a."; a bare number is a year of the Second Age. Null when it is no such year.
function readYear(text){
 const m=/^(?:([st])\.? ?a\.?)? ?(\d{1,4}) ?(?:([st])\.? ?a\.?)?$/i.exec(text.trim());if(!m||m[1]&&m[3])return null;
 const n=Number(m[2]),third=(m[1]??m[3]??"s").toLowerCase()==="t",year=third?TA(n):n;return n>=1&&(third?year<=LAST:n<=3441)?year:null
}
function places(year){
 const all=referenceData().hydro?.points??[];
 if(!pointsMemo.has(year))pointsMemo.set(year,all.map(([name,...x])=>[nameIn(name,year),...x]).filter(x=>x[0]!==null));return pointsMemo.get(year)
}
// The named places of a campaign at its present date, [name, q, r, status], as the map shows them.
const yearOf=s=>absolute(root.EVS.context().S.calendar(s)),namesYear=s=>chosen??yearOf(s),placesNow=s=>places(namesYear(s));
let recovered=null,hydro=null;
function referenceData(){
 if(!recovered&&root.EVS){const source=root.EVS.context().source;recovered=JSON.parse(source("v63a_recovered_map.json"));hydro=JSON.parse(source("v63a_recovered_hydrography.json"));const named=hydro.points.map(([n,...x])=>[placeNames[n]??n,...x]),goals=new Set(named.filter(x=>x[3]==="campaign_objective").map(x=>x[0]));hydro.points=named.filter(x=>x[3]==="campaign_objective"||!goals.has(x[0]))}
 return {recovered,hydro}
}
const aliases={"Lórinand":"Lorinand","Rhûn":"Rhun","Mainland Númenóreans":"Mainland Numenoreans","Native peoples of future Umbar":"Native coastal Men of future Umbar","Hostile Mountain Men":"White Mountains and Calenardhon","Khazad-dûm":"Longbeard Dwarves","Northern Longbeards":"Longbeard Dwarves","Iron Hills":"Longbeard Dwarves","Northern mountain Orcs":"Northern Orcs","Iron Hills Orcs":"Northern Orcs","Bruinen valley local inhabitants":"Native Eriador Men","Dunlending ancestors":"Men of Minhiriath and Enedwaith","Men of Eryn Vorn":"Men of Minhiriath and Enedwaith","Central Anduin frontier Men":"Native Men of the Southern Westlands","Harondor Men":"Native Men of the Southern Westlands","Lower Anduin Men":"Native Men of the Southern Westlands","Men of Anórien and Ithilien":"Native Men of the Southern Westlands","Western coastal Men":"Native Men of the Southern Westlands"};
const shortName={"Forodwaith":"Forodwaith","Native Eriador Men":"Eriador peoples","Men of Minhiriath and Enedwaith":"Minhiriath / Enedwaith","Native Men of the Southern Westlands":"Southern Westlands","Druedain":"Drúedain","Entwives of the gardens and Dagorlad":"Entwives’ gardens","Native coastal Men of future Umbar":"Umbar peoples","Mainland Numenoreans":"Númenórean colony","White Mountains and Calenardhon":"Hostile Mountain Men","Fangorn Ents":"Fangorn","Rhun":"Rhûn","Lorinand":"Lórinand","Men of Anórien and Ithilien":"Anórien","Native peoples of future Umbar":"Umbar peoples","Bruinen valley local inhabitants":"Bruinen valley","Central Anduin frontier Men":"Central Anduin","Dunlending ancestors":"Dunlendings","Blue Mountains Dwarves":"Blue Mountains","Lower Anduin Men":"Lower Anduin","Western coastal Men":"Western coast","Mainland Númenóreans":"Númenórean colony","Hostile Mountain Men":"Mountain Men","Men of Eryn Vorn":"Eryn Vorn","Harondor Men":"Harondor","Calenardhon allies":"Calenardhon"};
const dip={own:"#3c8c90",allied:"#6b9a77",hostile:"#b76055",neutral:"#b9b4a5",friendly:"#8daa91",unfriendly:"#bf9474",unassigned:"#777b78"};
const labels={terrain:"Terrain",political:"Realms",diplomatic:"Relations",military:"Armies",economic:"Production",logistics:"Supply"};
const fmt=n=>Number(n??0).toLocaleString("en-US"), bound=(n,a,b)=>Math.max(a,Math.min(b,n));
const point=(q,r)=>({x:1.5*q,y:SQ*(r+q/2)});
function axial(x,y){
 const q=2*x/3,r=y/SQ-q/2,s=-q-r;let a=Math.round(q),b=Math.round(r),c=Math.round(s);
 const dq=Math.abs(a-q),dr=Math.abs(b-r),ds=Math.abs(c-s);
 if(dq>dr&&dq>ds)a=-b-c;else if(dr>ds)b=-a-c;
 return {q:a,r:b,id:a+","+b}
}
function factionColor(name){
 if(name==null)return "#e6e4df";
 if(name==="Near Harad")return "#c99b4d";if(name==="Far Harad")return "#b3843f";
 const palette=referenceData().recovered?.palette,c=palette?.[aliases[name]??name];if(c)return c;
 let h=2166136261;for(let i=0;i<name.length;i++){h^=name.charCodeAt(i);h=Math.imul(h,16777619)}
 return "hsl("+((h>>>0)%360)+" "+(34+((h>>>8)%21))+"% "+(42+((h>>>16)%19))+"%)";
}
// Display names use source roster references, without changing physical IDs.
let troopRefs=null;
function troopName(c){
 if(!c)return "Unknown asset";
 if(!troopRefs){troopRefs=new Map();for(const r of root.EVS.context().refs){let k=JSON.stringify([r.faction,r.pool]),a=troopRefs.get(k)??[];a.push(r);troopRefs.set(k,a)}}
 const pool=c.sourceRolePool??c.profile??"",refs=troopRefs.get(JSON.stringify([c.faction,pool]))??[];
 const parent=refs.find(r=>r.system==="SBG"&&r.role&&!/captain|banner|musician|taskmaster|stormcaller|shaman|champion|scribe|dragon knight|fixed host/i.test(r.role))?.role??refs.find(r=>r.system==="WotR")?.profile??pool??c.kind;
 const label=c.label??c.profile??c.kind??"Asset",suffix=(pool?" ["+pool+"]":"")+(c.code?" · "+c.code:"");
 if(label==="ordinary remainder")return (parent||"Ordinary personnel").replace(/^Released /,"")+suffix;
 if(c.domain==="creature"&&c.kind==="pairedMount")return "Mounts for "+parent+suffix;
 if(c.roleStockId)return label+" — "+parent+suffix;
 return label+(pool&&label!==pool?" ["+pool+"]":"")+(c.code?" · "+c.code:"");
}
function groupBy(a,key){const m=new Map();for(const x of a){let k=key(x);if(!m.has(k))m.set(k,[]);m.get(k).push(x)}return m}
// Army supply status for display (map rings, inspector, alerts). DISPLAY ONLY: it reads
// the current engine state and the logistics month-end forecast and never changes food.
// This is the single seam to replace when the supply rules are redesigned.
// level: "out" = projected short of food at month end (or already short),
//        "low" = no friendly depot here and under two months of carried food,
//        "ok"  = fed from a friendly co-located depot or two+ months carried,
//        "none" = no ration demand.
const SUPPLY_COLORS={ok:"#5fd08a",low:"#f0b847",out:"#ff5a4a",none:"#9aa3a3",unknown:"#9aa3a3"};
function armySupply(w,S,relation){
 const s=w.state,month=s.rules.monthDays,out=new Map(),contacts=new Set(S.contacts(s).map(c=>c.hex)),sieges=new Set(s.sieges.filter(z=>z.status==="active").map(z=>s.sites.find(d=>d.id===z.site)?.hex));let risk=null;
 try{if(root.EVSLogistics?.projectedRisk)risk=new Map(root.EVSLogistics.projectedRisk(w,s.groups.map(g=>g.id)).map(r=>[r.id,r.gap]))}catch{risk=null}
 for(const g of s.groups){
  const daily=S.demand(s,g),carried=daily?Math.floor(g.stock/daily):null;
  // Match automatic month-end draws: supply-only neutral permissions enable explicit loads, not automatic allied draws.
  const depot=s.sites.find(d=>d.hex===g.hex&&["own","allied"].includes(relation(g.owner,d.owner))&&(!sieges.has(d.hex)||g.owner===d.owner||s.sieges.some(z=>z.site===d.id&&z.status==="active"&&z.groups?.includes(g.id)&&relation(g.owner,z.attacker)==="hostile"))&&(!contacts.has(g.hex)||sieges.has(d.hex)));
  const gap=risk?risk.get(g.id)??0:null;
  let train=null;const name=depot?(depot.name??depot.id):null,depotDays=depot&&daily?Math.floor(depot.stock/daily):null;
  let level,label;
  if(!daily){level="none";label="Needs no food"}
  else if(gap===null){level="unknown";label="Supply forecast unavailable; "+fmt(carried)+" days carried"}
  else if(gap>0){level="out";label="Short of food at month end: "+fmt(gap)+" food missing"+(depot?" even after drawing on "+name:"")}
  else if(depot){level="ok";label="Fed from "+name+" ("+fmt(depot.stock)+" shared stock units, "+fmt(carried)+" days carried; forecast)"}
  else if(s.trains&&!contacts.has(g.hex)&&S.trainSources&&(train=S.trainSources(s,g)[0])){const d=s.sites.find(x=>x.id===train.site);level="ok";label="Supply train from "+(d?.name??train.site)+" ("+Math.round(train.hexes*s.trains.metresPerHex/1000)+" km, "+(Math.round(s.trains.lossPermillePer100km*train.hexes*s.trains.metresPerHex/100000)/10)+"% eaten by the train); "+fmt(carried)+" days carried kept in reserve (forecast)"}
  else if(carried<2*month){level="low";label=fmt(carried)+" days of food carried, no friendly depot here"}
  else{level="ok";label=fmt(carried)+" days of food carried"}
  out.set(g.id,{level,label,color:SUPPLY_COLORS[level],daily,carried,depot:name,depotDays,gap})
 }
 return out
}
function make(w,S){
 const s=w.state,hexes=new Map(s.hexes.map(h=>[h.id,{...h,...point(h.q,h.r)}])),sites=new Map(s.sites.map(d=>[d.id,d])),groups=new Map(s.groups.map(g=>[g.id,g])),cohorts=new Map(s.roster.cohorts.map(c=>[c.id,c])),byPlace=groupBy(s.roster.lots,l=>l.place),sitesAt=groupBy(s.sites,x=>x.hex),groupsAt=groupBy(s.groups,x=>x.hex);
 const openingOwners=new Map((s.genesis.hexes??[]).map(h=>[h.id,h.owner])),openingSites=new Map((s.genesis.sites??[]).map(d=>[d.id,d.owner]));
 const changed=new Set(s.hexes.filter(h=>openingOwners.has(h.id)&&openingOwners.get(h.id)!==h.owner).map(h=>h.id));
 const owners=new Map();for(const h of s.hexes)if(h.owner!=null)owners.set(h.owner,(owners.get(h.owner)??0)+1);
 const rel=new Map();for(const r of s.relations){rel.set(JSON.stringify([r.a,r.b]),r.kind);rel.set(JSON.stringify([r.b,r.a]),r.kind)}
 const relation=(a,b)=>b==null?"unassigned":a===b?"own":rel.get(JSON.stringify([a,b]))??"neutral";
 const goodwill=root.EVS?.module("./diplomacy.cjs").view(s);
 const diplomaticColor=(a,b)=>{let r=relation(a,b);if(r!=="neutral")return r;let n=goodwill?.attitude(a,b)??0;return n>0?"friendly":n<0?"unfriendly":"neutral"};
 const permissions=new Map(s.permissions.map(p=>[JSON.stringify([p.actor,p.owner]),p]));
 const stats=new Map();
 function tally(place){
  if(stats.has(place))return stats.get(place);
  const a={ready:0,inactive:0,personnel:0,readyPersonnel:0,creatures:0,hardware:0,dailyDemand:0,byStatus:{},lots:[]};
  for(const l of byPlace.get(place)??[]){
   const c=cohorts.get(l.cohortId);if(!c)continue;
   const n=l.quantity;a.byStatus[l.status]=(a.byStatus[l.status]??0)+n;
   if(l.status==="ready"){a.ready+=n;if(c.domain==="personnel")a.readyPersonnel+=n}
   if(l.status==="inactive")a.inactive+=n;
   if(!["inactive","dead","destroyed","missing","unassessed"].includes(l.status)){
    if(c.domain==="personnel"){a.personnel+=n;a.dailyDemand+=n*s.rules.personFood}
    if(c.domain==="creature"){a.creatures+=n;a.dailyDemand+=n*s.rules.creatureFood}
    if(c.domain==="hardware"){a.hardware+=n;a.dailyDemand+=n*s.rules.hardwareFood}
   }
   a.lots.push({id:l.id,owner:l.owner,status:l.status,quantity:n,label:troopName(c),profile:c.profile??"",code:c.code??"",domain:c.domain,kind:c.kind});
  }
  stats.set(place,a);return a
 }
 const restored=["v42-restored-v63a","v42-restored-v63b","v42-restored-v64a"].includes(s.genesis.geographyRevision);
 const {recovered,hydro:register}=referenceData(),calendar=S.calendar(s),hydro=register&&{...register,points:placesNow(s)};
 const xy=[...hexes.values()].filter(h=>h.terrain!=="outside"),xs=xy.map(h=>h.x),ys=xy.map(h=>h.y);
 const bounds={minX:Math.min(...xs)-1,maxX:Math.max(...xs)+1,minY:Math.min(...ys)-SQ/2,maxY:Math.max(...ys)+SQ/2};
 const factionIndex=new Map(s.factions.map(f=>[f,{name:f,hexes:owners.get(f)??0,sites:[],groups:[],ready:0,inactive:0}]));
 for(const d of s.sites)factionIndex.get(d.owner)?.sites.push(d);
 for(const g of s.groups)factionIndex.get(g.owner)?.groups.push(g);
 for(const l of s.roster.lots){let f=factionIndex.get(l.owner),c=cohorts.get(l.cohortId);if(f&&c?.domain==="personnel"){if(l.status==="ready")f.ready+=l.quantity;if(l.status==="inactive")f.inactive+=l.quantity}}
 const contacts=new Set(S.waiting(s).map(c=>c.hex));
 let supplyMemo=null;const supply=()=>supplyMemo??=armySupply(w,S,relation);
 const battles=new Set((s.engagements??[]).filter(b=>b.status==="reserved").map(b=>b.hex));
 let nameMemo=null,placeMemo=null;
 const armyName=id=>(nameMemo??=armyNames(s)).get(id)??id,placeName=hex=>(placeMemo??=hexNames(s,restored?hydro.points:[])).get(hex)??((h=>h?.owner?shortName[h.owner]??h.owner:"unowned land")(hexes.get(hex))+" "+hex);
 return {armyName,placeName,siteName:d=>placeName(d.hex),s,restored,mapData:restored?recovered:null,hydro:restored?hydro:null,hexes,sites,groups,cohorts,sitesAt,groupsAt,owners,openingOwners,openingSites,changed,factionIndex,relation,diplomaticColor,permissions,tally,bounds,contacts,battles,armySupply:id=>supply().get(id),calendar}
}
// Display names only; orders, saves and records keep the engine IDs. Numbers follow the opening order of a
// faction's formations, then creation order, and count merged or disbanded ones, so a name never shifts.
function armyNames(s){
 const made=[],gone=new Map(),natural=(a,b)=>a.localeCompare(b,"en",{numeric:true}),owner=new Map(s.groups.map(g=>[g.id,g.owner])),site=new Map(s.sites.map(d=>[d.id,d.owner]));
 const joined=new Set();
 for(const e of s.events){if(e.kind==="merge")joined.add(e.group);if(e.kind==="split"){if(!joined.has(e.newGroup))made.push(e.newGroup)}else if(["form","garrison","remobilize-package"].includes(e.kind)&&e.group)made.push(e.group);else if(["merge","disband","demobilize"].includes(e.kind)&&e.group&&!owner.has(e.group))gone.set(e.group,e)}
 const ownerOf=(id,depth=0)=>{if(owner.has(id))return owner.get(id);const e=gone.get(id);return !e||depth>50?null:e.into?ownerOf(e.into,depth+1):site.get(e.site)??null};
 const born=new Set(made),all=[...[...new Set([...owner.keys(),...gone.keys()])].filter(id=>!born.has(id)).sort(natural),...[...born].filter(id=>owner.has(id)||gone.has(id))],lists=new Map();
 for(const id of all){const f=ownerOf(id);if(f)lists.set(f,[...(lists.get(f)??[]),id])}
 const names=new Map();for(const [f,ids] of lists)ids.forEach((id,i)=>names.set(id,(shortName[f]??f)+" army"+(ids.length>1?" "+(i+1):"")));return names
}
// Settlements in plain words. The source register names many of them after its own rows ("Greenwood home-08",
// "Fangorn conditional reserve proxy", "p02c-136,2"); saves and records keep those.
function siteName(s,d){
 const who=shortName[d.owner]??d.owner,raw=d.name??d.id;
 if(/ conditional reserve proxy$/.test(raw))return raw.replace(/ conditional reserve proxy$/," outpost");
 if(/ landing proxy$/.test(raw)){const at=raw.replace(/ landing proxy$/,"");return (nameIn(at,namesYear(s))??at)+" landing"}
 if(/ home-\d+$/.test(raw)){
  const at=x=>{const [q,r]=x.hex.split(",").map(Number);return [q*1.5,(r+q/2)*Math.sqrt(3)]},from=raw.replace(/ home-\d+$/,""),all=s.sites.filter(x=>(x.name??"").replace(/ home-\d+$/,"")===from&&x.name!==from),here=at(d);
  const people=shortName[from]??from;if(all.length<2)return people+" main depot";
  // Several main depots: tell them apart by the side of the realm they are on.
  const pts=all.map(x=>[x.id,at(x)]),mid=[0,1].map(i=>(Math.min(...pts.map(x=>x[1][i]))+Math.max(...pts.map(x=>x[1][i])))/2),side=([x,y])=>{const dx=x-mid[0],dy=y-mid[1];if(Math.hypot(dx,dy)<2)return "central";const a=Math.round(Math.atan2(dy,dx)/(Math.PI/4));return ["eastern","south-eastern","southern","south-western","western","north-western","northern","north-eastern"][(a+8)%8]};
  const mine=side(here),same=pts.filter(x=>side(x[1])===mine).map(x=>x[0]).sort();return people+" "+mine+" depot"+(same.length>1?" "+(same.indexOf(d.id)+1):"")}
 if(!d.name||/^p\d+[a-z]+-/.test(raw)||raw===d.id)return who+" depot "+d.hex;
 return raw.replace(/ \(regional anchor\)$/,"")
}
// Troops to show on the map: those reserved for a battle being played are still standing there.
const fielded=t=>t.readyPersonnel+t.lots.reduce((n,l)=>n+(l.status==="committed"&&l.domain==="personnel"?l.quantity:0),0);
function hexNames(s,points=[]){
 const names=new Map();for(const [name,q,r,status] of points)if(!names.has(q+","+r)||status==="campaign_objective")names.set(q+","+r,name);
 for(const d of s.sites)if(!names.has(d.hex))names.set(d.hex,siteName(s,d));
 return names
}
function fit(bounds,w,h,pad=24){
 const k=Math.min(Math.max(1,w-2*pad)/(bounds.maxX-bounds.minX),Math.max(1,h-2*pad)/(bounds.maxY-bounds.minY));
 return {k,x:w/2-k*(bounds.minX+bounds.maxX)/2,y:h/2-k*(bounds.minY+bounds.maxY)/2,minK:k*.65,maxK:Math.max(65,k*2)}
}
const screen=(v,p)=>({x:v.x+p.x*v.k,y:v.y+p.y*v.k});
function zoom(v,f,x,y){let k=bound(v.k*f,v.minK,v.maxK);return {...v,k,x:x-(x-v.x)*k/v.k,y:y-(y-v.y)*k/v.k}}
function focus(v,h,w,height,k=18){let scale=bound(Math.max(v.k,k),v.minK,v.maxK);return {...v,k:scale,x:w/2-h.x*scale,y:height/2-h.y*scale}}
function hit(m,v,x,y){let p=axial((x-v.x)/v.k,(y-v.y)/v.k);return m.hexes.get(p.id)??null}
function fill(m,h,mode,ref){
 if(h.terrain==="water"||h.terrain==="outside")return terrain[h.terrain];
 if(mode==="political")return factionColor(m.restored&&!m.changed.has(h.id)?h.claim??h.archiveOwner??h.owner:h.owner);
 if(h.terrain==="review")return terrain[h.displayTerrain??"review"];
 if(mode==="diplomatic")return dip[m.diplomaticColor(ref,h.owner)]??dip.neutral;
 return terrain[h.terrain]??terrain.review
}
function supply(d){return d.capacity>0?bound(d.stock/d.capacity,0,1):null}
function supplyColor(d){if(d.lastSupply?.deficit>0||d.shortage>0)return "#e17460";const x=supply(d);return x===null?"#b4b6b3":x<.2?"#e17460":x<.55?"#e8ba63":"#78bf98"}
function search(m,query,limit=80){
 let q=query.trim().toLowerCase();if(!q)return [];
 let out=[],add=(type,id,name,detail,hex)=>{if([id,name,detail].join(" ").toLowerCase().includes(q))out.push({type,id,name,detail,hex})};
 for(const d of m.s.sites)add("site",d.id,m.siteName?m.siteName(d):d.name??d.id,d.owner,d.hex);
 for(const g of m.s.groups)add("army",g.id,m.armyName?m.armyName(g.id):g.id,g.id+" · "+g.owner,g.hex);
 if(m.hydro)for(const [name,q,r,status] of m.hydro.points){let id=q+","+r;add("hex",id,name,"Place, "+nameDate(name),id)}
 for(const f of m.factionIndex.values())add("faction",f.name,f.name,"Faction",f.sites[0]?.hex??f.groups[0]?.hex??[...m.hexes.values()].find(h=>h.owner===f.name)?.id);
 const h=m.hexes.get(q.replace(/\s/g,""));if(h)out.unshift({type:"hex",id:h.id,name:"Hex "+h.id,detail:h.terrain,hex:h.id});
 return out.filter((x,i)=>out.findIndex(y=>y.type===x.type&&y.id===x.id&&y.name===x.name)===i).slice(0,limit)
}
function selected(m,sel){
 if(!sel)return null;
 if(sel.type==="hex")return m.hexes.get(sel.id);
 if(sel.type==="site")return m.sites.get(sel.id);
 if(sel.type==="army")return m.groups.get(sel.id);
 if(sel.type==="faction")return m.factionIndex.get(sel.id);
 return null
}
// A people as the reports and the map call it, and the verb that goes with that name: "Rhûn holds", "Mountain Men hold".
const realm=f=>shortName[f]??f,verb=(f,one,many)=>/(s|[Mm]en)$/.test(realm(f))?many:one;
root.EVSMapModel=Object.freeze({realm,verb,fielded,SUPPLY_COLORS,SQ,modes,terrain,dip,labels,shortName,fmt,troopName,bound,point,axial,factionColor,make,fit,screen,zoom,focus,hit,fill,supply,supplyColor,search,selected,armyNames,namesOf,readYear,inWords,yearOf,placesNow,nameIn,nameDate,dated:Object.keys(DATED),ended:Object.keys(ENDS)});
})(globalThis);
