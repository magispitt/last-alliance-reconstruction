"use strict";
// Additional P03 adversarial probes after PR #36; disposable branches only.
// Run from evs/: node runs/p03/m1-regate-adversarial.cjs
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),{execFileSync}=require("node:child_process"),root=path.resolve(__dirname,"../..");
const files=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"];
function browser(prior=false){const r={};for(const n of files){let code=prior?execFileSync("git",["show","61665e2^:evs/browser/"+n],{cwd:root,maxBuffer:40*1024*1024}).toString():fs.readFileSync(path.join(root,"browser",n),"utf8");new Function("globalThis",code)(r)}return r}
const r=browser(),E=r.EVS,P=r.EVSPlay,Cmd=r.EVSCommand,L=r.EVSLogistics,{S,C,ledger,refs}=E.context(),base=E.open("p02f-v2"),s=base.state,policy="p03-owner-2026-12-20",bytes=E.serialize(base),cs=new Map(s.roster.cohorts.map(c=>[c.id,c])),by=(a,id)=>a.find(x=>x.id===id),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),site=(w,id)=>by(w.state.sites,id),group=(w,id)=>by(w.state.groups,id),lot=(w,id)=>by(w.state.roster.lots,id),foot=l=>{const c=cs.get(l.cohortId);return c.kind==="ordinary"&&c.domain==="personnel"&&!c.roleStockId&&["HI","LI","AR","PH","LE","HO"].includes(c.code?.slice(1))};
const order=(w,e)=>E.order(w,{policy,reason:"M1 gate disposable test",...e}),month=w=>order(w,{kind:"end-month"}),down=(w,group,site,pkg)=>order(w,{kind:"demobilize",group,site,package:pkg}),recall=(w,pkg,site,group,moves)=>order(w,{kind:"remobilize-package",package:pkg,site,group,...(moves?{moves}:{})}),
 assets=(w,g)=>w.state.roster.lots.filter(l=>l.place==="group:"+g),sig=ls=>ls.map(l=>[l.id,l.origin,l.quantity,l.cohortId,l.owner,l.custodian]).sort(),deficit=w=>sum(w.state.groups,g=>g.lastSupply?.deficit??0)+sum(w.state.sites,d=>d.lastSupply?.deficit??0);
