"use strict";
// Offline regression of transaction atomicity, immutable/caller-owned state and replay cache correctness.
function verify(files){
 const root={},names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js"];
 for(const n of names)new Function("globalThis",files[n])(root);
 const E=root.EVS,S=E.context().S,L=root.EVSLogistics,copy=x=>JSON.parse(JSON.stringify(x)),checks=[],check=(label,ok)=>{if(!ok)throw Error(label);checks.push(label)},fails=fn=>{try{fn();return false}catch{return true}};
 const base=L.configure(E.open(),{instantRelays:true}), /* legacy instant-relay rule */original=E.serialize(base);
 let w=L.configure(base,{enabled:true,build:true,targetDays:60,reserveDays:30,relayCapacity:100000,holdDeficit:true,infrastructureFirst:false});
 check("Neutral corridor still denied",!L.route(w.state,"home-35","home-33"));
 for(const owner of ["Longbeard Dwarves","Northern Longbeards"])w=E.order(w,{kind:"permission",actor:"Northmen",owner,transit:true,supply:true,evidence:"v77 route cache regression"});
 const survey=L.planLine(w,"home-35","home-33");
 check("Identical repeated corridor surveys",!survey.issue&&JSON.stringify(survey)===JSON.stringify(L.planLine(w,"home-35","home-33")));
 let builder=L.scheduleRelays(w,survey.missing.filter(m=>m.owner==="Northmen").map(m=>m.hex),"army-home-35");
 w=L.run(builder).next;
 const p=L.addPolicy(w,{from:"home-35",to:"home-33",quantity:1000,priority:9}),chain=L.policyStatus(p,p.logistics.policies[0]).chain?.chain;
 check("Actual permitted multi-leg chain",chain&&chain.length>=2);
 const orders=chain.map(l=>({kind:"freight",from:l.from,to:l.to,path:l.path,quantity:1,reason:"v77 atomic freight regression"}));
 const before=E.serialize(w),seq=orders.reduce((x,e)=>E.order(x,e),w),batch=E.resourceBatch(w,orders);
 check("Batch matches sequential event IDs, food, freight and complete state",E.serialize(seq)===E.serialize(batch)&&S.validate(batch.state));
 check("Input unchanged; new event objects immutable",E.serialize(w)===before&&Object.isFrozen(batch.state.events.at(-1))&&Object.isFrozen(batch.state.events.at(-1).path));
 check("Failed later shipment rolls back first leg",fails(()=>E.resourceBatch(w,[orders[0],{...orders[1],quantity:w.state.rules.edgeFreight+1}]))&&E.serialize(w)===before);
 check("Duplicate IDs fail atomically",fails(()=>E.resourceBatch(w,[{...orders[0],id:"v77-duplicate"},{...orders[1],id:"v77-duplicate"}]))&&E.serialize(w)===before);
 check("One faction cannot authorize foreign freight",fails(()=>E.resourceBatch({...w,actor:"Lindon"},orders)));
 const leg=orders[0],path=leg.path,k=[path[0],path[1]].sort().join("|");
 let modified=copy(w.state),unblocked=L.route(modified,leg.from,leg.to);
 check("Actual direct route exists",!!unblocked);
 modified.freight[k]=modified.rules.edgeFreight;
 let constrained=L.route(modified,leg.from,leg.to);
 check("Route reflects capacity change",!constrained||!constrained.path.slice(1).some((h,i)=>[constrained.path[i],h].sort().join("|")===k));
 modified=copy(w.state);modified.blocked.push([path[0],path[1]]);constrained=L.route(modified,leg.from,leg.to);
 check("Route reflects blocked edge",!constrained||!constrained.path.slice(1).some((h,i)=>[constrained.path[i],h].sort().join("|")===k));
 const foreign=copy(w.state);Object.freeze(foreign.hexes);S.validate(foreign);foreign.hexes[0].terrain="invalid terrain";
 check("Externally shallow-frozen map revalidated",fails(()=>S.validate(foreign)));
 const a=E.serialize(w),b=E.serialize(batch),resumed=E.resume(a);
 check("Cold replay exactly reconstructs save",E.serialize(resumed)===a);
 resumed.state.food.initial++;
 check("Cached replay does not alias returned state",E.serialize(E.resume(a))===a);
 check("Verified prefix plus resource suffix replays exactly",E.serialize(E.resume(b))===b);
 const bad=copy(batch);bad.state.food.initial++;
 check("Forged snapshot rejected even with verified journal prefix",fails(()=>E.resume(E.serialize(bad))));
 const altered=copy(batch);altered.state.events.at(-1).quantity++;
 check("Altered event rejected, not silently accepted via cache",fails(()=>E.resume(E.serialize(altered))));
 check("Fresh repeated plans produce identical reports",JSON.stringify(L.report(p))===JSON.stringify(L.report(p)));
 check("Opening unchanged",E.serialize(base)===original);
 return {checks,sourceVersion:E.version};
}
module.exports=verify;
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js"];console.log(JSON.stringify(verify(Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),"utf8")]))),null,2))}
