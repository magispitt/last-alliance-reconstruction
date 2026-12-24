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
module.exports={sized,RELIEF,FULL,RULES};