let results=[];
function check(name,f){try{const detail=f();results.push({name,status:"PASS",detail});console.log("PASS",name,JSON.stringify(detail))}catch(e){results.push({name,status:"FAIL",detail:e.message});console.log("FAIL",name,e.message)}}
function expectHold(name,f){try{const detail=f();results.push({name,status:detail.accepted?"FAIL":"PASS",detail});console.log(detail.accepted?"FAIL":"PASS",name,JSON.stringify(detail))}catch(e){results.push({name,status:"NOT TESTED",detail:e.message});console.log("NOT TESTED",name,e.message)}}
function hold(f){try{const w=f();return {accepted:true,event:w.state.events.at(-1),packages:w.state.packages?.map(p=>({id:p.id,status:p.status}))}}catch(e){return {accepted:false,reason:e.message}}}
function conserved(w){const t=w.state;assert(S.validate(t));assert.deepEqual(t.roster.cohorts,s.roster.cohorts);assert.deepEqual(t.permissions,s.permissions);assert.equal(t.food.initial+t.food.produced-t.food.consumed-t.food.discarded,sum(t.sites,d=>d.stock)+sum(t.groups,g=>g.stock));assert(t.military.accounts.every(a=>a.issuedSP===a.convertedSP+a.constructionSP+a.purchaseSP+a.balanceSP));}
function replay(w){const b=E.serialize(w);assert.equal(E.serialize(E.resume(b)),b)}
const NH="p02b-home-11-002",FH="p02b-home-12-001",K="p02d-khand-chariots";
check("real surrendered mount: capture holds recall, local release holds until recovery, then both return",()=>{
 const a="Near Harad",b="Mordor",opts={assumption:"Disposable M1 capture fixture, not campaign data",factions:[a,b],roster:{baseline:"inactive",day:0,assumption:"Disposable cohort-custody fixture"},hexes:[{id:"0,0",q:0,r:0,terrain:"open",owner:a},{id:"1,0",q:1,r:0,terrain:"open",owner:b}],sites:[{id:"def",owner:a,hex:"0,0",stock:6000,capacity:12000,production:0,recruitCap:10,fort:0},{id:"atk",owner:b,hex:"1,0",stock:6000,capacity:12000,production:0,recruitCap:10,fort:0}],relations:[{a,b,kind:"hostile"}]};
 let w=C.create(S.create(ledger,opts));const c=w.state.roster.cohorts,rider=c.find(x=>x.faction===a&&x.domain==="personnel"&&x.kind==="ordinary"&&!x.roleStockId&&["HC","LC","CA"].includes(x.code?.slice(1))&&c.some(y=>y.faction===a&&y.kind==="pairedMount"&&y.profile===x.profile)),mount=c.find(x=>x.faction===a&&x.kind==="pairedMount"&&x.profile===rider.profile),attacker=c.find(x=>x.faction===b&&x.kind==="ordinary"&&x.domain==="personnel"&&!x.roleStockId&&["HI","LI","AR"].includes(x.code?.slice(1)));
 assert(rider&&mount&&attacker);
 for(const [id,which,groupName,stock] of [["def",[[rider,1],[mount,1]],"defender",180],["atk",[[attacker,2]],"attacker",400]]){
  const moves=which.map(([c,n])=>({lotId:w.state.roster.lots.find(l=>l.cohortId===c.id&&!l.place&&l.status==="inactive").id,quantity:n}));
  w=order(w,{kind:"deploy",site:id,moves,evidence:"test fixture"});
  const placed=which.map(([c,n])=>({lotId:w.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+id&&l.status==="inactive").id,quantity:n}));
  w=order(w,{kind:"recruit",site:id,moves:placed,evidence:"test fixture"});
  const ready=which.map(([c,n])=>({lotId:w.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+id&&l.status==="ready").id,quantity:n}));
  w=order(w,{kind:"form",site:id,group:groupName,capacity:stock,stock,moves:ready});
 }
 w=order(w,{kind:"seal"});w=month(down(w,"defender","def","audit-capture"));
 w=order(w,{kind:"march",group:"attacker",path:["0,0"]});
 const horse=w.state.roster.lots.find(l=>l.package==="audit-capture"&&l.cohortId===mount.id);
 w=order(w,{kind:"surrender-site",group:"attacker",site:"def",moves:[{lotId:horse.id,quantity:1}],evidence:"test capture of reserve mount"});
 const captured=w.state.roster.lots.find(l=>l.package==="audit-capture"&&l.status==="captured");assert(captured&&captured.place==="group:attacker");
 assert(!P.reserves(w).find(p=>p.id==="audit-capture").canRecall);
 assert.throws(()=>recall(w,"audit-capture","def","premature-capture"),/mixed package|own secure depot/);
 // Release in the same hex, through the actual custody order; living animals must regroup.
 w=order(w,{kind:"prisoner",lotId:captured.id,quantity:1,toPlace:"site:def",status:"regrouping",evidence:"test mount returned to its owner"});
 let returned=w.state.roster.lots.find(l=>l.package==="audit-capture"&&l.cohortId===mount.id);
 assert(returned&&returned.status==="regrouping"&&returned.custodian===a&&returned.place==="site:def");
 w=order(w,{kind:"march",group:"attacker",path:["1,0"]});
 assert(!P.reserves(w).find(p=>p.id==="audit-capture").canRecall);
 assert.throws(()=>recall(w,"audit-capture","def","premature-recovery"),/mixed package/);
 w=order(w,{kind:"schedule",plans:[{id:"test-mount-recovery",lotId:returned.id,quantity:1,due:w.state.day+w.state.rules.monthDays,to:"ready",evidence:"test recovery period"}]});
 w=month(w);
 returned=w.state.roster.lots.find(l=>l.package==="audit-capture"&&l.cohortId===mount.id);
 assert(returned&&returned.status==="ready");
 assert(P.reserves(w).find(p=>p.id==="audit-capture").canRecall);
 w=recall(w,"audit-capture","def","reunited");
 assert.equal(assets(w,"reunited").length,2);assert(assets(w,"reunited").every(l=>l.status==="ready"&&l.owner===a&&l.custodian===a&&!l.package));
 assert.equal(group(w,"reunited").stock,180);assert(S.validate(w.state));replay(w);
 return {capturedMount:captured.id,recoveredMount:returned.id,people:1,mounts:1,carrySP:180};
});

