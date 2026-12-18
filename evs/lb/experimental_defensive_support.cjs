"use strict";
function defensive(core,base){
 function initialize(s,cfg){base.initialize(s,cfg);if(s.experimentalSupport.some(r=>r.commandCost!==0))throw Error("defensive experiment does not spend active opponent commands")}
 // Optimistic timing and scope: cancel one marginal native hit on the attached
 // defender, not an automatic rally or a reduction in all subsequent hits.
 function afterRoll(s,a,d,c,reserved,roll){
  let before=core.attackResult(a,d,roll,c),after=core.attackResult(a,d,roll-1,c);
  if(after.hits>=before.hits)return 0;
  let r=s.experimentalSupport.find(x=>x.host===d.id);
  if(!r||r.remaining<1||s.experimentalSupport.some(x=>x.events.some(e=>e.serial===s.serial&&e.zone===d.zone)))return 0;
  r.remaining--;r.used++;r.events.push({serial:s.serial,turn:s.turn,zone:d.zone,host:d.id,attacker:a.id,commandCost:0,kind:"defensive"});return -1
 }
 return{initialize,afterRoll}
}
module.exports=defensive(require("./native_core.cjs"),require("./experimental_support.cjs"));
