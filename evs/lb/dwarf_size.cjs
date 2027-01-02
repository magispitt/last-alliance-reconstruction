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
module.exports={sized,OWNER,EREBOR,RULES};
