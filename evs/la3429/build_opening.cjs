"use strict";
// Where every army stands in March 3429, who is at war or allied, and who may cross whose land (LA4): opening.json, in
// the form lb/opening_data.cjs reads. As in 1693, a people's army is shared out over its towns by the food each one's
// land gives, in armies of at most 10,000 people, animals and engines. SEATS has the exceptions a text gives.
const fs=require("node:fs"),path=require("node:path"),L=require("../lb/ledger_data.cjs"),U=require("../lb/unified_roster.cjs"),{shares}=require("../lb/opening_data.cjs");
const FILE=path.join(__dirname,"opening.json"),CAP=10000,GRADES="one-grade-2026-12-23",sum=(a,f=x=>x)=>a.reduce((n,x)=>n+f(x),0),load=f=>JSON.parse(fs.readFileSync(path.join(__dirname,f)));
const ASSUMPTION="The Last Alliance, March S.A. 3429: land, people, towns and armies worked out in evs/la3429; every people is fully mustered at home. Tolkien gives no army sizes";
// The 1693 rules of marching and eating.
const RULES=load("../reference/p02e_genesis_input.json").rules;
const EVIL=["Mordor","Near Harad","Far Harad","Umbar","Rhûn","Khand"];
// Relations that are not neutral: [a, b, kind, mark, why].
const RELATIONS=[
 ["Gondor","Mordor","hostile","source","Sauron attacks Gondor in 3429 (The Lord of the Rings, Appendix B). It opens before the attack on Minas Ithil: Angus, 24 December 2026"],
 ["Gondor","Arnor","allied","decided","One realm of two kingdoms. Allied but not at war: Angus, 24 December 2026"],
 ["Lindon","Imladris","allied","source","Elrond holds Rivendell for Gil-galad (Unfinished Tales, through Tolkien Gateway)"],
 ["Lindon","Khazad-dûm","allied","reading","Allies in 1693. Durin's folk fought beside the Elves in the Alliance"],
 ["Imladris","Khazad-dûm","allied","reading","As Eregion and Khazad-dûm in 1693"],
 ["Gondor","Men of the Mountains","allied","reading","They swore an oath to Isildur (The Return of the King). In canon they broke it; here they can refuse a call like any ally"],
 ...EVIL.flatMap((a,i)=>EVIL.slice(i+1).map(b=>[a,b,"allied",a==="Mordor"&&b!=="Umbar"?"decided":"reading",a==="Mordor"?(b==="Umbar"?"On Sauron's side: a reading":"On Sauron's side: Angus, 24 December 2026")+". Allied, not yet at war with Gondor":"All serve Sauron, so they let each other through"])),
 ["Northern Longbeards","Mountain Orcs","hostile","reading","As in 1693; the Orcs drove them from Gundabad"],
 ["Iron Hills","Mountain Orcs","hostile","reading","As in 1693"]
];
// Neutrals who start as friends: [a, b, value, mark, why].
const GOODWILL=["Lindon","Imladris"].flatMap(a=>["Gondor","Arnor"].map(b=>[a,b,1,"decided","Friends since Elendil landed, but no alliance before 3430: Angus, 26 December 2026"]));
// Who may cross and draw food on whose land without an alliance: [guest, host, mark, why].
const PASSAGE=[
 ...["Gondor","Arnor"].map(a=>[a,"Dunlendings","reading","Both kingdoms kept the road and the bridge of Tharbad across Enedwaith (Unfinished Tales, through Tolkien Gateway)"]),
 ...[["Lórinand","Men of the Vales of Anduin"],["Men of the Vales of Anduin","Lórinand"]].map(([a,b])=>[a,b,"reading","The Vales lie between Lórinand and its woods across the Anduin, and no text knows a quarrel between them"]),
 ...[["Arnor","Lindon"],["Arnor","Imladris"]].flatMap(([a,b])=>[[a,b],[b,a]]).map(([a,b])=>[a,b,"reading","Elendil was Gil-galad's friend. The formal Alliance came in 3430, so they start as friendly neutrals"])
];
// Where a text puts people in 3429. men: at least so many soldiers stand there; the rest are shared out as usual.
const SEATS={
 Gondor:{men:{"minas-ithil":9000},heroes:{"minas-ithil":["Isildur","Elendur","Aratan","Ciryon"],"minas-anor":["Anárion","Meneldil"]}},
 Arnor:{heroes:{annuminas:["Elendil"]}},Mordor:{heroes:{"home-28":["Sauron","Nazgûl"]}},Imladris:{heroes:{rivendell:["Elrond","Glorfindel"]}},Lindon:{heroes:{"home-20":["Gil-galad","Círdan"]}}
};
const WAR={dir:__dirname,people:"LA3429",assumption:ASSUMPTION,start:{year:3429,month:3,era:"S.A."},land:{map:"v63a_recovered_map.json",regions:"la3429_political_map.json",picks:{harondor:"Harondor Men"}},relations:RELATIONS,goodwill:GOODWILL,passage:PASSAGE,seats:SEATS,
 placement:"By the food of each town's land, as in 1693 (derived). Minas Ithil holds one full army instead of the 860 its share gives: a guess, for the city that watched Mordor; its land feeds 13,000. Heroes stand at their seats"};
