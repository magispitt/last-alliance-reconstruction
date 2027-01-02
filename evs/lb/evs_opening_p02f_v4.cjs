"use strict";
// P02F-v4 (owner decision 2026-12-22): the P02F-v2 opening plus one free, empty starting depot (the only one the 120 POI
// screens still need once borders are settled), so each faction crosses its land with as few hubs as necessary.
// No food, production or military SP is added; capacity only. P02F-v2 and P02F-v3 remain untouched.
const V2=require("./evs_opening_p02f_v2.cjs"),S=require("./strategic_campaign.cjs");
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
module.exports={make,opening};
