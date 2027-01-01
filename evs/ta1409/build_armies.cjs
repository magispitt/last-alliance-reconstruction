"use strict";
// How many soldiers each people has in T.A. 1409 (army_sizes.json) and what they are (armies.json, as lb/ledger_data.cjs
// reads it). The shares of people who march and the make-up of armies are those of the 3429 start; what is new is Angmar,
// the three kingdoms of Arnor, and how few Elves were left after the war with Sauron.
const fs=require("node:fs"),path=require("node:path"),{MEN,ELVES}=require("../la3429/build_sizes.cjs"),{list1693,spread,LEGION,ENGINES}=require("../la3429/build_armies.cjs"),{crewPer}=require("../lb/evs_tactical_manifest.cjs"),{build:peopled,USE}=require("./build_people.cjs");
const FILE=path.join(__dirname,"armies.json"),SIZES=path.join(__dirname,"army_sizes.json"),KEYS=["low","middle","high"],sum=(a,f=x=>x)=>a.reduce((n,x)=>n+f(x),0),load=f=>JSON.parse(fs.readFileSync(path.join(__dirname,f),"utf8"));
const ORCS=0.0436,NOT_MEN=["Lindon","Eregion","Greenwood","Lorinand","Mordor","Harad","Dorwinion"]; // ORCS: the Habsburg military frontier, as in 1693. NOT_MEN: source peoples who serve their own people or are no Men
const TG="through Tolkien Gateway",A="The Lord of the Rings, Appendix A",UT="Unfinished Tales, Disaster of the Gladden Fields and History of Galadriel and Celeborn";
const old=new Map(load("../la3429/army_sizes.json").peoples.map(r=>[r.people,r.soldiers])),lists=new Map(load("../la3429/armies.json").peoples.map(r=>[r.people,r.troops]));
// The Elves: the share of an army of 3429 that is left. Two texts give a share for the war of the Last Alliance.
const LEFT={
 Greenwood:[1/3,1/3,1,"source",`Barely a third of Greenwood's army came home (${UT}, ${TG}). A long peace followed; high is full recovery`],
 "Lórinand":[1/3,1/2,1,"source",`Its king fell with more than half his army (${UT}, ${TG}). High is full recovery`],
 Lindon:[1/6,1/3,1/2,"guess","No text gives Lindon's losses. A third, like Greenwood: its army fought at Dagorlad and through the siege, and many sailed West afterwards"],
 Imladris:[1/6,1/3,1/2,"guess","As Lindon. Elrond's people marched with Gil-galad"]
};
function sizes(){
 const p=peopled(),region=id=>p.regions.find(r=>r.id===id),rows=[],of=name=>p.regions.filter(r=>r.people===name),three=f=>Object.fromEntries(KEYS.map((k,i)=>[k,Math.round(f(k,i))])),add=(people,f,mark,reason,more={})=>rows.push({people,soldiers:three(f),...(USE[people]?{use:USE[people]}:{}),...more,mark,reason});
 const men=name=>k=>sum(of(name),r=>{const all=sum(Object.values(r.level3429)),not=sum(NOT_MEN,g=>r.level3429[g]??0);return r.scenarioValues[k].residents*(1-not/all)}),orcs=k=>r=>r.scenarioValues[k].residents;
 for(const name of ["Arthedain","Cardolan","Rhudaur","Gondor","Dunlendings","Men of Eryn Vorn","Drúedain","Men of the Vales of Anduin"])add(name,k=>men(name)(k)*MEN,"derived","0.81% of the Men on its land, as in both older wars");
 // Nothing of the register tells who tilled Núrn after Sauron, so everybody there counts.
 add("Northmen of Rhovanion",k=>sum(of("Northmen of Rhovanion"),orcs(k))*MEN,"guess","0.81% of everybody on its land. The register counts half of them with Dorwinion and Mordor, who hold none of it in 1409");
 add("Men of Núrn",k=>region("nurn").scenarioValues[k].residents*MEN,"guess","0.81% of everybody on its land");
 const angmar=of("Angmar"),hill=region("angmar");
 add("Angmar",k=>sum(angmar,orcs(k))*ORCS,"guess","4.36% of its people, the share of the Habsburg military frontier that both older wars use for Orcs: a land settled to make war. Men of the lowland and Orcs of the mountains alike",{of:{men:three(k=>orcs(k)(hill)*ORCS),orcs:three(k=>sum(angmar.filter(r=>r!==hill),orcs(k))*ORCS)}});
 add("Dol Guldur",k=>orcs(k)(region("south-greenwood"))*ORCS,"guess","4.36% of a thinly settled land. No text says how strong Dol Guldur was in 1409; the Wise took its lord for one of the Nazgûl");
 const own=region("orc-mountains"),kin=(own.level3429["Northern mountain Orcs"]??0)+(own.level3429["Iron Hills Orcs"]??0);
 add("Mountain Orcs",()=>kin*ORCS,"derived","The Orcs of the register who live outside Angmar, 4.36% as in 1693");
 for(const [name,[a,b,c,mark,reason]] of Object.entries(LEFT))add(name,(k,i)=>old.get(name).middle*[a,b,c][i],mark,reason);
 for(const name of ["Khazad-dûm","Blue Mountains Dwarves","Iron Hills","Northern Longbeards","Dorwinion","Rhûn","Khand"])rows.push({people:name,soldiers:old.get(name),mark:"guess",reason:"As in 1693 and 3429; no text gives a reason to change it"});
 rows.push({people:"Harad",soldiers:old.get("Harad"),mark:"guess",reason:"As in 1693 and 3429"});
 return {schema:"TA1409-army-sizes-v1",status:"The middle column is used, or the one named by 'use'. Tolkien gives no army sizes for this war",shares:{men:MEN,elves:ELVES,orcs:ORCS},peoples:rows};
}
const isildur={SBG:{profile:"Isildur",points:135,notes:"Isildur as stand-in"},WotR:{profile:"Isildur",points:85,notes:"Isildur as stand-in"}},young={SBG:isildur.SBG,WotR:{profile:"Faramir",points:90,notes:"Faramir as stand-in"}};
const HEROES={
 Arthedain:[{name:"Arveleg I",general:"AC",note:"king of Arthedain; provisional",...isildur,evidence:`Drove his enemies back from the Weather Hills after 1356; slain at Amon Sûl in 1409 (${A}, ${TG})`},{name:"Araphor",...young,evidence:`His son, still young in 1409, who held Fornost and the North Downs with Círdan's help (as above)`}],
 Cardolan:[{name:"The Prince of Cardolan",like:"Ciryatur",general:"AL",note:"last prince of Cardolan; provisional",evidence:`Slain in 1409 and buried at Tyrn Gorthad, "some say" (${A}). No text gives a name`}],
 Gondor:[{name:"Valacar",general:"AL",note:"king of Gondor; provisional",...isildur,evidence:`King from 1366 to 1432 (${A}, ${TG})`},{name:"Eldacar",...young,evidence:"His son by Vidumavi, king from 1432 (as above)"}],
 Lindon:[{name:"Círdan",evidence:"Lord of the Havens; sent help in 1409"}],
 Imladris:[{name:"Elrond",evidence:`Besieged about 1356; brought help from Lórien over the mountains after 1409 (${A}, ${TG})`},{name:"Glorfindel",evidence:"At the battle of Fornost in 1975 (as above); that he lived at Rivendell in 1409 is a reading"}],
 Greenwood:[{name:"Thranduil",evidence:"King since Oropher fell in 3434 of the Second Age"}],
 "Lórinand":[{name:"Amroth (Haldir stand-in)",evidence:"King until 1981"},...["Galadriel","Celeborn"].map(name=>({name,evidence:"A guess, as in 3429: no text says where they were in 1409"}))],
 "Khazad-dûm":[{name:"King of Khazad-dûm",like:"Durin III (Dáin stand-in)",general:"AL",note:"as Durin III; low confidence",evidence:"No text names the king of 1409"}],
 Angmar:[{name:"The Witch-king of Angmar",general:"IC",note:"lord of Angmar; provisional",SBG:{profile:"The Witch-king of Angmar",points:70,notes:"Price from memory: check it against the book"},WotR:{profile:"The Witch-king of Angmar",points:200,notes:"Rulebook 2009, p. 163: 125 and 75"},evidence:`Lord of Angmar from about 1300 to 1975 (${A} and B, ${TG})`}]
};
const cut=(list,out)=>Object.fromEntries(Object.entries(list).filter(([id])=>!out.includes(id))),orcList=()=>cut(list1693("Mordor"),["mor","gorgoroth","track"]),hillmen=()=>cut(list1693("Native Eriador Men"),["coast_hand","coast_shield","coast_bow","coast_crossbow"]);
const WOLVES=["warg","wargbase","wargbow"];
// Goblins of the mountains, with wolf-riders in the share Mordor's army has.
const wolfish=()=>{const m=list1693("Mordor"),share=sum(WOLVES,id=>m[id])/sum(Object.values(m)),g=list1693("Northern mountain Orcs"),n=sum(Object.values(g));return {...g,...Object.fromEntries(WOLVES.map(id=>[id,n*share/(1-share)*m[id]/sum(WOLVES,x=>m[x])]))}};
const people=()=>[
 {people:"Arthedain",legion:true},{people:"Cardolan",legion:true},{people:"Gondor",legion:true},
 {people:"Rhudaur",parts:[[hillmen(),1]],mark:"guess",reason:"Hill-men, in the 1693 mix of the Men of Eriador"},
 {people:"Angmar",parts:s=>[[wolfish(),s.of.orcs[s.use??"middle"]],[hillmen(),s.of.men[s.use??"middle"]]],engines:{siege:336/152200,cat:60/152200,ram:8/152200},mark:"guess",reason:"Orcs of the mountains in their 1693 mix with wolf-riders as in Mordor's army, and Hill-men; engines as many for each soldier as Mordor has. Trolls are left out: the plain army lists cannot hold them yet"},
 {people:"Dol Guldur",parts:[[orcList(),1]],mark:"guess",reason:"Mordor's Orcs of 1693 without the garrisons of its gates"},
 {people:"Mountain Orcs",parts:[[list1693("Northern mountain Orcs"),1]],reason:"Their 1693 list at the new size"},
 {people:"Lindon",parts:[[list1693("Lindon"),1]],reason:"Its 1693 list at the new size"},
 ...["Imladris","Greenwood","Lórinand"].map(name=>({people:name,parts:[[lists.get(name),1]],reason:"Its 3429 list at the new size"})),
 ...[["Dunlendings","Dunlending ancestors"],["Men of Eryn Vorn","Men of Eryn Vorn"],["Drúedain","Men of Eryn Vorn"],["Men of the Vales of Anduin","Northmen"],["Northmen of Rhovanion","Northmen"],["Men of Núrn","Harondor Men"]].map(([a,b])=>({people:a,parts:[[list1693(b),1]],mark:"guess",reason:"The 1693 list of "+b+" at the new size"})),
 ...["Khazad-dûm","Blue Mountains Dwarves","Northern Longbeards","Dorwinion","Rhûn","Khand","Near Harad","Far Harad"].map(name=>({people:name,as1693:true})),
 {people:"Iron Hills",troops:lists.get("Iron Hills"),engines:{dball:3/5784}}
];
function build(){
 const rows=new Map(sizes().peoples.map(r=>[r.people,r]));
 return {schema:"TA1409-armies-v1",status:"The army sizes in use; heroes and engine crews are inside them",notCommitted:"Forodwaith sends no army, as in 1693. Fangorn has no soldiers. The Hobbits of Bree and the Angle are counted among the people of Arthedain and Rhudaur",peoples:people().map(({people:name,legion,parts,troops,as1693,engines,mark,reason})=>{
  const heroes=HEROES[name],extra=heroes?{heroes}:{};if(as1693)return {people:name,as1693,...extra,mark:"derived",reason:"The 1693 army: its size has not changed"};
  const row=rows.get(name),total=row.soldiers[row.use??"middle"],machines=Object.fromEntries(Object.entries(engines??(legion?ENGINES:{})).map(([id,k])=>[id,Math.round(total*k)]).filter(([,n])=>n)),soldiers=total-sum(Object.entries(machines),([id,n])=>n*crewPer[id])-sum(heroes??[],h=>h.count??1);
  let mix=legion?LEGION:troops?Object.entries(troops):null;
  if(!mix){const w=new Map();for(const [list,n] of typeof parts==="function"?parts(row):parts){const all=sum(Object.values(list));for(const [id,k] of Object.entries(list))w.set(id,(w.get(id)??0)+n*k/all)}mix=[...w]}
  return {people:name,troops:spread(soldiers,mix),...(Object.keys(machines).length?{engines:machines}:{}),...extra,mark:mark??(legion?"guess":"derived"),reason:reason??(legion?"The shares of a Roman legion, as decided by Angus for Gondor and Arnor in 3429":"Its list of 3429")};
 })};
}
const text=f=>JSON.stringify(f(),null,1)+"\n";
module.exports={build,sizes,text,FILE,SIZES};
if(require.main===module){fs.writeFileSync(SIZES,text(sizes));fs.writeFileSync(FILE,text(build));for(const r of sizes().peoples)console.log(r.people,Object.values(r.soldiers).join(" "),r.of?JSON.stringify(r.of):"");for(const r of build().peoples)console.log(r.people,JSON.stringify(r.troops??r.as1693),JSON.stringify(r.engines??""))}