// Another war hands over its own folder and relations in the shape of WAR.
function build(war=WAR){
 const load=f=>JSON.parse(fs.readFileSync(path.join(war.dir,f))),{relations:RELATIONS,goodwill:GOODWILL,passage:PASSAGE,seats:SEATS,assumption:ASSUMPTION}=war,old=JSON.parse(fs.readFileSync(path.join(__dirname,"../reference/v47a_lb_reconstruction.json"))),{ledger}=L.make(old,[],{peoples:load("armies.json").peoples.map(p=>({...p,...(p.heroes?{heroes:p.heroes.map(({name,count})=>({name,count,SBG:{},WotR:{}}))}:{})}))});
 const cohorts=U.partition(ledger,{baseline:"inactive",assumption:ASSUMPTION,grades:GRADES}),places=load("places.json").places,armies=[],eats=new Map();
 for(const {faction} of ledger.factions){
  const towns=places.filter(p=>p.owner===faction).sort((a,b)=>b.production-a.production),food=towns.map(t=>t.production),seats=SEATS[faction]??{},kinds=new Map();
  // Each troop type with how many slots one of it takes: a rider brings a horse, an engine its crew.
  for(const c of cohorts.filter(c=>c.faction===faction&&!["administrative","marauderCrew"].includes(c.kind))){const id=c.profile==="mumcrew"?"mum":c.mountProfile??c.profile,k=kinds.get(id)??{men:0,things:0,rest:0};kinds.set(id,k);
   if(["ordinary","embedded","magic","hero"].includes(c.kind))k.men+=c.quantity;else if(["crew","pairedMount"].includes(c.kind))k.rest+=c.quantity;else k.things+=c.quantity;
   k.food=(k.food??0)+c.quantity*({personnel:RULES.personFood,creature:RULES.creatureFood}[c.domain]??0)}
  for(const [id,k] of kinds)eats.set(faction+id,k.food/(k.men||k.things));
  const at=towns.map(()=>({})),put=(i,id,n)=>{if(n)at[i][id]=(at[i][id]??0)+n},size=o=>sum(Object.entries(o),([id,n])=>n*(1+kinds.get(id).rest/(kinds.get(id).men||kinds.get(id).things)));
  const all=[...kinds].map(([id,k])=>[id,k.men||k.things]),soldiers=sum([...kinds.values()],k=>k.men);
  for(const [id,n] of all){
   if(id.startsWith("named:")||id==="king"){const home=Object.entries(seats.heroes??{}).find(([,h])=>h.includes(id.slice(6)))?.[0],i=home?towns.findIndex(t=>t.id===home):0;if(i<0)throw Error("No town "+home);put(i,id,n);continue}
   const fixed=towns.map(t=>Math.round(n*(seats.men?.[t.id]??0)/soldiers)),free=towns.map((t,i)=>fixed[i]?0:food[i]);shares(n-sum(fixed),free).forEach((k,i)=>put(i,id,k+fixed[i]));
  }
  towns.forEach((t,i)=>{let k=Math.max(1,Math.ceil(size(at[i])/CAP)),parts;if(!size(at[i]))return;
   for(;;k++){parts=Array.from({length:k},()=>({}));for(const [id,n] of Object.entries(at[i]))shares(n,Array(k).fill(1)).forEach((m,j)=>{if(m)parts[j][id]=m});if(parts.every(p=>size(p)<=CAP))break}
   parts.forEach((troops,j)=>armies.push({id:t.id+"-"+(j+1),owner:faction,hex:t.hex,troops}))});
 }
 // A town opens with 60 days of food and room for that and a month's harvest. A fortress can store a year for its troops,
 // as in 1693 (decided by Angus, after Tacitus, Agricola 22).
 const daily=t=>sum(armies.filter(a=>a.hex===t.hex),a=>sum(Object.entries(a.troops),([id,n])=>n*eats.get(a.owner+id))),year=t=>Math.round(12*RULES.monthDays*daily(t));
 return {schema:war.people+"-opening-v1",assumption:ASSUMPTION,calendarStart:war.start,grades:GRADES,slotCap:CAP,rules:RULES,
  land:war.land,towns:places.map(({id,name,owner,hex,fort,production})=>({id,...(name?{name}:/^home-/.test(id)?{name:owner+" "+id}:{}),owner,hex,fort,production,...(fort?{capacity:Math.max(year({hex}),Math.round(60*daily({hex}))+production)}:{})})),
  relations:RELATIONS.map(([a,b,kind])=>({a,b,kind})),goodwill:GOODWILL.map(([a,b,value])=>({a,b,value})),permissions:PASSAGE.map(([actor,owner])=>({actor,owner,transit:true,supply:true})),armies,
  evidence:{relations:RELATIONS.map(([a,b,kind,mark,why])=>({a,b,kind,mark,why})),goodwill:GOODWILL.map(([a,b,value,mark,why])=>({a,b,value,mark,why})),passage:PASSAGE.map(([guest,host,mark,why])=>({guest,host,mark,why})),placement:war.placement}};
}
const text=(war=WAR)=>JSON.stringify(build(war),null,1)+"\n";
module.exports={build,text,FILE};
if(require.main===module)fs.writeFileSync(FILE,text());
