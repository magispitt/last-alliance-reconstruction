"use strict";
const H=require("../common.cjs"),F=require("../fixtures.cjs"),{assert,path,E,P,S,C,K,Cmd,L,R,T,B,base,group,site,lots,cohort,order,march,relation,permission,replay,conserved,sum,by,ledger,refs}=H,{A,D,a,b,tiny,foot,splitFoot}=F,{check,missing,finish}=H.suite();
const tt=E.module("./tabletop_roster.cjs"),U=E.module("./unified_roster.cjs");
function battleFixture({duplicate=false,people=1200,reinforce=false}={}){
 let w=relation(base,A,D,"hostile");w=permission(w,D,"Men of Minhiriath and Enedwaith");
 w=splitFoot(w,a,"audit-dunland",people);w=splitFoot(w,b,"audit-eregion",people);
 if(reinforce){w=splitFoot(w,b,"audit-support",48);w=march(w,"audit-support","74,23");}
 if(duplicate){const l=foot(w,"audit-eregion",600);w=order(w,{kind:"split",group:"audit-eregion",newGroup:"audit-eregion-2",stock:36000,capacity:36000,moves:[{lotId:l.id,quantity:600}]});}
 w=march(w,"audit-dunland","74,24");w=march(w,"audit-eregion","74,24");
 if(duplicate)w=march(w,"audit-eregion-2","74,24");
 // Explicit referee stance settings, actual journaled movements. No edited snapshot.
 for(const id of ["audit-dunland","audit-eregion",...(duplicate?["audit-eregion-2"]:[])])w=R.posture(w,id,{stance:"offensive"});
 if(reinforce){
  const h=w.state.hexes.find(h=>Cmd.distance(h.id,"74,24")===1&&h.owner===A&&w.state.rules.terrainCost[h.terrain]!=null);
  // If the winner has no adjacent own-controlled hex, grant a named test-only neutral passage.
  const target=h??w.state.hexes.find(h=>Cmd.distance(h.id,"74,24")===1&&h.owner&&h.owner!==D&&w.state.rules.terrainCost[h.terrain]!=null&&!w.state.groups.some(g=>g.hex===h.id));
  assert(target);if(target.owner!==A)w=permission(w,A,target.owner,true,false);
  w=Cmd.add(w,{name:"Audit standing onward",kind:"assemble",ids:["audit-dunland"],target:{type:"hex",id:target.id},radius:0,autoLoad:false});
 }
 return {w,hex:"74,24"}
}
let contact;
check("real P02F v2 mid-month contact, physical brief, four-hex reinforcements and bystanders",()=>{
 contact=battleFixture({reinforce:true});const {w,hex}=contact,e=P.encounter(w,hex),brief=P.brief(w,hex,{system:"SBG"});
 assert.equal(w.state.turn,0);assert(e.day>0&&e.day<30);assert.deepEqual(brief.sides.flatMap(x=>x.groups.map(g=>g.id)).sort(),["audit-dunland","audit-eregion"]);
 for(const g of brief.sides.flatMap(s=>s.groups))assert.equal(sum(g.troops,x=>x.quantity),sum(lots(w,g.id),l=>l.quantity));
 const nearby=w.state.groups.filter(g=>S.present(w.state,g)&&!["audit-dunland","audit-eregion"].includes(g.id)&&Cmd.distance(g.hex,hex)<=4);
 assert.deepEqual([...brief.reinforcements,...brief.nonparticipants].map(x=>x.id).sort(),nearby.map(g=>g.id).sort());
 assert(brief.reinforcements.some(x=>x.id==="audit-support"&&x.distance===1));assert(brief.reinforcements.every(x=>x.distance<=4&&!brief.request?.groups.includes(x.id)));assert(brief.nonparticipants.every(x=>!brief.request?.groups.includes(x.id)));
 replay(w);conserved(w);return {day:e.day,participants:brief.sides.map(x=>x.groups.map(g=>[g.id,sum(g.troops,t=>t.quantity)])),reinforcements:brief.reinforcements,nonparticipants:brief.nonparticipants,exception:brief.exceptions};
});
function reserve(w,hex,system,id){const brief=P.brief(w,hex,{system,id,muster:true});assert(brief.request,brief.exceptions.join("; "));const q=C.battleOrder(w,ledger,refs,brief.request.request,brief.request.groups,brief.request.componentGroups);return {brief,q,trial:q.trial}}
function planFoot(m,state){
 const system=m.scopes.find(x=>x.id==="main").system,plan=[],used=new Map();
 for(const c of m.components.filter(c=>c.scope==="main")){
  const choices=refs.filter(r=>r.system===system&&r.faction===c.faction&&r.pool===c.profile&&r.priced&&(system==="SBG"?r.dimensions.personnel===1&&r.dimensions.creature===0&&r.dimensions.hardware===0:r.unit==="foot"&&!r.host));
  let left=c.quantity;
  for(const r of choices){const size=system==="SBG"?1:r.size,key=r.table+":"+r.line,items=Math.min(Math.floor(left/size),r.maxItems-(used.get(key)??0));if(items<1)continue;
   const line={id:"audit-line-"+(plan.length+1),items,members:[{componentId:c.id,quantity:items*size}],reference:{table:r.table,line:r.line},roleEvidence:"Explicit disposable reference-priced ordinary foot selection"};
   try{const packed=tt.pack(m,"main",refs,[...plan,line]);U.validateRosterRoles(state.roster,m,packed,refs);plan.push(line);used.set(key,(used.get(key)??0)+items);left-=items*size}catch(e){if(!/ordinary remainder|reference role|source-compatible|physical package|role does not match/.test(e.message))throw e;continue}if(!left)break
  }
 }
 return plan
}
let sbg;
for(const system of ["LB","WotR","SBG"])check(system+" real opening request, one reservation, actual physical counts and shared table scale",()=>{
 assert(contact,"contact fixture failed");const n=system==="LB"?3000:1200,{w,hex}=system==="LB"?battleFixture({people:n}):contact,pre=E.serialize(w),{brief,q,trial}=reserve(w,hex,system,"audit-"+system);assert.equal(E.serialize(w),pre);
 const id=q.manifest.battleId;assert.equal(trial.state.engagements.filter(e=>e.status==="reserved").length,1);assert.equal(trial.state.engagements.at(-1).id,id);
 assert.deepEqual([0,1].map(i=>sum(q.manifest.components.filter(c=>c.domain==="personnel"&&c.side===i),c=>c.quantity)),[n,n]);
 for(const g of brief.request.groups)assert.equal(sum(lots(trial,g).filter(l=>l.status==="committed"),l=>l.quantity),n);
 replay(trial);conserved(trial);let packet,roster=null,draft=trial;
 if(system==="LB"){packet=T.packet(q.manifest,null,{context:P.packetContext(brief)});assert(packet.sides.every(s=>s.totals.counters>=3));assert.equal(packet.scale,q.manifest.ordinaryAllocation.M);}
 else{const plan=planFoot(q.manifest,trial.state);assert(plan.length>=2,"no source-priced plans");draft=C.draft(trial,id,{kind:"pack",scope:"main",plan},refs);replay(draft);roster=by(draft.drafts,id).rosters.main;
  assert(roster.lines.some(l=>l.side===0)&&roster.lines.some(l=>l.side===1));assert(roster.lines.every(l=>l.reference&&Number.isFinite(l.points)));
  packet=T.packet(q.manifest,roster,{targetPoints:1500,context:P.packetContext(brief)});assert(packet.scale>=1);assert(packet.sides.every(s=>s.totals.tablePoints<=1500),"target points could not fit");assert(packet.sides.every(s=>s.totals.unpricedLines===0));
  const total=packet.sides.map(s=>s.totals.personnel+sum(s.residuals,x=>x.domain==="personnel"?x.quantity:0));assert.deepEqual(total,[1200,1200]);if(system==="SBG")sbg={w,hex,q,trial,draft,roster,id}
 }
 assert(T.html(packet).includes(id));return {system,scale:packet.scale,totals:packet.sides.map(x=>x.totals),rosterLines:roster?.lines.length??null,uncommittedReinforcements:brief.reinforcements.length};
});
check("a below-minimum LB force is refused with an explicit alternative",()=>{
 let w=tiny({variant:2});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});w=R.posture(R.posture(w,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});const b=P.brief(w,"1,0",{system:"LB"});assert.equal(b.request,null);assert(b.exceptions.some(e=>/LB minimum not met/.test(e)));return {reason:b.exceptions.find(e=>/LB minimum/.test(e))};
});
check("impossible points target is flagged instead of claiming that the packet fits",()=>{
 assert(sbg,"SBG packed fixture needed");const packet=T.packet(sbg.q.manifest,sbg.roster,{targetPoints:1});
 const max=Math.max(...packet.sides.map(x=>x.totals.tablePoints));assert(max>1);assert(!T.html(packet).includes("fits 1 pts"),"packet claims fits 1 pts, actual larger side "+max+" pts");return {target:1,max};
});
check("cancel reservation restores all physical ready quantities and stock, keeps cancelled history; replay",()=>{
 assert(sbg,"SBG reservation required");const {w,trial,id}=sbg,x=order(trial,{kind:"cancel-battle",battleId:id});assert.equal(x.state.engagements.at(-1).status,"cancelled");assert.deepEqual(x.state.food,w.state.food);assert.deepEqual(x.state.military,w.state.military);
 const hist=s=>{const m={};for(const l of s.state.roster.lots){const k=JSON.stringify([l.cohortId,l.owner,l.custodian,l.place,l.status,l.package??null]);m[k]=(m[k]??0)+l.quantity}return m};
 assert.deepEqual(hist(x),hist(w));replay(x);conserved(x);assert.throws(()=>order(x,{kind:"cancel-battle",battleId:id}),/not reserved/);return {battle:id,restored:2400}
});
let settled;
check("quick result actual TTRPG roster: exact per-side casualties once, wounded/captives/regrouping, settlement and replay",()=>{
 assert(sbg,"SBG reservation required");const {draft,id,roster,q}=sbg;
 const r=B.quick(q.manifest,roster,{sides:[{dead:7,wounded:5},{dead:11,captured:3}],survivors:["ready","regrouping"]});
 let x=C.draft(draft,id,{kind:"tabletop",scope:"main",event:{fieldPossession:0,fieldStatus:"Disposable referee result",removals:[],reports:r.reports,residualReports:r.residualReports,withdrawals:[]}},refs);replay(x);
 x=C.draft(x,id,{kind:"reserves",event:{reports:[]}},refs);x=C.draft(x,id,{kind:"finalize"},refs);replay(x);
 const f=by(x.drafts,id).fates,custody=Object.fromEntries(f.rows.filter(x=>x.counts.captured).map(x=>[x.componentId,"unknown"]));
 const y=C.settle(x,ledger,refs,id,custody,{});settled=y;assert.equal(y.state.engagements.at(-1).status,"settled");assert(!by(y.drafts,id));
 const counts=(side,status)=>sum(y.state.roster.lots.filter(l=>l.battleId===id&&l.status===status&&q.manifest.components.find(c=>c.id===l.componentId)?.side===side),l=>l.quantity);
 assert.equal(counts(0,"dead"),7);assert.equal(counts(0,"wounded"),5);assert.equal(counts(1,"dead"),11);assert.equal(counts(1,"captured"),3);assert.equal(counts(1,"regrouping"),1186);
 assert(y.state.roster.lots.filter(l=>l.battleId===id&&l.status==="captured").every(l=>l.custodian==="unknown"&&l.place==="field:"+sbg.hex));
 assert.throws(()=>C.settle(y,ledger,refs,id,custody,{}),/finalize draft/);replay(y);conserved(y);
 return {battle:id,dead:[7,11],wounded:5,captured:3,regrouping:1186,field:y.state.engagements.at(-1).field};
});
check("post-settlement campaign does not immediately repeat the same resolved encounter",()=>{
 assert(settled,"settlement required");let w=settled;assert(Cmd.data(w).operations.some(o=>o.name==="Audit standing onward"&&!o.paused));let r=P.run(w,{maxMonths:1});
 assert.notEqual(r.event.kind,"contact","settlement left same hostile contact at "+r.event.hex+"; run stops again despite recorded field possession; no withdrawal applied");return {event:r.event.kind}
});
check("explicit lawful retreat and dated recovery preserve captives, allow real standing march and month payment",()=>{
 assert(settled,"settlement required");let w=settled;const loser="audit-eregion",p=Cmd.plan(w.state,group(w,loser),{kind:"withdraw",target:{type:"hex",id:sbg.hex},radius:0,autoLoad:true});assert(p.retreat,p.problem);w=order(w,{kind:"retreat",group:loser,to:p.retreat});
 assert.equal(S.contacts(w.state).filter(c=>c.hex===sbg.hex).length,0);
 const wounded=w.state.roster.lots.find(l=>l.battleId===sbg.id&&l.status==="wounded");assert(wounded);w=order(w,{kind:"schedule",plans:[{id:"audit-rehab",lotId:wounded.id,quantity:1,due:w.state.day+w.state.rules.monthDays,to:"regrouping",evidence:"Disposable documented test recovery"}]});
 const op=Cmd.data(w).operations.find(o=>o.name==="Audit standing onward");assert(op&&!op.paused);let r=F.continueRun(w);assert(r.next.state.turn>w.state.turn,r.event.text);assert.equal(by(r.next.state.roster.plans,"audit-rehab").status,"applied");assert.equal(group(r.next,"audit-dunland").hex,op.target.id,"standing order did not resume after explicit retreat");
 assert.equal(sum(r.next.state.roster.lots.filter(l=>l.battleId===sbg.id&&l.status==="captured"),l=>l.quantity),3);replay(r.next);conserved(r.next);return {event:r.event.kind,turn:r.next.state.turn,winner:group(r.next,"audit-dunland").hex,retreat:p.retreat,recovery:"applied"}
});
check("same troop source across two local armies is responsibly blocked rather than double counted",()=>{
 const x=battleFixture({duplicate:true}),brief=P.brief(x.w,x.hex,{system:"SBG"});assert.equal(brief.request,null);assert(brief.exceptions.some(s=>/same source|merge first|merge groups/.test(s)),brief.exceptions.join("; "));assert(brief.sides.some(s=>s.groups.length===2));return {groups:brief.sides.map(s=>s.groups.map(g=>g.id)),exception:brief.exceptions.find(s=>/merge/.test(s))};
});
check("meeting engagement/skirmish requires actual designated vanguard/rearguard, not automatic full-roster commitment",()=>{
 let w=tiny({variant:1});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});w=R.posture(R.posture(w,"a-army",{stance:"offensive"}),"b-army",{stance:"evasive"});const b=P.brief(w,"1,0");assert.equal(b.encounter.id,"skirmish");
 assert(b.request===null||b.exceptions.some(e=>/assign|designat|select.*(vanguard|rearguard)/i.test(e)),"skirmish identifies vanguard/rearguard but auto-requests "+sum(b.request?.manifest?.components??[],c=>c.quantity)+" people/items, both whole armies");return {class:b.encounter.id,exceptions:b.exceptions};
});
check("nearby neutral formation is listed but not committed",()=>{
 let w=tiny({variant:2,third:true});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});w=R.posture(R.posture(w,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});const b=P.brief(w,"1,0",{system:"SBG"});assert(b.nonparticipants.some(x=>x.id==="0-third"&&x.distance===1));assert(!b.request?.groups.includes("0-third"));return {bystanders:b.nonparticipants}
});
check("allied hostile-to-opponent third party joins correct side",()=>{
 let w=tiny({third:true,thirdAllied:true});w=order(w,{kind:"march",group:"0-third",path:["1,0"]});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});
 const b=P.brief(w,"1,0",{system:"SBG"});assert(b.sides.some(s=>s.groups.some(g=>g.id==="a-army")&&s.groups.some(g=>g.id==="0-third")));assert(!b.nonparticipants.some(g=>g.id==="0-third"));replay(w);return {sides:b.sides.map(s=>s.groups.map(g=>g.id)),exceptions:b.exceptions}
});
check("neutral third party sorted first does not hide actual two-sided contact; listed as bystander",()=>{
 let w=tiny({third:true});w=permission(w,"Dunlending ancestors","Mordor");w=order(w,{kind:"march",group:"0-third",path:["1,0"]});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});assert.equal(S.contacts(w.state).length,1);
 const b=P.brief(w,"1,0",{system:"SBG"});assert(b.nonparticipants.some(g=>g.id==="0-third"));assert(!b.request?.groups.includes("0-third"));return {nonparticipants:b.nonparticipants}
});
check("sieged depot brief accounts for actual unformed defenders (not just depot stock) and reserve links siege",()=>{
 let w=tiny({fort:1,garrison:24});w=R.posture(R.posture(w,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});w=order(w,{kind:"siege",group:"a-army",site:"b",siege:"audit-siege"});const b=P.brief(w,"1,0",{system:"SBG"}),ready=w.state.roster.lots.filter(l=>l.place==="site:b"&&l.status==="ready");
 assert.equal(sum(ready,l=>l.quantity),24);assert(b.garrison.some(g=>g.id==="b"));const q=reserve(w,"1,0","SBG","siege-battle");assert.equal(q.trial.state.engagements.at(-1).siege,"audit-siege");
 assert(b.garrison.some(g=>g.troops?.length||g.ready||g.personnel),"garrison list has no physical defender counts: "+JSON.stringify(b.garrison));return {garrison:b.garrison,siege:q.trial.state.engagements.at(-1).siege};
});
check("stood-down reserve package at battle hex is never committed or activated",()=>{
 let w=tiny({variant:2});const l=foot(w,"b-army",8);w=order(w,{kind:"split",group:"b-army",newGroup:"reserve-det",stock:480,capacity:480,moves:[{lotId:l.id,quantity:8}]});w=order(w,{kind:"demobilize",policy:"p03-owner-2026-12-20",group:"reserve-det",site:"b",package:"test-reserve"});
 const original=w.state.roster.lots.filter(l=>l.package==="test-reserve");w=R.posture(R.posture(w,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});const b=P.brief(w,"1,0",{system:"SBG"});assert(!b.sides.flatMap(s=>s.groups).some(g=>g.id==="reserve-det"));
 const r=reserve(w,"1,0","SBG","reserve-exclusion");assert.deepEqual(r.trial.state.roster.lots.filter(l=>l.package==="test-reserve"),original);assert.equal(sum(r.q.manifest.components.filter(c=>c.domain==="personnel"),c=>c.quantity),88);replay(r.trial);return {reservePersonnel:8,reserved:88};
});
check("enemy army cuts actual train line; isolated army consumes carry, not depot stock",()=>{
 let w=tiny({terrain:"open"});w=relation(w,"Eregion","Mordor","allied");w=permission(w,"Eregion","Mordor",true,true);
 w=order(w,{kind:"march",group:"b-army",path:["0,0","-1,0"]});w=order(w,{kind:"march",group:"a-army",path:["1,0","2,0"]});
 w=relation(w,"Eregion","Mordor","hostile");assert(S.trainSources(w.state,group(w,"a-army")).some(s=>s.site==="a"),"uncut route must feed from own depot");
 w=order(w,{kind:"march",group:"b-army",path:["0,0","1,0"]});assert(!S.trainSources(w.state,group(w,"a-army")).some(s=>s.site==="a"));
 const a0=group(w,"a-army"),stock=site(w,"a").stock,x=order(w,{kind:"end-month"});assert.equal(site(x,"a").stock,stock);assert.equal(group(x,"a-army").stock,a0.stock-S.demand(w.state,a0)*(30-a0.marchDays));replay(x);conserved(x);return {cutHex:"1,0",isolatedCarryBefore:a0.stock,after:group(x,"a-army").stock,depotStock:stock}
});
finish(path.join(__dirname,"m4-results.json"));

