"use strict";
const H=require("../common.cjs"),F=require("../fixtures.cjs"),{assert,path,E,P,S,C,R,ledger,refs,order,lots,cohort,replay,conserved,sum}=H,{tiny,splitFoot}=F,{check,finish}=H.suite();
let w=tiny({variant:1,terrain:"open"});
for(const g of ["a-army","b-army"]){w=splitFoot(w,g,g+"-small",8);w=splitFoot(w,g,g+"-medium",11);w=order(w,{kind:"merge",group:g+"-small",into:g});w=order(w,{kind:"merge",group:g+"-medium",into:g})}
w=order(w,{kind:"march",group:"a-army",path:["1,0"]});w=R.posture(R.posture(w,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});
w=P.settleEncounter(w,"1,0",{override:{id:"meeting-engagement",system:"SBG"},reason:"Test exact vanguard physical lots"}).next;replay(w);
const ready=[0,1].map(k=>lots(w,k?"b-army":"a-army").filter(l=>l.status==="ready"));
for(const rs of ready){assert.equal(rs.length,3);assert(rs.every(l=>l.cohortId===rs[0].cohortId));assert.equal(sum(rs,l=>l.quantity),48)}
const pick=ready.flatMap((rs,side)=>rs.slice(-2).map((l,i)=>({side,lotId:l.id,quantity:i?6:4})));
const clean=E.serialize(w),requestFor=system=>P.brief(w,"1,0",{system,picks:pick}).request,canon=r=>C.battleOrder(w,ledger,refs,r.request,r.groups,r.componentGroups,r.musterEvidence),totals=rs=>Object.fromEntries(rs.map(l=>[l.id,l.quantity]));
for(const system of ["SBG","WotR"])check("B4 "+system+" exact multiple same-source lot picks for both sides, cancel/replay",()=>{
 const b=requestFor(system);assert(b);assert.deepEqual(b.request.lotPicks,pick.map(({lotId,quantity})=>({lotId,quantity})));const q=canon(b);
 const reservation=q.trial.state.roster.battles.at(-1);const out=[];
 for(const k of [0,1]){const c=q.manifest.components.find(c=>c.side===k),a=reservation.allocations.find(a=>a.componentId===c.id),expected=pick.filter(p=>p.side===k).map(p=>[p.lotId,p.quantity]);
  assert.deepEqual(a.sources.map(s=>[s.lotId,s.quantity]),expected);
  const still=totals(lots(q.trial,k?"b-army":"a-army").filter(l=>l.status==="ready"));
  for(const l of ready[k])assert.equal(still[l.id]??0,l.quantity-(pick.find(p=>p.lotId===l.id)?.quantity??0));out.push({side:k,committed:10,unselected:38,picks:expected})}
 replay(q.trial);conserved(q.trial);assert.equal(E.serialize(w),clean);
 const cancel=order(q.trial,{kind:"cancel-battle",battleId:q.manifest.battleId});assert.equal(sum(lots(cancel,"a-army").filter(l=>l.status==="ready"),l=>l.quantity),48);assert.equal(sum(lots(cancel,"b-army").filter(l=>l.status==="ready"),l=>l.quantity),48);assert.deepEqual(cancel.state.food,w.state.food);assert.equal(cancel.state.engagements.at(-1).status,"cancelled");replay(cancel);conserved(cancel);
 return {system,sides:out}
});
check("B4 guided picks overdraw of same lot rejected even across duplicate picks",()=>{
 const l=ready[0].at(-1),bad=[{side:0,lotId:l.id,quantity:l.quantity},{side:0,lotId:l.id,quantity:1},pick.find(p=>p.side===1)];
 assert.throws(()=>C.tabletopRequest(w,ledger,"SBG","overdraw","1,0",bad),/overdraw/i);const b=P.brief(w,"1,0",{system:"SBG",picks:bad});assert(!b.request);assert(b.exceptions.some(e=>/overdraw/i.test(e)));return {lot:l.id,available:l.quantity,requested:l.quantity+1}
});
check("B4 guided wrong side pick rejected, invalid lot id rejected",()=>{
 const bad=[{...pick[0],side:1},...pick.slice(1)];assert.throws(()=>P.brief(w,"1,0",{system:"SBG",picks:bad}),/Designated troops/i);
 assert.throws(()=>P.brief(w,"1,0",{system:"SBG",picks:[{...pick[0],lotId:"missing-lot"},...pick.slice(1)]}),/Designated troops/i);return {hold:true}
});
function rejectCanonical(mutate){
 const b=requestFor("SBG"),detail=mutate(b.request.lotPicks);let q;
 try{q=canon(b)}catch(e){assert.match(e.message,/lot|stock|pick|selection|commitment/i);return {detail,error:e.message}}
 replay(q.trial);conserved(q.trial);const debited=q.trial.state.roster.battles.at(-1).allocations.flatMap(a=>a.sources.map(s=>[s.lotId,s.quantity]));
 assert.fail("invalid canonical lotPicks actually reserved: "+JSON.stringify({detail,debited}));
}
check("B4 canonical request overdraw cannot silently clamp explicitly named quantity",()=>rejectCanonical(p=>{p[0].quantity=ready[0].at(-2).quantity+50;return {lotId:p[0].lotId,requested:p[0].quantity}}));
check("B4 canonical request unknown picked lot cannot silently substitute another lot",()=>rejectCanonical(p=>{p[0].lotId="missing-lot";return {lotId:p[0].lotId,quantity:p[0].quantity}}));
check("B4 canonical duplicate overdraw must reject instead of prioritizing then ignoring excess",()=>rejectCanonical(p=>{p.push({...p[0],quantity:100});return {lotId:p[0].lotId,requested:p[0].quantity+100}}));
check("B4 legacy input without lotPicks uses old source allocation and replay remains byte-exact",()=>{
 const b=requestFor("SBG");delete b.request.lotPicks;const q=canon(b);assert(!Object.hasOwn(q.input.request,"lotPicks"));
 const a=q.trial.state.roster.battles.at(-1).allocations;for(const k of [0,1]){const c=q.manifest.components.find(c=>c.side===k),src=a.find(x=>x.componentId===c.id).sources;assert.equal(src[0].lotId,ready[k][0].id);assert.equal(sum(src,s=>s.quantity),10)}
 replay(q.trial);conserved(q.trial);const cancel=order(q.trial,{kind:"cancel-battle",battleId:q.manifest.battleId});replay(cancel);conserved(cancel);return {committed:20,legacySourceFirst:true}
});
finish(path.join(__dirname,"lot-reservation-results.json"));
