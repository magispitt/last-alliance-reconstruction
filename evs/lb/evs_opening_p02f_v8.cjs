"use strict";
// P02F-v8 (2026-12-24, owner decision): the P02F-v7 opening with the Númenórean relief at the 26,133 people its
// population and rate give, as every other people already is (relief_size.cjs has the calculation). Two thirds still
// land by Mithlond and one third by Lond Daer in March 1700. Nothing else changes.
const V7=require("./evs_opening_p02f_v7.cjs"),R=require("./relief_size.cjs"),S=require("./strategic_campaign.cjs"),U=require("./unified_roster.cjs");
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
module.exports={make,opening};
