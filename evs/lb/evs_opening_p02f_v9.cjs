"use strict";
// P02F-v9 (2026-12-24, owner decisions): the P02F-v8 opening with two changes.
// Only Lindon and Eregion are at war with Mordor in March 1693. Khazad-dûm and the mainland Númenóreans keep their
// alliance with the Elves and are at peace with Mordor until the ordinary proposal "join a war" calls them in. The
// relief of 1700 is still at war when it lands.
// Erebor belongs to the Longbeards of the Iron Hills, without a town, and they have the soldiers and the food that the
// two hexes give by the project's own rates (dwarf_size.cjs).
const V8=require("./evs_opening_p02f_v8.cjs"),D=require("./dwarf_size.cjs"),S=require("./strategic_campaign.cjs"),U=require("./unified_roster.cjs");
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
module.exports={make,opening};
