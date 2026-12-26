"use strict";
// P02F-v3 (owner decision 2026-12-21): the P02F-v2 opening plus free, empty starting depots where the 120
// controlled-POI screens had to build, so factions can field their armies within their own territory.
// No food, production or military SP is added; capacity only. P02F-v2 remains untouched.
const V2=require("./evs_opening_p02f_v2.cjs"),S=require("./strategic_campaign.cjs");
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
module.exports={make,opening};
