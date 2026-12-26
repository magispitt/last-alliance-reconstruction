"use strict";
const H=require("../common.cjs"),F=require("../fixtures.cjs"),{assert,path,E,P,S,C,R,ledger,refs,order,lots,cohort,relation,permission,replay,conserved,sum}=H,{tiny,splitFoot}=F,{check,finish}=H.suite();
check("B3 genuine three-way contact refuses even a guided reservation without ruling",()=>{
 let w=tiny({third:true,variant:2});w=permission(w,"Dunlending ancestors","Mordor");w=order(w,{kind:"march",group:"0-third",path:["1,0"]});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});w=relation(w,"Dunlending ancestors","Eregion","hostile");w=relation(w,"Dunlending ancestors","Mordor","hostile");
 const e=P.encounter(w,"1,0");assert(!e.classification);assert(e.unresolved.some(x=>/hostile to both/.test(x)));
 const b=P.brief(w,"1,0",{system:"SBG"});if(!b.request)return {held:true};const q=C.battleOrder(w,ledger,refs,b.request.request,b.request.groups,b.request.componentGroups);replay(q.trial);conserved(q.trial);
 assert(!q.trial.state.engagements.some(v=>v.status==="reserved"),"unruled three-way contact ACTUALLY reserved "+JSON.stringify({groups:q.trial.state.engagements.at(-1).groups,personnel:sum(q.manifest.components,c=>c.quantity),excluded:e.unresolved}));
});
check("B4 explicit lot pick commits that lot, not interchangeable unselected same-source lot",()=>{
 let w=tiny({variant:1});w=splitFoot(w,"a-army","precontact-split",8);w=order(w,{kind:"merge",group:"precontact-split",into:"a-army"});const available=lots(w,"a-army").filter(l=>l.status==="ready");assert(available.length>=2);assert(available.every(l=>l.cohortId===available[0].cohortId));
 w=order(w,{kind:"march",group:"a-army",path:["1,0"]});w=R.posture(R.posture(w,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});
 if(P.encounter(w,"1,0").classification?.id!=="meeting-engagement")w=P.settleEncounter(w,"1,0",{override:{id:"meeting-engagement",system:"SBG"},reason:"Test designated vanguard"}).next;
 const ids=lots(w,"a-army").filter(l=>l.status==="ready"),selected=ids.at(-1),opponent=lots(w,"b-army")[0],picks=[{side:0,lotId:selected.id,quantity:4},{side:1,lotId:opponent.id,quantity:4}];assert(selected.quantity>=4);
 const b=P.brief(w,"1,0",{system:"SBG",picks});assert(b.request,b.exceptions.join("; "));const q=C.battleOrder(w,ledger,refs,b.request.request,b.request.groups,b.request.componentGroups);
 const battle=q.trial.state.roster.battles.at(-1),c=q.manifest.components.find(c=>c.side===0),sources=battle.allocations.find(a=>a.componentId===c.id).sources;replay(q.trial);conserved(q.trial);
 assert(sources.every(s=>s.lotId===selected.id),"selected "+selected.id+" but reserved "+JSON.stringify(sources.map(s=>[s.lotId,s.quantity])));return {selected:selected.id,quantity:4}
});
finish(path.join(__dirname,"battle-edge-results.json"));
