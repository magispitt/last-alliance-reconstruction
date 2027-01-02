"use strict";
// Regression: a physically full destination is not proof of delivery, but is
// legitimate buffer readiness when rated lanes and movement conditions hold.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={},names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js"];
for(let n of names)new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,L=root.EVSLogistics,S=E.context().S;
let w=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],"utf8")):E.open(),source="home-06",dest="home-07",gid="army-home-06";
for(let i=0;i<5;i++){w=E.order(w,{kind:"end-month",reason:"Actual storage build-up for buffer commissioning regression"});assert(w.state.groups.every(g=>!g.lastSupply?.deficit))}
let d=w.state.sites.find(d=>d.id===dest),a=w.state.sites.find(d=>d.id===source),r=L.route(w.state,source,dest);assert(r);let room=d.capacity-d.stock;assert(room>0&&room<=r.capacity&&room<=a.stock);
w=E.order(w,{kind:"freight",from:source,to:dest,path:r.path,quantity:room,reason:"Actual manual freight fills destination prior to commissioning"});assert.equal(w.state.sites.find(d=>d.id===dest).stock,d.capacity);
w=L.configure(w,{enabled:true,build:true,autoReplan:false});w=C.add(w,{kind:"assemble",name:"Full receiving depot",ids:[gid],target:{type:"hex",id:d.hex},radius:0,autoLoad:true});let o=w.command.operations.at(-1),q=S.demand(w.state,w.state.groups.find(g=>g.id===gid))*w.state.rules.monthDays,plan={operation:o.id,autofreight:true,operationDemand:q,routed:q,lines:[{from:source,to:d.hex,path:r.path,quantity:q,legs:[{from:a.hex,to:d.hex,path:r.path}],missing:[]}],assignments:[{id:gid,hex:d.hex}],marchStops:[d.hex],issue:null};
w=L.scheduleParallel(w,plan);let run=L.run(w,{operations:false,budget:1000});w=run.next;let status=L.deploymentStatus(w,o),policy=w.logistics.policies[0];assert(status.ready,status.reason);assert.equal(status.commissioning.length,1);assert.equal(L.policyStatus(w,policy).sent,0);assert(status.reason.includes("unverified"));assert(!L.deploymentStatus(L.pausePolicy(w,policy.id,true),o).ready);assert(S.validate(w.state));
console.log("PASS full physical stock permits rated corridor readiness without pretending actual delivery; manual policy pause still blocks",JSON.stringify({reason:status.reason,commissioning:status.commissioning}));
