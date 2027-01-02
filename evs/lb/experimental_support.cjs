"use strict";
function supportRules(){
 const ok=(v,m)=>{if(!v)throw Error(m)},integer=n=>Number.isSafeInteger(n)&&n>=0;
 const hostOK=(kind,code)=>kind==="giant"?["HI","HO","PH","LE","AR"].includes(code.slice(1)):kind==="beast"?["HI","LI","LC","HC","CA","AR","HO","PH","LE"].includes(code.slice(1)):false;
 // Independent hash stream, so support allocation does not consume native dice.
 function uniform(seed,id){let h=(seed>>>0)^2166136261;for(let c of id)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h^=h>>>16;return (h>>>0)/4294967296}
 function initialize(s,cfg){
  let rows=cfg.experimentalSupport??[],seed=cfg.supportSeed??0;
  ok(integer(seed)&&seed<=4294967295&&Array.isArray(rows),"invalid support seed or list");
  ok(new Set(rows.map(r=>r.id)).size===rows.length,"duplicate support IDs");
  // One attachment per host in this trial, no combining categories or splitting a packet to farm rounding.
  ok(new Set(rows.map(r=>r.host)).size===rows.length,"one attachment per host");
  s.experimentalSupport=rows.map(r=>{
   let u=s.units.find(u=>u.id===r.host);ok(typeof r.id==="string"&&r.id&&u&&hostOK(r.kind,u.code),"invalid host or attachment");
   ok(integer(r.quantity)&&r.quantity>0&&Number.isFinite(r.M)&&r.M>=1&&Number.isFinite(r.perM)&&r.perM>0&&[2,4,8].includes(r.chargesPerEquivalent)&&[0,1].includes(r.commandCost),"invalid support parameters");
   let equivalent=r.quantity/(r.M*r.perM);ok(equivalent<=1+1e-9,"attachment above one nominal group");
   let expected=equivalent*r.chargesPerEquivalent,base=Math.floor(expected),budget=base+(uniform(seed,r.id)<expected-base?1:0);
   return {...r,side:u.side,equivalent,expectedBudget:expected,budget,remaining:budget,used:0,events:[]}
  });
 }
 function beforeAttack(s,a,d,c,reserved){
  if(!c.lead)return 0;
  let r=s.experimentalSupport.find(x=>x.host===a.id);
  if(!r||r.remaining<1||s.experimentalSupport.some(x=>x.events.some(e=>e.serial===s.serial&&e.zone===a.zone))||s.commands-reserved<r.commandCost)return 0;
  s.commands-=r.commandCost;r.remaining--;r.used++;r.events.push({serial:s.serial,turn:s.turn,zone:a.zone,host:a.id,defender:d.id,commandCost:r.commandCost});return 1
 }
 return{initialize,beforeAttack,uniform}
}
module.exports=supportRules();
