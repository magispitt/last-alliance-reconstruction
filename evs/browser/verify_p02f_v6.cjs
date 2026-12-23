"use strict";
// P02F-v6: v5 with one grade for each troop type, the same in every faction. Nothing but grades may differ.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,G=E.module("./troop_grades.cjs"),U=E.module("./unified_roster.cjs"),{ledger,refs}=E.context();
const v5=E.open("p02f-v5"),v6=E.open("p02f-v6"),s=v6.state;let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const want=p=>G.VETERAN.includes(p)?"V":G.LEVY.includes(p)?"L":"A",people=st=>st.roster.cohorts.filter(c=>c.code);
t("every soldier of a type has the grade the rule gives it, in every faction",()=>{
 assert.equal(s.genesis.openingVersion,"p02f-v6");const seen=new Set();
 for(const c of people(s))if(c.stockId){const profile=JSON.parse(c.stockId)[1];seen.add(profile);assert.equal(c.code[0],want(profile),c.id)}
 for(const p of [...G.VETERAN,...G.LEVY])assert(seen.has(p),"the rule names a type nobody fields: "+p);
 assert.equal(new Set([...G.VETERAN,...G.LEVY]).size,G.VETERAN.length+G.LEVY.length);
 const grade=(f,p)=>new Set(people(s).filter(c=>c.faction===f&&c.stockId&&JSON.parse(c.stockId)[1]===p).map(c=>c.code[0]));
 assert.deepEqual([...grade("Mordor","orc")],["A"]);assert.deepEqual([...grade("Lindon","he")],["A"]);assert.deepEqual([...grade("Lindon","hc")],["V"])});
t("only grades differ from v5: same people, places, food, depots, borders and accounts",()=>{
 const bare=a=>a.map(({code,...c})=>[c,code?.slice(1)]);assert.deepEqual(bare(s.roster.cohorts),bare(v5.state.roster.cohorts));
 assert.deepEqual(s.roster.lots,v5.state.roster.lots);for(const k of ["groups","sites","hexes","relations","military"])assert.deepEqual(s[k],v5.state[k]);
 assert(people(v5.state).some(c=>c.stockId&&c.code[0]!==want(JSON.parse(c.stockId)[1])),"v5 keeps the ledger's grades")});
t("an unknown rule is refused, and the ledger itself is never changed",()=>{
 assert.throws(()=>G.graded(ledger,"no-such-rule"),/Unknown troop grade rule/);assert.equal(ledger.grades,undefined);assert.equal(G.graded(ledger,undefined),ledger);
 assert.equal(G.graded(G.graded(ledger,G.ONE_GRADE),G.ONE_GRADE),G.graded(ledger,G.ONE_GRADE))});
t("the opening saves and resumes byte for byte",()=>{const b=E.save(v6);assert.equal(E.save(E.resume(b)),b);const x=E.serialize(v6);assert.equal(E.serialize(E.resume(x)),x)});
t("battles are set up, joined and replayed on the new grades",()=>{
 const P=root.EVSPlay,hex="90,20",names=["p02b-home-27-001","p02b-home-20-001"],graded=G.forCampaign(ledger,s);
 const at=w=>({...w,state:{...w.state,groups:w.state.groups.map(g=>names.includes(g.id)?{...g,hex}:g)}});
 const met=w=>P.settleEncounter(at(w),hex,{override:{id:"pitched-battle"},reason:"Both sides fight"}).next;
 for(const [w,grade] of [[v5,(p,q)=>q],[v6,want]]){const battle=met(w);for(const system of ["LB","WotR"]){
  const b=P.brief(battle,hex,{system,muster:true,...(system==="LB"?{}:{points:2000})});assert.ok(b.request,system+": "+b.exceptions.join("; "));
  const parts=b.request.manifest.components??U.buildManifest(w===v6?graded:ledger,b.request.request).components;
  let checked=0;for(const c of parts)if(c.stockId&&c.code){const [,p,q]=JSON.parse(c.stockId);assert.equal(c.code[0],grade(p,q[0]),c.id);checked++}assert(checked>0,system);
  const q=E.context().C.battleOrder(battle,ledger,refs,b.request.request,b.request.groups,b.request.componentGroups,b.request.musterEvidence);
  assert.deepEqual(q.manifest.components.map(c=>c.code),parts.map(c=>c.code));assert.ok(q.trial.state.roster.battles.length)}}});
console.log(n+" P02F-v6 checks passed");