// Independent adversarial checks, reusing the exact opening and battle fixtures above.
// Original 18-check results are written before this independent suite.
const adv=H.suite();
adv.check("B1 impossible and attainable targets report exact fit/overage",()=>{
 const {q,roster}=sbg,impossible=T.packet(q.manifest,roster,{targetPoints:1}),max=Math.max(...impossible.sides.map(s=>s.totals.tablePoints));
 assert.equal(impossible.targetFits,false);assert.equal(impossible.targetOverage,max-1);assert.equal(impossible.smallestTablePoints,max);assert(T.html(impossible).includes("cannot fit 1 pts"));
 const attainable=T.packet(q.manifest,roster,{targetPoints:1500});assert.equal(attainable.targetFits,true);assert(Math.max(...attainable.sides.map(s=>s.totals.tablePoints))<=1500);return {impossible:max,overage:max-1,attainable:attainable.sides.map(s=>s.totals.tablePoints)}
});
adv.check("B2 afterBattle decision, real retreat, paused loser and resumed winner",()=>{
 assert(settled);let w=settled;const loser="audit-eregion",g=group(w,loser);
 w=Cmd.add(w,{name:"Audit losing order",kind:"assemble",ids:[loser],target:{type:"hex",id:"74,23"},radius:0,autoLoad:true});
 const before=E.serialize(w),decision=P.run(w,{maxMonths:1});assert.equal(decision.event.kind,"decision");assert.equal(E.serialize(decision.next),before);
 const a=P.afterBattle(w,sbg.hex);assert.equal(E.serialize(w),before);const retreat=group(a.next,loser);assert.notEqual(retreat.hex,g.hex);assert.equal(Cmd.distance(retreat.hex,g.hex),1);assert.equal(a.next.state.events.at(-1).kind,"retreat");assert(retreat.stock<g.stock);
 const loserOp=Cmd.data(a.next).operations.find(o=>o.name==="Audit losing order"),winnerOp=Cmd.data(a.next).operations.find(o=>o.name==="Audit standing onward");assert(loserOp.paused);assert(!winnerOp.paused);
 replay(a.next);conserved(a.next);const r=F.continueRun(a.next);assert(r.next.state.turn>w.state.turn,r.event.text);assert.equal(group(r.next,"audit-dunland").hex,winnerOp.target.id);assert.equal(group(r.next,loser).hex,retreat.hex);replay(r.next);conserved(r.next);return {decision:decision.event.kind,retreat:retreat.hex,winner:winnerOp.target.id,turn:r.next.state.turn}
});
adv.check("B3 one neutral in the hex is listed exactly once, cannot block or join",()=>{
 let w=tiny({third:true,variant:2});w=permission(w,"Dunlending ancestors","Mordor");w=order(w,{kind:"march",group:"0-third",path:["1,0"]});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});
 const q=P.brief(w,"1,0",{system:"SBG"}),rows=q.nonparticipants.filter(g=>g.id==="0-third");assert.equal(rows.length,1,"neutral listed "+rows.length+" times: "+JSON.stringify(rows));assert(!q.sides.some(s=>s.groups.some(g=>g.id==="0-third")));return {rows}
});
adv.check("B3 hostile-to-both third party holds automatic reservation pending a ruling",()=>{
 let w=tiny({third:true,variant:2});w=permission(w,"Dunlending ancestors","Mordor");w=order(w,{kind:"march",group:"0-third",path:["1,0"]});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});
 w=relation(w,"Dunlending ancestors","Eregion","hostile");w=relation(w,"Dunlending ancestors","Mordor","hostile");
 const e=P.encounter(w,"1,0");assert.equal(e.classification,null);assert(e.unresolved.some(z=>/hostile to both/.test(z)));const q=P.brief(w,"1,0",{system:"SBG"});assert(!q.request,"automatic two-side request despite three-way hostility: "+JSON.stringify(q.request?.groups));return e.unresolved
});
function natural(variant,sa,sb,split=false){
 let w=tiny({variant});if(split){w=splitFoot(w,"a-army","a-vanguard",8);w=splitFoot(w,"b-army","b-vanguard",8)}
 w=R.posture(R.posture(w,"a-army",{stance:sa}),"b-army",{stance:sb});if(split){w=R.posture(R.posture(w,"a-vanguard",{stance:sa}),"b-vanguard",{stance:sb});w=order(w,{kind:"march",group:"a-vanguard",path:["1,0"]})}else w=order(w,{kind:"march",group:"a-army",path:["1,0"]});return w
}
function designate(w,cls){const e=P.encounter(w,"1,0");if(e.classification?.id===cls)return w;return P.settleEncounter(w,"1,0",{override:{id:cls,system:"SBG"},reason:"Audit explicit referee ruling"}).next}
for(const [cls,variant,sa,sb] of [["meeting-engagement",1,"offensive","offensive"],["skirmish",1,"offensive","evasive"],["rearguard-action",2,"offensive","evasive"],["rearguard-envelopment",0,"offensive","evasive"]]){
 adv.check("B4 "+cls+" actual natural hold and exact partial lot reservation",()=>{
  let w;for(let v=variant;v<variant+40;v++){const t=natural(v,sa,sb);if(P.encounter(t,"1,0").classification?.id===cls){w=t;break}if(cls==="rearguard-envelopment"){const r=natural(v,sb,sa);if(P.encounter(r,"1,0").classification?.id===cls){w=r;break}}}assert(w,"natural matrix cell not reached");
  const hold=P.brief(w,"1,0",{system:"SBG"});assert.equal(hold.encounter.id,cls);assert.equal(hold.request,null);assert(hold.restricted.length>0);assert(hold.exceptions.some(x=>/Designate/.test(x)));
  const picks=hold.sides.flatMap(s=>s.groups.flatMap(g=>g.troops.map(t=>({side:s.side,lotId:t.lot,quantity:hold.restricted.includes(s.side)?8:t.quantity})))),b=P.brief(w,"1,0",{system:"SBG",picks});
  assert(b.request,b.exceptions.join("; "));const q=C.battleOrder(w,ledger,refs,b.request.request,b.request.groups,b.request.componentGroups);
  for(const s of hold.sides){const expected=sum(picks.filter(p=>p.side===s.side),p=>p.quantity);assert.equal(sum(q.manifest.components.filter(c=>c.side===s.side&&c.domain==="personnel"),c=>c.quantity),expected);assert.equal(sum(s.groups.flatMap(g=>lots(q.trial,g.id)).filter(l=>l.status==="committed"),l=>l.quantity),expected);assert.equal(sum(s.groups.flatMap(g=>lots(q.trial,g.id)).filter(l=>l.status==="ready"),l=>l.quantity),48-expected)}
  assert.throws(()=>P.brief(w,"1,0",{system:"SBG",picks:[{...picks[0],side:1-picks[0].side},...picks.slice(1)]}),/Designated troops/);
  replay(q.trial);conserved(q.trial);return {restricted:hold.restricted,picks:picks.map(p=>[p.side,p.quantity]),committed:sum(q.manifest.components,c=>c.quantity)}
 });
}
adv.check("R6 recorded class override restricts even a naturally unrestricted contact",()=>{
 let w=natural(2,"offensive","offensive");assert.equal(P.encounter(w,"1,0").classification.id,"pitched-battle");w=designate(w,"meeting-engagement");const q=P.brief(replay(w),"1,0");assert.equal(q.encounter.id,"meeting-engagement");assert.deepEqual(q.restricted,[0,1]);assert.equal(q.request,null);return {class:q.encounter.id,restricted:q.restricted}
});
adv.check("R6 override to rearguard action without an evasive side cannot silently reserve whole armies",()=>{
 let w=natural(2,"offensive","offensive");w=designate(w,"rearguard-action");const q=P.brief(replay(w),"1,0",{system:"SBG"});assert.equal(q.encounter.id,"rearguard-action");assert(!q.request,"ambiguous rearguard override reserves "+sum(q.request?.manifest?.components??[],c=>c.quantity)+"; restricted "+JSON.stringify(q.restricted));return {restricted:q.restricted,exceptions:q.exceptions}
});
adv.check("R6 override to rearguard envelopment with both aware needs an explicit restricted side",()=>{
 let w=natural(2,"offensive","offensive");assert(P.encounter(w,"1,0").sides.every(s=>s.aware===true));w=designate(w,"rearguard-envelopment");const q=P.brief(replay(w),"1,0",{system:"SBG"});assert(!q.request,"ambiguous unaware side reserves whole armies; restricted "+JSON.stringify(q.restricted));return {restricted:q.restricted}
});
adv.check("B4 separate arriving formations designated, co-located main body remains ready",()=>{
 let w=natural(1,"offensive","offensive",true);w=designate(w,"meeting-engagement");const hold=P.brief(w,"1,0",{system:"SBG"});assert.equal(hold.request,null);
 const b=P.brief(w,"1,0",{system:"SBG",detachments:["a-vanguard","b-vanguard"]});assert(b.request,b.exceptions.join("; "));const q=C.battleOrder(w,ledger,refs,b.request.request,b.request.groups,b.request.componentGroups);
 assert.deepEqual(b.request.groups.sort(),["a-vanguard","b-vanguard"]);assert.equal(sum(q.manifest.components,c=>c.quantity),16);assert.equal(sum(lots(q.trial,"b-army").filter(l=>l.status==="ready"),l=>l.quantity),40);assert.equal(sum(lots(q.trial,"a-army").filter(l=>l.status==="ready"),l=>l.quantity),40);
 replay(q.trial);conserved(q.trial);return {groups:b.request.groups,quantity:16,mainBodies:80}
});
adv.check("B5 garrison simultaneously lists ready held defenders and excluded reserve package",()=>{
 let w=tiny({variant:2,fort:1,garrison:24});w=splitFoot(w,"b-army","reserve-det",8);w=order(w,{kind:"demobilize",policy:"p03-owner-2026-12-20",group:"reserve-det",site:"b",package:"test-reserve"});
 w=R.posture(R.posture(w,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});w=order(w,{kind:"siege",group:"a-army",site:"b",siege:"combined-siege"});const b=P.brief(w,"1,0",{system:"SBG"}),d=b.garrison.find(d=>d.id==="b");
 assert.equal(d.ready,24);assert.equal(sum(d.troops,t=>t.quantity),24);assert.equal(sum(d.reserves,t=>t.quantity),8);assert(d.reserves.every(t=>t.status==="inactive"));assert.equal(d.siege,"combined-siege");
 w=designate(w,"pitched-battle");const q=reserve(w,"1,0","SBG","combined-garrison");assert.equal(sum(q.q.manifest.components,c=>c.quantity),88);assert.deepEqual(q.trial.state.roster.lots.filter(l=>l.package==="test-reserve"),w.state.roster.lots.filter(l=>l.package==="test-reserve"));replay(q.trial);return {ready:d.ready,reserves:8,committed:88}
});
adv.finish(path.join(__dirname,"m4-adversarial-results.json"));
