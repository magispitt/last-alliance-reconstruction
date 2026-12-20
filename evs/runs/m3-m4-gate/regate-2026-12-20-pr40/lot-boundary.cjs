"use strict";
const H=require("../common.cjs"),F=require("../fixtures.cjs"),{assert,path,E,P,C,R,ledger,refs,base,order,lots,cohort,relation,permission,march,replay,conserved,sum}=H,{tiny,splitFoot,A,D,a,b}=F,{check,finish}=H.suite();
let w=tiny({variant:1,terrain:"open",third:true});w=splitFoot(w,"a-army","away",6);
for(const g of ["a-army","b-army"]){w=splitFoot(w,g,g+"-small",8);w=splitFoot(w,g,g+"-medium",11);w=order(w,{kind:"merge",group:g+"-small",into:g});w=order(w,{kind:"merge",group:g+"-medium",into:g})}
w=permission(w,"Dunlending ancestors","Mordor");w=order(w,{kind:"march",group:"0-third",path:["1,0"]});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});
w=R.posture(R.posture(w,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});
const ready=[0,1].map(k=>lots(w,k?"b-army":"a-army").filter(l=>l.status==="ready")),picks=ready.flatMap((rs,side)=>rs.slice(-2).map((l,i)=>({side,lotId:l.id,quantity:i?6:4})));
const requestFor=()=>C.tabletopRequest(w,ledger,"SBG","canonical-boundary","1,0",picks);
const reserve=(world,r)=>C.battleOrder(world,ledger,refs,r.request,r.groups,r.componentGroups,r.musterEvidence),canon=r=>reserve(w,r);
const clean=E.serialize(w);
function rejection(b,mutate,{world=w,expected=/designated lot|designated lots|stock/i}={}){
 const detail=mutate(b.request.lotPicks),before=E.serialize(world);let result;
 try{result=reserve(world,b)}catch(e){assert.match(e.message,expected);assert.equal(E.serialize(world),before);return {detail,error:e.message}}
 replay(result.trial);conserved(result.trial);assert.fail("accepted invalid designation "+JSON.stringify({detail,allocations:result.trial.state.roster.battles.at(-1).allocations.map(a=>({component:a.componentId,lots:a.sources.map(s=>[s.lotId,s.quantity])}))}))
}
check("B4 canonical missing lot held",()=>rejection(requestFor(),p=>{p[0].lotId="absent";return p[0]}));
check("B4 canonical unready same-source lot held",()=>rejection(requestFor(),p=>{const selected=w.state.roster.lots.find(l=>l.id===p[0].lotId),inactive=w.state.roster.lots.find(l=>l.cohortId===selected.cohortId&&l.status==="inactive"&&l.quantity>=p[0].quantity);assert(inactive);p[0].lotId=inactive.id;return {pick:p[0],status:inactive.status}}));
check("B4 canonical oversized lot held",()=>rejection(requestFor(),p=>{p[0].quantity=ready[0].at(-2).quantity+1;return p[0]}));
check("B4 canonical duplicate overdraw held",()=>rejection(requestFor(),p=>{p.push({...p[0],quantity:ready[0].at(-2).quantity});return p.filter(x=>x.lotId===p[0].lotId)}));
check("B4 canonical non-overdraw duplicate quantities debit exactly aggregate",()=>{
 const q=requestFor(),p=q.request.lotPicks,first={...p[0]};p[0].quantity=1;p.push({...first,quantity:first.quantity-1});const r=canon(q),actual=r.trial.state.roster.battles.at(-1).allocations.flatMap(a=>a.sources.map(s=>[s.lotId,s.quantity]));for(const x of picks)assert.equal(sum(actual.filter(a=>a[0]===x.lotId),a=>a[1]),x.quantity);replay(r.trial);conserved(r.trial);return {original:first,duplicate:p.at(-1),allocated:actual}
});
check("B4 canonical correct same-source ready lot at wrong location held",()=>rejection(requestFor(),p=>{const l=lots(w,"away")[0];assert.equal(l.cohortId,ready[0][0].cohortId);p[0].lotId=l.id;return {pick:p[0],place:l.place}}));
check("B4 canonical ready foreign-owner lot in contact hex held",()=>rejection(requestFor(),p=>{const l=lots(w,"0-third")[0];assert.equal(l.status,"ready");p[0].lotId=l.id;return {pick:p[0],owner:l.owner,place:l.place}}));
check("B4 canonical named source short of its component by one held",()=>rejection(requestFor(),p=>{p[0].quantity--;return p[0]}));
check("B4 canonical surplus quantity of otherwise matching source held",()=>rejection(requestFor(),p=>{p[0].quantity++;return p[0]}));
check("B4 canonical entirely missing ordinary source cannot use silent implicit substitution",()=>rejection(requestFor(),p=>{p.splice(0,2);return {omitted:picks.slice(0,2),remaining:p}}));
check("B4 legacy request absent lotPicks stays source-first and byte-exact",()=>{
 const q=requestFor();delete q.request.lotPicks;const r=canon(q);assert(!Object.hasOwn(r.input.request,"lotPicks"));const al=r.trial.state.roster.battles.at(-1).allocations;
 for(let side=0;side<2;side++){const c=r.manifest.components.find(x=>x.side===side),actual=al.find(x=>x.componentId===c.id);assert.equal(actual.sources[0].lotId,ready[side][0].id);assert.equal(sum(actual.sources,s=>s.quantity),10)}
 replay(r.trial);conserved(r.trial);return {sources:al.map(a=>a.sources.map(s=>[s.lotId,s.quantity]))};
});
let mixed;
function full(){if(mixed)return mixed;let x=permission(relation(base,A,D,"hostile"),D,"Men of Minhiriath and Enedwaith");x=march(x,a,"74,24");x=march(x,b,"74,24");x=R.posture(R.posture(x,a,{stance:"offensive"}),b,{stance:"offensive"});return mixed=x}
check("B4 named otherwise eligible ordinary lot in assigned group matching no selected component held",()=>{
 const x=full(),ar=lots(x,a).filter(l=>l.status==="ready"&&cohort(x,l).kind==="ordinary"&&!cohort(x,l).roleStockId),br=lots(x,b).filter(l=>l.status==="ready"&&cohort(x,l).kind==="ordinary"&&!cohort(x,l).roleStockId),f=ar.find(l=>["HI","LI","AR"].includes(cohort(x,l).code.slice(1))),g=br.find(l=>["HI","LI","AR"].includes(cohort(x,l).code.slice(1))),extra=ar.find(l=>l.cohortId!==f.cohortId);assert(f&&g&&extra);
 const q=C.tabletopRequest(x,ledger,"SBG","unmatched-component","74,24",[{side:0,lotId:f.id,quantity:1},{side:1,lotId:g.id,quantity:1}],[],true);
 return rejection(q,p=>{p.push({lotId:extra.id,quantity:1});return {extra:extra.id,cohort:extra.cohortId,place:extra.place,owner:extra.owner}},{world:x})
});
check("B4 P02F v2 mixed 14,461-person guided request keeps implicit paired mounts and exact selected lots",()=>{
 const x=full(),q=P.brief(x,"74,24",{system:"SBG",muster:true}).request;assert(q);const r=reserve(x,q),al=r.trial.state.roster.battles.at(-1).allocations,selected=new Map(q.request.lotPicks.map(p=>[p.lotId,p.quantity])),mounts=r.manifest.components.filter(c=>c.riderComponent);
 assert(mounts.length);const companions=mounts.flatMap(c=>al.find(a=>a.componentId===c.id).sources);assert(companions.every(s=>!selected.has(s.lotId)));assert.equal(sum(mounts,c=>c.quantity),781);
 const debits=al.flatMap(a=>a.sources);for(const [id,n] of selected)assert.equal(sum(debits.filter(s=>s.lotId===id),s=>s.quantity),n);assert.equal(sum(r.manifest.components.filter(c=>c.domain==="personnel"),c=>c.quantity),14461);replay(r.trial);conserved(r.trial);return {people:14461,mounts:781,explicitPicks:selected.size,implicitMountLots:companions.length}
});
assert.equal(E.serialize(w),clean);
finish(path.join(__dirname,"lot-boundary-results.json"));
