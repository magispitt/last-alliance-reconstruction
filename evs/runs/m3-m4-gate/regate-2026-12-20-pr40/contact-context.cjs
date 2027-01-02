"use strict";
const H=require("../common.cjs"),F=require("../fixtures.cjs"),{assert,path,E,P,Cmd,R,group,order,relation,permission,replay,conserved}=H,{tiny,splitFoot}=F,{check,finish}=H.suite();
const clone=w=>E.resume(E.serialize(w)), hex="1,0", N="Dunlending ancestors";
const attack=w=>Cmd.add(w,{name:"Boundary attack",kind:"attack",ids:["a-army"],target:{type:"hex",id:hex},radius:0,autoLoad:true});
const move=(w,g,to,depart)=>order(w,{kind:"march",group:g,path:[to],...(depart===undefined?{}:{depart})});
const rule=(w,play=P)=>play.settleEncounter(w,hex,{override:{id:"pitched-battle",system:"SBG"},reason:"Boundary ruling naming current participants"}).next;
const brief=w=>P.brief(w,hex,{system:"SBG"}), recorded=w=>!!brief(w).encounter?.recorded;
const context=w=>P.encounter(w,hex).context;
check("R5 exact contact horizon and later bounds commit identical same-day sighting rolls",()=>{
 const w=attack(tiny({variant:9,terrain:"forest"})), prior=P.advance(w,{untilDay:2});assert(!prior.contact);
 const cases=[3,4,12,30].map(horizon=>({horizon,r:P.advance(w,{untilDay:horizon})}));
 const first=cases[0].r.next;for(const {horizon,r} of cases){assert(r.contact);assert.equal(r.next.recon.cursor,3);assert.equal(P.encounter(r.next,hex).day,3);assert.deepEqual(r.next.recon,first.recon);assert(r.next.recon.log.some(z=>z.day===3&&z.gain));assert(r.next.recon.log.every(z=>z.day<=3));replay(r.next)}
 return cases.map(({horizon,r})=>({horizon,cursor:r.next.recon.cursor,rolls:r.next.recon.log.length}));
});
check("R5 two freezes then exact or later contact horizon preserve cursor and journal",()=>{
 let w=tiny({variant:2,terrain:"forest"});for(const day of [4,8]){w=P.advance(w,{untilDay:day}).next;assert.equal(w.recon.cursor,day);replay(w)}w=attack(w);
 const prev=P.advance(w,{untilDay:10});assert(!prev.contact);const a=P.advance(w,{untilDay:11}),b=P.advance(w,{untilDay:20});assert(a.contact&&b.contact);for(const r of [a,b]){assert.equal(r.next.recon.cursor,11);assert.equal(P.encounter(r.next,hex).day,11);assert(r.next.recon.log.every(z=>z.day<=11));replay(r.next)}assert.deepEqual(a.next.recon,b.next.recon);return {freezes:[4,8],bounds:[10,11,20],contact:11}
});
function encounterWithThird({present=false}={}){let w=permission(tiny({third:true,variant:2}),N,"Mordor");if(present)w=move(w,"0-third",hex);w=move(w,"a-army",hex);return w}
check("B3 new neutral arrival invalidates recorded context and can be ruled afresh",()=>{
 let w=rule(encounterWithThird());const old=context(w);assert(recorded(w));w=move(w,"0-third",hex);assert.notEqual(context(w),old);assert(!recorded(w));assert.equal(brief(w).nonparticipants.filter(x=>x.id==="0-third").length,1);w=rule(w);assert(recorded(w));replay(w);conserved(w);return {old,new:context(w)}
});
check("B3 neutral departure invalidates ruling",()=>{
 let w=rule(encounterWithThird({present:true}));const old=context(w);assert(recorded(w));w=order(w,{kind:"retreat",group:"0-third",to:"1,-1"});assert.notEqual(context(w),old);assert(!recorded(w));replay(w);return {old,new:context(w)}
});
check("B3 all splits in contested contact hex lawfully held; retreat/split/rearrival changes context",()=>{
 let w=rule(encounterWithThird({present:true}));const old=context(w);assert(recorded(w));assert.throws(()=>splitFoot(w,"a-army","forbidden-child",8));assert.throws(()=>splitFoot(w,"0-third","third-child",8),/split logistics/);w=order(w,{kind:"retreat",group:"0-third",to:"1,-1"});w=splitFoot(w,"0-third","third-child",8);w=move(w,"0-third",hex);w=move(w,"third-child",hex);assert.notEqual(context(w),old);assert(!recorded(w));replay(w);conserved(w);return {old,new:context(w)}
});
function twoDefenders(){let w=tiny({variant:2});w=splitFoot(w,"b-army","b-child",8);return move(w,"a-army",hex)}
check("B3 hostile side merge reduces exact formation context",()=>{
 let w=rule(twoDefenders());const old=context(w);assert(recorded(w));w=order(w,{kind:"merge",group:"b-child",into:"b-army"});assert.notEqual(context(w),old);assert(!recorded(w));replay(w);conserved(w);return {old,new:context(w)}
});
function triple(w){w=relation(w,N,"Eregion","hostile");return relation(w,N,"Mordor","hostile")}
check("B3 escalation and de-escalation each invalidate previous ruling",()=>{
 let w=rule(encounterWithThird({present:true}));const old=context(w);assert(recorded(w));w=triple(w);assert.notEqual(context(w),old);assert(P.encounter(w,hex).mixed.length);assert(!brief(w).request);w=rule(w);assert(recorded(w));const hostile=context(w);w=relation(w,N,"Eregion","neutral");w=relation(w,N,"Mordor","neutral");assert.notEqual(context(w),hostile);assert(!recorded(w),"prior neutral ruling resurrected after intervening three-way conflict");replay(w);return {old,hostile,new:context(w)}
});
check("B3 hostile ruling not resurrected after relations change away and back",()=>{
 let w=rule(triple(encounterWithThird({present:true})));const old=context(w);assert(recorded(w));w=relation(w,N,"Eregion","neutral");assert.notEqual(context(w),old);assert(!recorded(w));w=relation(w,N,"Eregion","hostile");assert.equal(context(w),old);replay(w);assert(!brief(w).request,"old triple-party ruling resurrects after intervening diplomacy");return {old}
});
check("B3 a bystander leaving and returning does not resurrect earlier ruling",()=>{
 let w=rule(encounterWithThird({present:true}));const old=context(w);w=order(w,{kind:"retreat",group:"0-third",to:"1,-1"});assert(!recorded(w));w=move(w,"0-third",hex,group(w,"0-third").clock);assert.equal(context(w),old);replay(w);assert(!recorded(w),"old ruling resurrected after a lawful departure and return");return {old,clock:group(w,"0-third").clock}
});
const oldSHA="adebe905e362a2ca39d6f3b82f317eade234b178";let oldRoot={...H.root};
const oldSource=require("node:child_process").execFileSync("git",["show",oldSHA+":evs/browser/campaign_play.js"],{encoding:"utf8"});
new Function("globalThis",oldSource)(oldRoot);const oldP=oldRoot.EVSPlay;
check("B3 actual PR39 contextless two-side ruling still loads; cannot clear triple-party hold",()=>{
 let w=rule(encounterWithThird({present:true}),oldP);assert(!Object.hasOwn(w.recon.encounters.at(-1),"context"));w=clone(w);assert(recorded(w));w=triple(w);assert(!brief(w).request);replay(w);return {legacy:true,mixed:P.encounter(w,hex).mixed}
});
check("B3 legacy contextless ruling cannot carry over after a named defender merges out",()=>{
 let w=rule(twoDefenders(),oldP);assert(!Object.hasOwn(w.recon.encounters.at(-1),"context"));w=clone(w);assert(recorded(w));w=order(w,{kind:"merge",group:"b-child",into:"b-army"});replay(w);assert(!recorded(w),"legacy subset check accepted a ruling naming a formation no longer present");return {current:context(w)}
});
finish(path.join(__dirname,"contact-context-results.json"));
