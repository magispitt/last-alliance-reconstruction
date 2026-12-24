"use strict";
// P02F-v8: v7 with the Númenórean relief at 26,133 people. Nobody else may differ.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,{S,ledger}=E.context(),R=E.module("./relief_size.cjs"),G=E.module("./troop_grades.cjs"),RELIEF=R.RELIEF;
const v7=E.open("p02f-v7").state,v8=E.open("p02f-v8"),s=v8.state,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const lots=(x,at)=>x.roster.lots.filter(l=>l.owner===RELIEF&&(!at||l.place==="site:"+at)).map(l=>({l,c:x.roster.cohorts.find(c=>c.id===l.cohortId)})),people=(x,at)=>sum(lots(x,at).filter(y=>y.c.domain==="personnel"),y=>y.l.quantity);
t("the relief has 26,133 people, two thirds of them bound for Mithlond",()=>{
 assert.equal(s.genesis.openingVersion,"p02f-v8");assert.equal(people(v7),9733);assert.equal(people(s),26133);const north=people(s,"relief-north"),south=people(s,"relief-south");assert.equal(north+south,26133);assert.ok(Math.abs(south-26133/3)<20);
 assert.equal(sum(lots(s).filter(y=>y.c.domain==="hardware"),y=>y.l.quantity),96);assert.equal(sum(lots(s).filter(y=>y.c.kind==="hero"),y=>y.l.quantity),1)});
t("its make-up is the approved one: 55% warriors, 40% archers, 5% guards, and a full crew for every engine",()=>{
 const foot=lots(s).filter(y=>["ordinary","embedded"].includes(y.c.kind)),all=sum(foot,y=>y.l.quantity);for(const [p,share] of [["num",.55],["numa",.4],["fountain",.05]])assert.ok(Math.abs(sum(foot.filter(y=>y.c.profile===p),y=>y.l.quantity)/all-share)<.001,p);
 for(const at of ["relief-north","relief-south"])for(const [p,crew] of [["avenger",10],["treb",3]]){const k=kind=>sum(lots(s,at).filter(y=>y.c.profile===p&&y.c.kind===kind),y=>y.l.quantity);assert.ok(k("artillery")>0);assert.equal(k("crew"),crew*k("artillery"),at+" "+p)}});
t("nobody else differs from v7, and the ledger itself is untouched",()=>{
 for(const k of ["groups","hexes","relations","military","food"])assert.deepEqual(s[k],v7[k],k);assert.deepEqual(s.sites.filter(d=>d.owner!==RELIEF),v7.sites.filter(d=>d.owner!==RELIEF));
 const rest=x=>x.roster.lots.filter(l=>l.owner!==RELIEF);assert.deepEqual(rest(s),rest(v7));assert.equal(ledger.factions.find(f=>f.faction===RELIEF).audit.grossPeople,9733);assert.equal(R.sized(ledger,undefined),ledger);assert.throws(()=>R.sized(ledger,"no-such-rule"),/Unknown relief size/);
 const g=G.forCampaign(ledger,s);assert.equal(G.forCampaign(ledger,s),g);assert.equal(G.forCampaign(g,s),g)});
t("it lands in March 1700 with everyone ashore and 60 days of food, and fights in its full numbers",()=>{
 let w=v8;while(w.state.turn<83)w=E.order(w,{kind:"end-month",allowShort:true,reason:"relief size"});const r=P.run(w,{maxMonths:2,idleMonth:true,allowShort:true}),x=r.next.state,own=x.groups.filter(g=>g.owner===RELIEF);
 assert.equal(r.event.kind,"landing");assert.equal(own.length,2);assert.equal(people(x),26133);for(const g of own)assert.equal(g.stock,60*S.demand(x,g));
 const foe=x.groups.find(g=>g.owner==="Mordor"),big=own.find(g=>g.id.startsWith("relief-north")),met={...r.next,state:{...x,groups:x.groups.map(g=>g.id===foe.id?{...g,hex:big.hex}:g)}};
 const field=P.settleEncounter(met,big.hex,{override:{id:"pitched-battle"},reason:"Both sides fight"}).next,b=P.brief(field,big.hex,{system:"LB",muster:true});assert.ok(b.request,b.exceptions.join("; "));
 const {C,refs}=E.context(),q=C.battleOrder(field,ledger,refs,b.request.request,b.request.groups,b.request.componentGroups,b.request.musterEvidence);assert.ok(sum(q.manifest.components.filter(c=>c.faction===RELIEF),c=>c.quantity)>9733);
 assert.equal(E.save(E.resume(E.save(r.next))),E.save(r.next))});
console.log(n+" P02F-v8 checks passed");
