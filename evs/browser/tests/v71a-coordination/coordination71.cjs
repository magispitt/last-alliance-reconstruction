const fs=require("fs"),assert=require("assert"),{E,C,L,S}=require("./setup71.cjs"),open=()=>JSON.parse(fs.readFileSync("work/opening69.json")),checks=[],ok=(n,v)=>{assert(v,n);checks.push(n);console.log("PASS",n)},get=(w,id)=>w.state.groups.find(g=>g.id===id);
let w=open(),gid="army-home-06",dest=w.state.sites.find(d=>d.id==="home-07"),source=w.state.sites.find(d=>d.id==="home-06"),demand=S.demand(w.state,get(w,gid))*w.state.rules.monthDays;
w=L.configure(w,{enabled:true,build:true,autoReplan:true});w=C.add(w,{kind:"assemble",name:"Eregion corridor replacement",ids:[gid],target:{type:"hex",id:dest.hex},radius:0,autoLoad:true});
let o=w.command.operations.at(-1),r=L.route(w.state,source.id,dest.id);assert(r?.path?.length>1);
let line={from:source.id,to:dest.hex,path:r.path,legs:[{from:source.hex,to:dest.hex,path:r.path,edges:r.path.length-1}],missing:[],quantity:demand};
let p={lines:[line],routed:demand,operationDemand:demand,operation:o.id,assignments:[{id:gid,hex:dest.hex}],autofreight:true,marchStops:[dest.hex],issue:null};
w=L.scheduleParallel(w,p);let cur=L.run(w,{operations:false,budget:1000}).next;
ok("Original real freight policy commissioned",L.deploymentStatus(cur,o).ready);
let n=cur.logistics.networks[0],paused=L.pausePolicy(cur,n.policyIds[0],true);let held=L.run(paused,{budget:1000}).next;ok("Referee-paused policy is NOT automatically overridden",held.logistics.networks[0].policyIds[0]===n.policyIds[0]&&held.logistics.policies.find(p=>p.id===n.policyIds[0]).paused&&get(held,gid).hex===source.hex);
let broken=JSON.parse(JSON.stringify(w)),edgePair=r.path.slice(0,2);
broken.state.blocked.push(edgePair);broken.state.genesis.blocked.push(edgePair);S.validate(broken.state);
ok("Disposable blocked-edge fixture invalidates original network",!L.deploymentStatus(broken,o).ready);
let res=[],issues=[],repaired=L.replanCorridors(broken,null,res,issues),replacement=repaired.logistics.networks.find(a=>a.operation===o.id);
console.log("REPLAN",JSON.stringify({reason:replacement.replan,lines:replacement.lines.map(l=>[l.from,l.path,l.quantity]),res,issues}));
ok("Complete alternative survey replaces invalid corridor",replacement.replan.changed&&replacement.replan.revision===1);
ok("Replan preserves exact army berth, physical state, food and historical journal",replacement.assignments[0].hex===dest.hex&&repaired.state===broken.state);
ok("New blueprint must recommission rather than inheriting proof",!replacement.activated&&!L.deploymentStatus(repaired,o).ready);
let active=L.run(repaired,{operations:false,budget:1000}).next;ok("Replacement commissioning actually succeeds",L.deploymentStatus(active,o).ready);
ok("Repeat previews do not replan again in the same turn",L.replanCorridors(active).logistics.networks[0].replan.revision===1);
let moved=L.run(active,{budget:1000}).next;ok("Replanned operation executes legal field march",get(moved,gid).hex===dest.hex);
ok("Actual arrival records monthly wave reservation",moved.logistics.traffic.turn===moved.state.turn&&moved.logistics.traffic.arrivals.some(a=>a.id===gid&&a.hex===dest.hex&&a.quantity===demand));
// Ration-first: real split and march to authentic adjacent nonproducing relay.
w=open();gid="army-home-06";source=w.state.sites.find(d=>d.id==="home-06");dest=w.state.sites.find(d=>d.id==="home-07");let lot=w.state.roster.lots.find(l=>l.place==="group:"+gid&&l.status==="ready"&&l.quantity>=100),id="test-ration-column";
w=E.order(w,{kind:"split",group:gid,newGroup:id,moves:[{lotId:lot.id,quantity:100}],capacity:6000,stock:6000,reason:"Conserved emergency ration fixture"});w=E.order(w,{kind:"unload",group:id,site:source.id,quantity:5400,reason:"Conserved test food unloading"});
let h=w.state.hexes.filter(h=>h.owner===source.owner&&!w.state.sites.some(d=>d.hex===h.id)&&C.distance(h.id,source.hex)===1&&w.state.rules.terrainCost[h.terrain]!=null).find(h=>{let r=S.route(w.state,source.owner,source.hex,h.id);return r?.cost<=6});
let path=S.route(w.state,source.owner,source.hex,h.id);w=E.order(w,{kind:"march",group:id,path:path.path.slice(1),reason:"Actual ration fixture march"});w=E.order(w,{kind:"depot",group:id,site:"emergency-relay",capacity:100000,stock:0,evidence:"Actual emergency fixture"});
w=L.configure(w,{enabled:true,build:true,fairRations:true});w=L.addPolicy(w,{from:source.id,to:dest.id,quantity:5000,priority:9});ok("Real remote ration forecast is deficient before allocation",L.projectedRisk(w).some(a=>a.id===id));
let start=w.state.events.length,ration=L.run(w,{operations:false,budget:1000});let events=ration.next.state.events.slice(start),em=events.findIndex(e=>e.kind==="freight"&&e.to==="emergency-relay"),dis=events.findIndex(e=>e.kind==="freight"&&e.reason==="Recurring freight freight-1");
ok("Actual emergency ration freight precedes discretionary recurring freight",em>=0&&dis>em);ok("All-force ration forecast cleared by actual freight",!ration.stop&&!ration.risk.length);
let ended=E.order(ration.next,{kind:"end-month",reason:"Actual ration priority verification"});ok("Actual monthly payment confirms the ration forecast",ended.state.groups.every(g=>!g.lastSupply.deficit));S.validate(ended.state);
// A real 3,000-person column consumes 90k/month at a 100k storage relay.
w=JSON.parse(fs.readFileSync("work/rhun69-save.json"));gid="army-home-38";let ids=[];for(let i=0;i<2;i++){let g=get(w,gid),left=3000,moves=[];for(let l of w.state.roster.lots.filter(l=>l.place==="group:"+gid&&l.status==="ready")){let q=Math.min(l.quantity,left);if(q)moves.push({lotId:l.id,quantity:q});left-=q;if(!left)break}assert(!left);let id="wave-test-"+i;w=E.order(w,{kind:"split",group:gid,newGroup:id,moves,capacity:180000,stock:180000,reason:"Conserved wave fixture"});ids.push(id)}
let relay=w.state.sites.filter(d=>d.id.startsWith("relay-")&&d.capacity===100000).map(d=>({d,r:S.route(w.state,get(w,ids[0]).owner,get(w,ids[0]).hex,d.hex)})).filter(a=>a.r&&a.r.cost<=w.state.rules.movement).sort((a,b)=>a.r.cost-b.r.cost)[0];assert(relay);
ok("A first 90k/month column fits the real 100k stop",L.transitAdmission(w,get(w,ids[0]),relay.d.hex).ready);w=E.order(w,{kind:"march",group:ids[0],path:relay.r.path.slice(1),reason:"Actual first wave arrival"});
ok("Second 90k/month column held by occupied 100k relay",!L.transitAdmission(w,get(w,ids[1]),relay.d.hex).ready);
fs.writeFileSync("work/coordination71-results.json",JSON.stringify(checks,null,2));console.log("Coordination assertions:",checks.length)
