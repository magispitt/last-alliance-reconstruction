"use strict";
function fatalityBridge(calibration){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 // Avoid labeling all survivors fit. Fatality estimates do not resolve wounds, missing,
 // capture, disability, recovery or general status; no invented wound-to-dead ratio.
 function forecast(state,manifest,rates,{pursuitBySide=[1,1],pursuitShare={routed:.5,shattered:.5}}={}){
  assert(state.ended,"battle not ended");assert(!state.evsTactical,"adapted battle requires separate fate assessment (Step 4)");assert(!state.units.some(u=>u.experimentalCreature),"independent creature counters require separate fate assessment");assert(Object.keys(manifest.membership).length===state.units.length,"membership count mismatch");
  assert(pursuitBySide.length===2&&pursuitBySide.every(v=>Number.isFinite(v)&&v>=0&&v<=3),"invalid pursuit");
  assert(["routed","shattered"].every(k=>Number.isFinite(pursuitShare[k])&&pursuitShare[k]>=0&&pursuitShare[k]<=1),"invalid pursuit share");
  const rows=[],unsupported=[];for(let u of state.units){let c=manifest.membership[u.id];assert(c&&c.code===u.code&&c.members.reduce((n,m)=>n+m.quantity,0)===c.capacity,"membership mismatch");
   let base=rates[u.status];assert(Number.isFinite(base)&&base>=0&&base<=1,"missing fatality rate");let share=pursuitShare[u.status]??0;
   // Model candidate: separate unknown combat component from post-collapse exposure.
   // Share is a scenario parameter, not historically identified. No effect on active or fresh withdrawals.
   let rate=base*((1-share)+share*pursuitBySide[u.side]);assert(rate<=1,"fatality probability > 1");
   for(let m of c.members){assert(Number.isInteger(m.quantity)&&m.quantity>=0,"invalid quantity");let r={side:u.side,faction:c.faction,id:u.id,profile:m.profile,status:u.status,input:m.quantity};
    if(["EL","CH"].includes(u.code.slice(1))){unsupported.push({...r,reason:"special package; no human fatality inference"});continue}
    let fatalities=Math.round(m.quantity*rate);rows.push({...r,rate,fatalities,survivorsUnresolved:m.quantity-fatalities})}}
  let totals=[0,1].map(side=>{let rs=rows.filter(r=>r.side===side);let n=rs.reduce((s,r)=>s+r.input,0),dead=rs.reduce((s,r)=>s+r.fatalities,0);return {side,representedPeople:n,estimatedFatalities:dead,survivorsUnresolved:n-dead}});
  return {status:"research-only historical fatality estimate; not approved campaign loss",rates,pursuitBySide,pursuitShare,totals,rows,unsupported,reserves:manifest.reserves,notes:["Deaths estimated only; survivors include wounded, disabled, missing, captured and fit. No assumption about their distribution.","Pursuit factor and fraction exposed are uncalibrated; side-specific inputs must be justified by actual retreat/pursuit circumstances. Neutral pursuit=1 recovers fitted rates.","Named generals, mounts, vehicles, animals, and other attachments require separate fate tracking. No campaign state mutation."]}
 }
 return {forecast}
}
module.exports=fatalityBridge(require("./historical_casualty_calibration.cjs"));
