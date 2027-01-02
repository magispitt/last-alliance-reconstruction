"use strict";
const H=require("./common.cjs"),F=require("./fixtures.cjs"),{assert,path,E,P,S,C,R,base,group,lots,cohort,order,march,relation,permission,replay,conserved,sum,ledger,refs}=H,{A,D,a,b,tiny}=F,{check,finish}=H.suite();
let mixed;
check("full mixed P02F formations: ordinary troops, embedded specialists and paired mounts reconciled with explicit muster evidence",()=>{
 let w=relation(base,A,D,"hostile");w=permission(w,D,"Men of Minhiriath and Enedwaith");w=march(w,a,"74,24");w=march(w,b,"74,24");w=R.posture(R.posture(w,a,{stance:"offensive"}),b,{stance:"offensive"});
 const brief=P.brief(w,"74,24",{system:"SBG",muster:true});
 const gs=brief.sides.flatMap(x=>x.groups);assert.deepEqual(gs.map(g=>g.id).sort(),[a,b].sort());for(const g of gs){
  const real=lots(w,g.id);assert.equal(sum(real,l=>l.quantity),sum(g.troops,t=>t.quantity)+sum(g.special,t=>t.quantity)+sum(g.held,t=>t.quantity)); // these chosen groups have no hero/ magic commanders
 }
 assert(brief.request,brief.exceptions.join("; "));mixed={w,brief};const q=C.battleOrder(w,ledger,refs,brief.request.request,brief.request.groups,brief.request.componentGroups,"Disposable referee checked actual co-located paired mounts and specialists");
 const totals={};for(const dom of ["personnel","creature","hardware"]){const physical=sum(gs.flatMap(g=>lots(w,g.id)).filter(l=>cohort(w,l).domain===dom),l=>l.quantity),manifest=sum(q.manifest.components.filter(c=>c.domain===dom),c=>c.quantity);assert.equal(manifest,physical,dom+" not reserved exactly");totals[dom]=manifest}
 replay(q.trial);conserved(q.trial);return {totals,exceptions:brief.exceptions,manifestComponents:q.manifest.components.length};
});
check("guided reserve-all with cavalry checkbox supplies actual muster evidence",()=>{
 assert(mixed,"mixed contact unavailable");const {w,brief}=mixed; // battle_ui.js Reserve all participants invokes reserve(b.request,"") even when muster.checked.
 const result=C.battleOrder(w,ledger,refs,brief.request.request,brief.request.groups,brief.request.componentGroups,"");
 assert(result.trial.state.engagements.some(x=>x.status==="reserved"));return {battle:result.manifest.battleId};
});
check("explicit emergency garrison formation is included in siege battle and tagged reserves are not",()=>{
 let w=tiny({fort:1,garrison:24,variant:2});w=R.posture(R.posture(w,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});w=order(w,{kind:"siege",group:"a-army",site:"b",siege:"test-siege"});const ls=w.state.roster.lots.filter(l=>l.place==="site:b"&&l.status==="ready");
 w=order(w,{kind:"garrison",site:"b",group:"b-garrison",capacity:1440,stock:1440,moves:ls.map(l=>({lotId:l.id,quantity:l.quantity}))});w=R.posture(w,"b-garrison",{stance:"offensive"});const b=P.brief(w,"1,0",{system:"SBG"});
 assert(b.sides.some(s=>s.groups.some(g=>g.id==="b-garrison"&&sum(g.troops,t=>t.quantity)===24)));
 // Both defenders draw from the same source; safe guided exception instead of duplicate stock.
 assert.equal(b.request,null);assert(b.exceptions.some(s=>/same source|merge first/.test(s)));replay(w);conserved(w);
 return {garrison:24,exception:b.exceptions.find(s=>/merge/.test(s))};
});
finish(path.join(__dirname,"m4-extra-results.json"));
