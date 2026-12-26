"use strict";
const H=require("./common.cjs"),F=require("./fixtures.cjs"),{assert,path,E,P,S,C,K,Cmd,L,R,T,B,base,group,site,lots,cohort,order,march,relation,permission,replay,conserved,sum,by,ledger,refs}=H,{A,D,a,b,tiny,foot,splitFoot}=F,{check,missing,finish}=H.suite();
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
 assert(b.request===null||b.exceptions.some(e=>/assign|designat|select.*(vanguard|rearguard)/i.test(e)),"skirmish identifies vanguard/rearguard but auto-requests "+sum(b.request.manifest.components,c=>c.quantity)+" people/items, both whole armies");return {class:b.encounter.id,exceptions:b.exceptions};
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