check("actual active freight prevents forged low commitment; paused freight releases aid",()=>{
 const args={from:"home-01",to:"p02c-84,-6",quantity:1000,evidence:"test donor consent",authorization:"audit-paused"};
 const stock=site(base,args.from).stock;
 let w=L.addPolicy(L.configure(base,{enabled:true}),{from:args.from,to:args.to,quantity:stock,priority:5});
 const p=L.data(w).policies.at(-1),q=P.aidQuote(w,args),b=E.serialize(w);
 assert.equal(q.existingCommitmentsSP,stock);assert(!q.canCommit);
 assert.throws(()=>order(w,{...q.order,committedSP:0}),/Aid must protect/);assert.equal(E.serialize(w),b);
 w=L.pausePolicy(w,p.id,true);const pause=P.aidQuote(w,args);assert.equal(pause.existingCommitmentsSP,0);assert(pause.canCommit,pause.issue);
 let donated=P.aid(w,args).next;assert.equal(site(donated,args.from).stock,stock-1000);
 assert.equal(site(donated,args.to).stock,site(w,args.to).stock+1000);
 assert.throws(()=>P.aid(donated,args),/authori[sz]ation|already/);
 conserved(donated);replay(donated);
 donated=L.pausePolicy(donated,p.id,false);
 const q2=P.aidQuote(donated,{...args,authorization:"audit-after-resume"});assert.equal(q2.existingCommitmentsSP,stock);assert(!q2.canCommit);
 return {commitmentSP:stock,pausedCommitmentSP:0,aidDeliveredSP:1000,resumedCommitmentSP:q2.existingCommitmentsSP};
});
check("unfinished relay builder cannot stand down even when its operation is paused",()=>{
 let w=L.configure(base,{enabled:true,build:true});
 const g=group(w,NH),d=site(w,"home-11"),h0=by(s.hexes,g.hex);
 const dest=s.hexes.find(h=>h.owner===g.owner&&S.dist(h,h0)===1&&s.rules.terrainCost[h.terrain]!=null&&!s.sites.some(d=>d.hex===h.id));
 assert(dest,"no eligible adjacent relay hex");
 w=L.scheduleRelays(w,[dest.id],g.id);
 const j=L.data(w).projects.at(-1),op=by(Cmd.data(w).operations,j.operation),bundle=E.serialize(w);
 assert.equal(j.done,0);assert(!P.standDownQuote(w,{group:g.id,site:d.id}).canCommit);
 assert.throws(()=>down(w,g.id,d.id,"audit-builder"),/assigned/);assert.equal(E.serialize(w),bundle);
 w=Cmd.pause(w,op.id,true);assert(!P.standDownQuote(w,{group:g.id,site:d.id}).canCommit);
 assert.throws(()=>down(w,g.id,d.id,"audit-builder"),/construction/);
 // Removing an operation explicitly removes the live construction obligation.
 w=Cmd.remove(w,op.id);const q=P.standDownQuote(w,{group:g.id,site:d.id});assert(q.canCommit,q.issue);
 w=down(w,g.id,d.id,"audit-builder-released");assert(!group(w,g.id));conserved(w);replay(w);
 return {builder:g.id,hex:dest.id,project:j.id,operation:op.id,pausedHold:true,removedThenStandDown:true};
});
check("all-foot reserve can be partially recalled twice, with no duplication",()=>{
 const g=group(base,"p02d-valueMicro-home-22-001"),d=site(base,"home-22"),l=assets(base,g.id).find(l=>foot(l)&&l.quantity===48);assert(l);
 let w=order(base,{kind:"split",group:g.id,newGroup:"test-foot",capacity:2880,stock:2880,moves:[{lotId:l.id,quantity:48}]});
 w=month(down(w,"test-foot",d.id,"audit-foot"));
 const f=w.state.roster.lots.find(l=>l.package==="audit-foot");assert.equal(f.quantity,48);
 w=recall(w,"audit-foot",d.id,"audit-one",[{lotId:f.id,quantity:1}]);
 assert.equal(assets(w,"audit-one")[0].quantity,1);
 const remaining=w.state.roster.lots.find(l=>l.package==="audit-foot");assert.equal(remaining.quantity,47);
 assert.throws(()=>recall(w,"audit-foot",d.id,"audit-overdraw",[{lotId:remaining.id,quantity:48}]),/not an available part/);
 w=recall(w,"audit-foot",d.id,"audit-rest");
 assert.equal(assets(w,"audit-rest")[0].quantity,47);assert.equal(group(w,"audit-one").stock+group(w,"audit-rest").stock,2880);
 assert(!P.reserves(w).some(p=>p.id==="audit-foot"));conserved(w);replay(w);
 return {first:1,remaining:47,carrySP:2880};
});
check("real pending relay berth is protected even before recurring freight activation",()=>{
 const g=group(base,"p02b-home-06-001"),source=site(base,"home-07"),d=site(base,"home-06"),l=assets(base,g.id).find(l=>foot(l)&&l.quantity>=1000);
 assert(l);const id="audit-berth-foot",n=1000,carry=n*60,monthly=n*30;
 let w=order(base,{kind:"split",group:g.id,newGroup:id,capacity:carry,stock:carry,moves:[{lotId:l.id,quantity:n}]});
 w=month(w);assert.equal(group(w,id).stock,monthly);
 // Monthly issue may fill the foreign recipient; make room through actual domestic freight.
 const recipient=site(w,"home-31"),receiver=site(w,"p02c-58,24"),room=recipient.capacity-recipient.stock;
 if(room<1000){const path=S.route(w.state,recipient.owner,recipient.hex,receiver.hex,{freight:true});assert(path&&receiver.capacity-receiver.stock>=1000-room);w=order(w,{kind:"freight",from:recipient.id,to:receiver.id,quantity:1000-room,path:path.path});}
 const route=S.route(w.state,g.owner,source.hex,d.hex,{freight:true});assert(route&&route.edges<=w.state.rules.freightRange);
 w=L.configure(w,{enabled:true,build:true,autoReplan:false});
 w=Cmd.add(w,{kind:"assemble",name:"Audit receiving berth",ids:[id],target:{type:"hex",id:d.hex},radius:0,autoLoad:true});
 const op=Cmd.data(w).operations.at(-1),survey={operation:op.id,autofreight:true,operationDemand:monthly,routed:monthly,lines:[{from:source.id,to:d.hex,path:route.path,quantity:monthly,legs:[{from:source.hex,to:d.hex,path:route.path}],missing:[]}],assignments:[{id,hex:d.hex}],marchStops:[d.hex],issue:null};
 w=L.scheduleParallel(w,survey);
 assert.equal(L.data(w).networks.at(-1).activated,false);
 assert.equal(L.obligations(w,d.id),monthly);
 const args={from:d.id,to:"home-31",quantity:1000,evidence:"test donor consent",authorization:"audit-berth-aid"},q=P.aidQuote(w,args);
 assert.equal(q.existingCommitmentsSP,monthly);assert(q.canCommit,q.issue);
 assert.throws(()=>order(w,{...q.order,committedSP:monthly-1}),/Aid must protect/);
 const x=P.aid(w,args).next;assert.equal(site(x,d.id).stock,site(w,d.id).stock-1000);assert.equal(L.obligations(x,d.id),monthly);conserved(x);replay(x);
 return {pendingBerthSP:monthly,aidSP:1000,routeEdges:route.edges,protectedAfterAidSP:L.obligations(x,d.id)};
});
check("approved supply trains coexist with paid whole-package stand-down and recall",()=>{
 let w=order(base,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,evidence:"Owner-approved train baseline 2026-12-20"});
 const b=month(w),q=P.standDownQuote(w,{group:NH,package:"audit-train-nh"});assert(q.canCommit,q.issue);
 w=month(down(w,NH,"home-11","audit-train-nh"));assert.equal(deficit(w),0);
 assert.equal(sum(b.state.groups,g=>g.lastSupply.need)+sum(b.state.sites,d=>d.lastSupply.need)-sum(w.state.groups,g=>g.lastSupply.need)-sum(w.state.sites,d=>d.lastSupply.need),q.reliefPerMonthSP);
 const r=recall(w,"audit-train-nh","home-11","audit-train-back");
 assert.deepEqual(sig(assets(base,NH)),sig(assets(r,"audit-train-back")));assert.equal(group(r,"audit-train-back").stock,60*S.demand(r.state,group(r,"audit-train-back")));
 conserved(r);replay(r);return {rangeKm:r.state.trains.rangeKm,monthlyReliefSP:q.reliefPerMonthSP,recallSP:group(r,"audit-train-back").stock};
});
assert.equal(E.serialize(base),bytes);
console.log(JSON.stringify({pass:results.filter(x=>x.status==="PASS").length,fail:results.filter(x=>x.status==="FAIL").length,notTested:results.filter(x=>x.status==="NOT TESTED").length}));
if(results.some(x=>x.status!=="PASS"))process.exitCode=1;
