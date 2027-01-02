"use strict";
// P02F-v7 (2026-12-23, owner decision): the P02F-v6 opening with fortress storehouses that hold a year's food at most.
// Tacitus says that Agricola's forts were made safe against long sieges with a year's supplies (Agricola 22, "annuis
// copiis"). The garrison is the fortress's own troops there when the war begins (a gameplay reading). Only the room
// changes: the food in store, the harvest and everything else stay as they are, so a storehouse fills only from surplus.
const V6=require("./evs_opening_p02f_v6.cjs"),S=require("./strategic_campaign.cjs");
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
module.exports={make,opening,YEAR};
