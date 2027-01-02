"use strict";
// Regression for safe reuse of frozen journal entries, standalone roster and strategic workspace.
function verify(files){
 const names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js"],root={};
 for(const n of names)new Function("globalThis",files[n])(root);
 const E=root.EVS,U=E.module("./unified_roster.cjs"),S=E.context().S,checks=[],check=(label,ok)=>{if(!ok)throw Error(label);checks.push(label)},copy=v=>JSON.parse(JSON.stringify(v));
 const opened=E.open(),raw=copy(opened.state.roster),original=JSON.stringify(raw);
 const event={id:"v76a-isolation",day:raw.day+1,reason:"Private journal isolation regression"};
 const first=U.advance(raw,event);
 check("External mutable input unchanged",JSON.stringify(raw)===original&&!Object.isFrozen(raw.events[0]));
 check("Prior journal entries copied and recursively frozen",first.events!==raw.events&&first.events[0]!==raw.events[0]&&Object.isFrozen(first.events[0])&&Object.isFrozen(first.events[0].input));
 const second=U.advance(first,{...event,id:"v76a-second",day:first.day+1});
 check("Only privately trusted entries reused with new array",second.events!==first.events&&second.events[0]===first.events[0]&&second.events.at(-2)===first.events.at(-1));
 check("New event recursively frozen",Object.isFrozen(second.events.at(-1))&&Object.isFrozen(second.events.at(-1).input));
 const foreign=copy(raw);for(const e of foreign.events)Object.freeze(e);Object.freeze(foreign.events);
 const shallow=U.advance(foreign,{...event,id:"v76a-foreign"}),before=JSON.stringify(shallow.events[0]);foreign.events[0].input.reason="caller changed shallow-frozen input";
 check("Shallow-frozen foreign input does not alias output",JSON.stringify(shallow.events[0])===before&&shallow.events[0]!==foreign.events[0]);
 check("Foreign nested object not frozen by engine",!Object.isFrozen(foreign.events[0].input));
 const workspace=copy(opened),pre=E.serialize(workspace),a=E.order(workspace,{kind:"end-month",reason:"v76a strategic journal regression"}),b=E.order(a,{kind:"end-month",reason:"v76a second actual month"});
 check("Strategic input remains byte-identical",E.serialize(workspace)===pre);
 check("Strategic changed roster owned and frozen",Object.isFrozen(a.state.roster)&&Object.isFrozen(a.state.roster.events)&&Object.isFrozen(a.state.roster.events.at(-1).input));
 check("Strategic journal immutable and append-only",b.state.events!==a.state.events&&b.state.events[0]===a.state.events[0]&&b.state.events.length===a.state.events.length+1);
 check("Actual conserved validated state",S.validate(b.state)&&b.state.turn===2);
 check("Exact strategic replay",E.serialize(E.resume(E.serialize(b)))===E.serialize(b));
 check("P17: mutable caller cohorts are copied, never aliased",first.cohorts.every((c,i)=>c!==raw.cohorts[i])&&JSON.stringify(raw)===original);
 {const frozen=E.order(opened,{kind:"relation",a:"Dunlending ancestors",b:"Eregion",relation:"hostile",evidence:"P17 sharing regression"}).state.roster;check("P17: strategic roster cohorts frozen",frozen.cohorts.every(c=>Object.isFrozen(c)));{const next=U.advance(frozen,{id:"v76a-shared",day:frozen.day+1,reason:"Frozen cohort sharing"});check("P17: recursively frozen cohorts are shared without copying",next.cohorts.every((c,i)=>c===frozen.cohorts[i]))}}
 // P17: leaf objects are frozen without a WeakSet entry; every reachable object of an ordered state must still be frozen.
 {const seen=new Set(),walk=o=>{if(!o||typeof o!=="object"||seen.has(o))return true;seen.add(o);if(!Object.isFrozen(o))return false;for(const k in o)if(!walk(o[k]))return false;return true};
  const ordered=E.order(opened,{kind:"relation",a:"Dunlending ancestors",b:"Eregion",relation:"hostile",evidence:"P17 freeze regression"});
  check("Ordered strategic state recursively frozen (hexes, roster, journal)",walk(ordered.state.hexes)&&walk(ordered.state.roster)&&walk(ordered.state.events)&&seen.size>40000);}
 return {checks,sourceVersion:E.version};
}
module.exports=verify;
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js"];console.log(JSON.stringify(verify(Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),"utf8")]))),null,2))}
