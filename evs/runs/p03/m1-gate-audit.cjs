"use strict";
// Independent P03 gate probes; only disposable journal branches of p02f-v2.
// Run from evs/: node runs/p03/m1-gate-audit.cjs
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
let dual,nh,kh;
check("two whole Harad packages at different depots, one paid month, sequential recall and combined selection",()=>{
 const q=P.standDownQuote(base,{group:NH,package:"audit-nh"});assert(q.canCommit);assert.equal(E.serialize(base),bytes);
 dual=down(down(base,NH,"home-11","audit-nh"),FH,"home-13","audit-fh");dual=month(dual);assert.equal(deficit(dual),0);
 nh=dual;
 assert.equal(P.reserves(dual).filter(p=>["audit-nh","audit-fh"].includes(p.id)).length,2);
 assert(!P.reserveSites(dual,"factions:Near Harad|Far Harad").some(d=>["home-11","home-13"].includes(d.id)));
 assert.throws(()=>P.draftExpedition(dual,{scope:"factions:Near Harad|Far Harad",sites:["home-11","home-13"],recruits:18000,target:site(dual,"home-11").hex}),/reserve muster sites/);
 let w=recall(dual,"audit-nh","home-11","audit-near-back");w=recall(w,"audit-fh","home-13","audit-far-back");
 assert.deepEqual(sig(assets(base,NH)),sig(assets(w,"audit-near-back")));assert.deepEqual(sig(assets(base,FH)),sig(assets(w,"audit-far-back")));
 assert(P.eligible(w,"factions:Near Harad|Far Harad").filter(g=>g.id.startsWith("audit-")).length===2);
 conserved(w);replay(w);assert.equal(deficit(month(w)),0);return {automatedPackageExpeditionUnsupported:true,nearPeople:sum(assets(w,"audit-near-back").filter(l=>cs.get(l.cohortId).domain==="personnel"),l=>l.quantity),farPeople:sum(assets(w,"audit-far-back").filter(l=>cs.get(l.cohortId).domain==="personnel"),l=>l.quantity),zeroDeficit:true};
});
expectHold("mixed Near Harad package cannot recall just one ordinary-foot lot",()=>{
 const l=nh.state.roster.lots.find(l=>l.package==="audit-nh"&&foot(l));assert(l);return hold(()=>recall(nh,"audit-nh","home-11","audit-illegal-partial",[{lotId:l.id,quantity:1}]));
});
check("damaged Khand hardware blocks stand-down and full recall; actual disposition",()=>{
 const l=assets(base,K).find(l=>cs.get(l.cohortId).domain==="hardware"),damaged=order(base,{kind:"disposition",moves:[{lotId:l.id,quantity:1,to:"damaged"}],evidence:"test damaged chariot"});assert.throws(()=>down(damaged,K,"home-17","audit-ineligible"),/not ready/);
 kh=month(down(base,K,"home-17","audit-khand"));
 const h=kh.state.roster.lots.find(l=>l.package==="audit-khand"&&cs.get(l.cohortId).domain==="hardware");
 const damagedReserve=order(kh,{kind:"disposition",moves:[{lotId:h.id,quantity:1,to:"damaged"}],evidence:"test damage in reserve"});
 assert.throws(()=>recall(damagedReserve,"audit-khand","home-17","audit-damaged"),/not an available part|damaged/);conserved(damagedReserve);replay(damagedReserve);
 return {hardware:h.id,damagedQuantity:1};
});
check("delayed and conditional stock cannot be recalled as nonexistent reserve packages",()=>{
 const delayed=s.roster.lots.find(l=>l.owner==="Númenórean relief (1700)"&&l.status==="inactive"&&l.place);
 const cond=s.roster.lots.find(l=>l.status==="inactive"&&l.place&&cs.get(l.cohortId).conditional);
 assert.throws(()=>order(base,{kind:"recruit",site:delayed.place.slice(5),moves:[{lotId:delayed.id,quantity:1}],evidence:"test"}),/secure site/);
 for(const l of [delayed,cond])assert.throws(()=>recall(base,"audit-no-package",l.place.slice(5),"audit-impossible",[{lotId:l.id,quantity:1}]),/package's own secure depot/);
 return {delayedRelease:s.genesis.releaseTurn[delayed.owner],conditional:cond.owner};
});
expectHold("direct workspace order cannot stand down an army assigned to active operation",()=>{
 const op=Cmd.add(base,{kind:"defend",name:"M1 audit defend",ids:[NH],target:{type:"hex",id:group(base,NH).hex},radius:0});
 assert(!P.standDownQuote(op,{group:NH}).canCommit);return hold(()=>down(op,NH,"home-11","audit-assigned"));
});
expectHold("aid cannot take already committed recurring freight without explicit reallocation",()=>{
 const args={from:"home-01",to:"p02c-84,-6",quantity:1000,evidence:"test consent",authorization:"audit-committed"},stock=site(base,args.from).stock;
 let w=L.configure(base,{enabled:true});w=L.addPolicy(w,{from:args.from,to:args.to,quantity:stock,priority:5});
 const p=L.data(w).policies.at(-1),q=P.aidQuote(w,args);assert(p.quantity===stock&&!p.paused);
 if(!q.canCommit)return {accepted:false,issue:q.issue,existingPolicySP:p.quantity};
 try{const next=P.aid(w,args).next;return {accepted:true,existingPolicySP:p.quantity,donorBeforeSP:stock,donorAfterSP:site(next,args.from).stock,quotedProtectedSP:q.protectedSP,committedSP:q.order.committedSP}}catch(e){return {accepted:false,issue:e.message}}
});
check("recall stock hold then real authorised aid delivery from zero stock via real orders",()=>{
 // Lórinand's home-22 is small enough to empty after monthly issue, without changing genesis.
 const id="p02d-valueMicro-home-22-001",dest="home-22",other="home-21",donor="conditional-46",a=site(base,dest).owner,b=site(base,donor).owner;
 // 48 foot picked from a real ready lot; test quantity not a gameplay parameter.
 const l=assets(base,id).find(l=>foot(l)&&l.quantity===48);assert(l);const n=l.quantity,need=n*60;
 let w=order(base,{kind:"split",group:id,newGroup:"audit-recall-foot",capacity:need,stock:need,moves:[{lotId:l.id,quantity:n}]});
 w=month(down(w,"audit-recall-foot",dest,"audit-zero"));assert.equal(deficit(w),0);
 // Test-specific, explicit reciprocal supply grants, not inferred new campaign rights.
 for(const [actor,owner] of [[a,b],[b,a]])w=order(w,{kind:"permission",actor,owner,transit:false,supply:true,evidence:"M1 isolated reciprocal supply grant for this test only"});
 const homeGroup=group(w,"p02d-valueMicro-home-21-001"),d=site(w,other),room=homeGroup.capacity-homeGroup.stock;
 if(room)w=order(w,{kind:"load",group:homeGroup.id,site:other,quantity:Math.min(room,d.stock)});
 const route=S.route(w.state,a,site(w,dest).hex,site(w,other).hex,{freight:true}),qty=Math.min(site(w,dest).stock,site(w,other).capacity-site(w,other).stock,w.state.rules.edgeFreight);
 assert(route&&qty>0);w=order(w,{kind:"freight",from:dest,to:other,quantity:qty,path:route.path});
 const rest=site(w,dest).stock;assert(rest>=need&&rest<=site(w,donor).capacity-site(w,donor).stock);
 const send={from:dest,to:donor,quantity:rest,evidence:"Lórinand authorises isolated test shipment",authorization:"audit-empty"};
 const sent=P.aidQuote(w,send);assert(sent.canCommit,sent.issue);w=P.aid(w,send).next;assert.equal(site(w,dest).stock,0);
 const before=E.serialize(w);assert.throws(()=>recall(w,"audit-zero",dest,"audit-recalled"),/lacks the 60-day carry/);assert.equal(E.serialize(w),before);
 const back={from:donor,to:dest,quantity:need,evidence:"Gardens authorises isolated test return",authorization:"audit-fill"};
 const quoted=P.aidQuote(w,back);assert(quoted.canCommit,quoted.issue);assert.equal(site(w,dest).stock,0);w=P.aid(w,back).next;assert.equal(site(w,dest).stock,need);
 const recalled=recall(w,"audit-zero",dest,"audit-recalled");assert.equal(group(recalled,"audit-recalled").stock,need);assert.equal(site(recalled,dest).stock,0);
 assert(S.validate(recalled.state));assert.deepEqual(recalled.state.roster.cohorts,s.roster.cohorts);replay(recalled);
 return {initialMonth:1,emptySP:0,recallNeededSP:need,domesticFreightSP:qty,outgoingAidSP:rest,receivedAidSP:need,recallPersonnel:n,postRecallDepotSP:0};
});
check("actual aid storage and shared-edge holds (not just a quote)",()=>{
 const e="test explicit donor authorisation",q=P.aidQuote(base,{from:"home-06",to:"home-31",quantity:100001,evidence:e,authorization:"audit-edge"});
 assert.match(q.issue,/shared edge freight capacity exceeded/);
 assert.throws(()=>order(base,q.order),/shared edge freight capacity exceeded/);
 // Actual edge consumption, then a second transfer exceeds remaining shared capacity.
 const first=P.aid(base,{from:"home-06",to:"home-31",quantity:100000,evidence:e,authorization:"audit-fill-edge"}).next;
 const second=P.aidQuote(first,{from:"home-06",to:"home-31",quantity:1,evidence:e,authorization:"audit-over-edge"});assert.match(second.issue,/shared edge freight capacity exceeded/);assert.throws(()=>order(first,second.order),/shared edge freight capacity exceeded/);
 let w=order(base,{kind:"permission",actor:"Lórinand",owner:"Gardens east of Anduin",transit:false,supply:true,evidence:"Isolated gate test"});
 const storage=P.aidQuote(w,{from:"home-21",to:"conditional-46",quantity:60001,evidence:e,authorization:"audit-storage"});assert.match(storage.issue,/insufficient food or storage|insufficient stock or storage/);assert.throws(()=>order(w,storage.order),/insufficient food or storage|insufficient stock or storage/);
 conserved(first);return {edgeLimit:s.rules.edgeFreight,firstShipment:100000,secondRefused:1,recipientCapacity:site(w,"conditional-46").capacity,storageRefused:60001};
});
// Small isolated journal fixture to exercise capture, without marching across the real
// campaign map or altering its opening. It uses real ledger cohorts/ordinary orders.
expectHold("default recall must not reconstruct an incomplete mounted package after its mount is captured",()=>{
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
 w=order(w,{kind:"march",group:"attacker",path:["1,0"]});assert.equal(site(w,"def").owner,a);
 assert.throws(()=>recall(w,"audit-capture","def","audit-captured-explicit",[{lotId:captured.id,quantity:1}]),/not an available part/);
 const result=hold(()=>recall(w,"audit-capture","def","audit-rider-alone"));
 return {...result,capturedStatus:captured.status,capturedPlace:captured.place,originalRiderCode:rider.code,originalMountProfile:mount.profile};
});
check("pre-PR34 older opening and paid saves remain byte-exact, not just new self-replay",()=>{
 const old=browser(true).EVS;for(const v of ["v81a","p02e-v1","p02f-v1","p02f-v2"]){const b=old.open(v),oldBytes=old.serialize(b);assert.equal(E.serialize(E.open(v)),oldBytes);const save=old.serialize(old.order(b,{kind:"end-month",reason:"historical compatibility gate"}));assert.equal(E.serialize(E.resume(save)),save);}
 assert.equal(E.serialize(base),bytes);return {openings:4,paidSaves:4};
});
assert.equal(E.serialize(base),bytes);
fs.writeFileSync(path.join(__dirname,"m1-gate-audit-results.json"),JSON.stringify(results,null,2)+"\n");
console.log(JSON.stringify({pass:results.filter(x=>x.status==="PASS").length,fail:results.filter(x=>x.status==="FAIL").length,notTested:results.filter(x=>x.status==="NOT TESTED").length}));
