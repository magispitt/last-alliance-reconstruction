"use strict";
// Actual engine tests plus explicitly non-authoritative read-only P03 quotes.
// Updated after PR #36: the pre-implementation results remain archived in focused-results.json.
// No fabricated status transition or adjusted opening.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),{execFileSync}=require("node:child_process"),r={};
const B=require("./build_p02f_v2.cjs"),O=require("../lb/evs_opening_p02f_v2.cjs"),Q=require("../lb/economic_readiness_p03.cjs");
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(B.B.root,"browser",n),"utf8"))(r);
const E=r.EVS,P=r.EVSPlay,Cmd=r.EVSCommand,L=r.EVSLogistics,{C,S,ledger,refs}=E.context();
const zip=path.join(B.B.root,"runs/p02f/v2/p02f-v2.zip"),saved=execFileSync("unzip",["-p",zip],{maxBuffer:40*1024*1024}).toString().trim(),w=E.resume(saved),s=w.state,base=E.serialize(w),result={base:s.genesis.openingVersion,checks:[],harad:[],quotes:[]};
const check=(name,detail={})=>{result.checks.push({name,...detail});console.log("PASS",name,JSON.stringify(detail))};
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),cs=new Map(s.roster.cohorts.map(c=>[c.id,c])),by=(a,id)=>a.find(x=>x.id===id),site=id=>by(s.sites,id),lots=(t,id)=>t.roster.lots.filter(l=>l.place===id),people=(t,g)=>sum(lots(t,"group:"+g.id).filter(l=>l.status==="ready"&&cs.get(l.cohortId).domain==="personnel"),l=>l.quantity),need=t=>sum(t.groups,g=>g.lastSupply?.need??0)+sum(t.sites,d=>d.lastSupply?.need??0),deficit=t=>sum(t.groups,g=>g.lastSupply?.deficit??0)+sum(t.sites,d=>d.lastSupply?.deficit??0),order=(v,x)=>C.order(v,ledger,refs,{reason:"P03 isolated verification",...x}),month=v=>order(v,{kind:"end-month"});
function conservation(v){const t=v.state;assert(S.validate(t));assert.deepEqual(t.roster.cohorts,s.roster.cohorts);assert.equal(t.food.initial+t.food.produced-t.food.consumed-t.food.discarded,sum(t.sites,d=>d.stock)+sum(t.groups,g=>g.stock));assert.equal(t.military.accounts.reduce((n,a)=>n+a.issuedSP,0),t.military.accounts.reduce((n,a)=>n+a.convertedSP+a.constructionSP+a.purchaseSP+a.balanceSP,0));}
assert.equal(base,saved);assert.equal(E.serialize(E.open("p02f-v2")),saved);assert.equal(E.serialize(C.create(O.opening(ledger,refs,B.source))),saved);assert(S.validate(s));
const ready=s.roster.lots.filter(l=>l.status==="ready");for(const [domain,n] of Object.entries({personnel:1041952,creature:122677,hardware:1623}))assert.equal(sum(ready.filter(l=>cs.get(l.cohortId).domain===domain),l=>l.quantity),n);
assert(ready.every(l=>!cs.get(l.cohortId).conditional&&s.turn>=(s.genesis.releaseTurn?.[l.owner]??0)));
const stationary=month(w);assert.equal(deficit(stationary.state),0);conservation(stationary);check("actual full activation and paid stationary month",{formations:s.groups.length,upkeepSP:need(stationary.state)});
for(const [owner,ids,siteId] of [["Near Harad",["p02b-home-11-004","p02b-home-11-005"],"p02c-117,62"],["Far Harad",["p02b-home-12-004","p02b-home-12-005"],"p02c-121,80"]]){
 const d=site(siteId),gs=s.groups.filter(g=>ids.includes(g.id)),scope="faction:"+owner,all=P.eligible(w,scope);
 assert(ids.every(id=>all.some(g=>g.id===id)));assert.equal(gs.length,2);assert(gs.every(g=>g.hex===d.hex&&g.stock===60*S.demand(s,g)));
 const personnel=sum(gs,g=>people(s,g)),daily=sum(gs,g=>S.demand(s,g));assert(personnel>=18000);
 const draft=P.draft(w,{scope,ids,target:d.hex,kind:"march"});assert.equal(draft.issue,null);assert.equal(draft.next.state,w.state);assert.equal(P.reserveSites(w,scope).length,0);
 assert.throws(()=>P.draftExpedition(w,{scope,sites:[siteId],recruits:18000,target:d.hex}),/reserve muster sites/);
 const row={owner,activePersonnel:sum(all,g=>people(s,g)),groups:ids,selectedPersonnel:personnel,carriedSP:sum(gs,g=>g.stock),monthlyDemandSP:30*daily,site:siteId,siteRecruitCap:d.recruitCap,locatedEligibleReserveSites:0};
 result.harad.push(row);check(owner+" selects already-active provisioned expedition >=18k (not route proof)",row);
}
assert(P.eligible(w,"factions:Near Harad|Far Harad").length===14);assert(P.scopes(w,{reserves:true}).some(a=>a[0]==="factions:Near Harad|Far Harad"));
check("combined Harad selection and cancelled draft immutable");
const dwarves=site("home-00"),dg=by(s.groups,"p02b-home-00-001");assert(dwarves.production>=S.demand(s,dg)*30);
check("Dwarven economic issue covers local army",{site:dwarves.id,monthlyIssueSP:dwarves.production,monthlyDemandSP:S.demand(s,dg)*30});
// Full disband actually executes but does NOT demobilize. Actual month's global
// ration charge remains identical; status and physical identity unchanged.
const g=by(s.groups,"p02b-home-11-002"),d=site("home-11"),q=Q.demobilization(s,{group:g.id,site:d.id});assert.deepEqual(q.blockers,[]);result.quotes.push(q);
const beforeLots=lots(s,"group:"+g.id),dis=order(w,{kind:"disband",group:g.id,site:d.id});
assert(!by(dis.state.groups,g.id));assert.equal(by(dis.state.sites,d.id).stock,d.stock+g.stock);
for(const l of beforeLots)assert.deepEqual(by(dis.state.roster.lots,l.id),{...l,place:"site:"+d.id});
const after=month(dis);assert.equal(need(after.state),need(stationary.state));assert.equal(deficit(after.state),0);conservation(after);assert.equal(E.serialize(E.resume(E.serialize(after))),E.serialize(after));assert.equal(Cmd.reserveCapacity(dis.state,by(dis.state.sites,d.id)),0);
assert.throws(()=>Q.remobilization(dis.state,{site:d.id,moves:q.moves}),/lot unavailable/);
check("legacy disband preserves ready status and upkeep; not demobilization",{group:g.id,people:q.personnel,creatures:q.creatures,monthlyUpkeepStillSP:q.monthlyAllInactiveReliefSP,proposedReliefIfAnimalsRemainMilitarySP:q.monthlyReliefIfAnimalsRemainMilitarySP,globalUpkeepSP:need(after.state)});
// The previously absent P03 order now exists. Use the runtime (workspace guards)
// under the approved policy and compare to the real legacy disband baseline above.
const policy="p03-owner-2026-12-20",pkg="readiness-near-harad",backId="readiness-near-harad-back";
const stand=P.standDownQuote(w,{group:g.id,site:d.id,package:pkg});assert(stand.canCommit,stand.issue);assert.equal(stand.returnSP,g.stock);
const stood=E.order(w,stand.order);assert(!by(stood.state.groups,g.id));assert.equal(by(stood.state.sites,d.id).stock,d.stock+g.stock);
const held=stood.state.roster.lots.filter(l=>l.package===pkg);assert.equal(held.length,beforeLots.length);
for(const l of beforeLots){const r=by(held,l.id);assert(r);assert.equal(r.quantity,l.quantity);assert.equal(r.status,cs.get(l.cohortId).domain==="creature"?"ready":"inactive");assert.equal(r.place,"site:"+d.id);}
assert.throws(()=>P.recall(stood,{package:pkg,group:backId}),/one paid month/);
const paid=E.order(stood,{kind:"end-month",reason:"P03 readiness paid month"});assert.equal(deficit(paid.state),0);assert.equal(need(stationary.state)-need(paid.state),q.monthlyReliefIfAnimalsRemainMilitarySP);
assert.equal(P.reserves(paid).find(p=>p.id===pkg).canRecall,true);
const recalled=P.recall(paid,{package:pkg,group:backId}).next;const back=by(recalled.state.groups,backId);
assert.equal(back.stock,60*S.demand(recalled.state,back));
for(const l of beforeLots){const restored=by(recalled.state.roster.lots,l.id);assert.equal(restored.quantity,l.quantity);assert.equal(restored.status,"ready");assert.equal(restored.place,"group:"+backId);assert(!restored.package);}
assert.equal(by(paid.state.sites,d.id).stock-by(recalled.state.sites,d.id).stock,back.stock);assert.deepEqual(recalled.state.military,paid.state.military);conservation(recalled);
assert.equal(E.serialize(E.resume(E.serialize(recalled))),E.serialize(recalled));check("actual approved demobilization, paid relief with animals fed, 60-day recall and conserved replay",{policy,group:g.id,people:q.personnel,animals:q.creatures,exactReturnSP:g.stock,monthlyReliefSP:q.monthlyReliefIfAnimalsRemainMilitarySP,recallSP:back.stock});
// Whole group quote at depot with zero recruitment capacity; carried stock
// can't be consumed or magically stored. Khand preserves entire chariot package.
const gw=by(s.groups,"p02b-home-08-003"),gwsite=site("p02c-124,-22"),eq=Q.demobilization(s,{group:gw.id,site:gwsite.id});
assert(eq.blockers.includes("storage")&&gwsite.recruitCap===0);result.quotes.push(eq);assert.throws(()=>order(w,{kind:"disband",group:gw.id,site:gwsite.id}),/storage/);
const k=by(s.groups,"p02d-khand-chariots"),kq=Q.demobilization(s,{group:k.id,site:"home-17"});assert.equal(kq.personnel,2348);assert.equal(kq.creatures,2348);assert.equal(kq.hardware,1174);assert.equal(kq.dailySP,7044);result.quotes.push(kq);
assert.throws(()=>Q.demobilization(s,{group:k.id,site:"home-17",moves:[{lotId:kq.moves[0].lotId,quantity:1}]}),/partial mixed/);
check("whole Khand package quote and split/overflow refusals",{chariotPackage:{people:kq.personnel,animals:kq.creatures,hardware:kq.hardware},zeroCapSite:gwsite.id,storageRequiredSP:eq.returnSP,roomSP:eq.siteRoomSP});
// Partial ordinary foot, actual transfer preserves active status and charge.
// Test quantity is an explicit fixture selection, not a gameplay parameter.
const gg=by(s.groups,"p02b-home-08-002"),gd=site("home-08"),gl=lots(s,"group:"+gg.id).find(l=>{const c=cs.get(l.cohortId);return c.kind==="ordinary"&&c.domain==="personnel"&&["HI","LI","AR","PH","LE","HO"].includes(c.code?.slice(1))&&l.quantity>100});
assert(gl);const partial=Q.demobilization(s,{group:gg.id,site:gd.id,moves:[{lotId:gl.id,quantity:100}]});assert.equal(partial.personnel,100);assert(!partial.full);assert.equal(partial.monthlyAllInactiveReliefSP,3000);result.quotes.push(partial);
const trans=order(w,{kind:"transfer",from:"group:"+gg.id,to:"site:"+gd.id,moves:partial.moves});assert.equal(sum(lots(trans.state,"site:"+gd.id).filter(l=>l.cohortId===gl.cohortId&&l.status==="ready"),l=>l.quantity),sum(lots(s,"site:"+gd.id).filter(l=>l.cohortId===gl.cohortId&&l.status==="ready"),l=>l.quantity)+100);
assert.equal(need(month(trans).state),need(stationary.state));assert.throws(()=>Q.demobilization(s,{group:gg.id,site:gd.id,moves:[{lotId:gl.id,quantity:gl.quantity+1}]}),/unavailable/);
check("partial transfer is not demobilisation; overdraw rejected",{group:gg.id,selected:100,quotedMonthlyReliefSP:3000});
// Delayed and conditional lots remain blocked, not manufactured or activated.
const delay=s.roster.lots.find(l=>l.owner==="Númenórean relief (1700)"&&l.status==="inactive"&&l.place);
assert.throws(()=>Q.remobilization(s,{site:delay.place.slice(5),moves:[{lotId:delay.id,quantity:1}]}),/not released/);
assert.throws(()=>order(w,{kind:"recruit",site:delay.place.slice(5),moves:[{lotId:delay.id,quantity:1}],evidence:"P03 rejection test"}),/secure site/);
const cond=s.roster.lots.find(l=>l.status==="inactive"&&l.place&&cs.get(l.cohortId).conditional&&!(s.genesis.releaseTurn[l.owner]>0));
if(cond){assert.throws(()=>Q.remobilization(s,{site:cond.place.slice(5),moves:[{lotId:cond.id,quantity:1}]}),/conditional|secure own/)}
check("delayed and conditional reserve quote refuses unapproved stock",{delayed:delay.owner,releaseTurn:s.genesis.releaseTurn[delay.owner],locatedConditionalFixture:!!cond});
// Real, already-lawful foreign supply corridor at opening. No new rights.
const a=site("home-01"),b=site("p02c-84,-6"),route=S.route(s,a.owner,a.hex,b.hex,{freight:true});assert(route&&route.edges<=s.rules.freightRange);
const args={from:a.id,to:b.id,quantity:1000,path:route.path,consented:true,reserveDays:L.data(w).reserveDays,committedSP:0};
assert.equal(L.projectedRisk(w).length,0);const aq=Q.aid(s,args);assert.deepEqual(aq.blockers,[]);assert.throws(()=>Q.aid(s,{...args,consented:false}),/consent/);
assert(Q.aid(s,{...args,committedSP:a.stock}).blockers.includes("donor protected stock"));
assert(Q.aid(s,{...args,quantity:b.capacity-b.stock+1}).blockers.includes("recipient storage"));
assert(Q.aid(s,{...args,quantity:a.stock+1}).blockers.includes("donor protected stock"));
const revoke=order(w,{kind:"permission",actor:a.owner,owner:b.owner,transit:false,supply:false,evidence:"Disposable refused aid test"});assert(Q.aid(revoke.state,args).blockers.includes("invalid supply route"));
const aidArgs={from:a.id,to:b.id,quantity:args.quantity,authorization:"readiness-regate-aid",evidence:"Disposable explicit donor consent for regression"};const actualQuote=P.aidQuote(w,aidArgs);assert(actualQuote.canCommit,actualQuote.issue);assert.equal(actualQuote.protectedSP,aq.protectedSP);assert.throws(()=>E.order(w,{...actualQuote.order,consent:{donor:a.owner,evidence:""}}),/authorisation/);const gift=P.aid(w,aidArgs).next;assert.equal(gift.state.events.at(-1).kind,"aid");assert.equal(by(gift.state.sites,a.id).stock,a.stock-1000);assert.equal(by(gift.state.sites,b.id).stock,b.stock+1000);assert.deepEqual(gift.state.military,s.military);assert.deepEqual(gift.state.food,s.food);const gm=month(gift);conservation(gm);assert.equal(deficit(gm.state),0);assert.equal(E.serialize(E.resume(E.serialize(gm))),E.serialize(gm));
check("actual lawful cross-faction aid, donor protection quotation, refusal, inadequate storage/funds, paid month and replay",{quote:aq,actualOrder:gift.state.events.at(-1).kind,path:route.path,fullWorldDeficitSP:deficit(gm.state)});
// Prior genesis/save replay. Existing legacy expedition tests run in full suite.
for(const version of ["v81a","p02e-v1","p02f-v1"]){const old=E.open(version),bytes=E.serialize(old),paid=E.serialize(month(old));assert.equal(E.serialize(E.resume(bytes)),bytes);assert.equal(E.serialize(E.resume(paid)),paid);assert.equal(E.serialize(E.open(version)),bytes)}
assert.equal(E.serialize(w),base);check("exact old opening and paid save replay; p02f-v2 input immutable");
result.gate="Focused readiness checks only; see appended runs/p03/m1-gate.md for gate verdict.";
fs.writeFileSync(path.join(B.B.root,"runs/p03/focused-results-regate.json"),JSON.stringify(result,null,2)+"\n");
