"use strict";
// Winter (trial, off unless ordered, the same for every people and both starts): from December to February an army marches
// on 20 days of the month instead of 30, and eats on all of them.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","report_text.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,S=E.context().S,note={evidence:"trial",reason:"trial"},NEW={kind:"winter",policy:"winter-2026-12-28",enabled:true,...note};
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)},end=w=>E.order(w,{kind:"end-month",...note}),month=w=>S.view(w.state).calendar.month,to=(w,m)=>{do w=end(w);while(month(w)!==m);return w};
for(const id of ["p02f-v9","la3429-v2"])t(id+": 20 marching days from December to February, 30 in every other month, and always 30 without the order",()=>{
 let off=E.open(id),on=E.order(off,NEW);for(let i=0;i<14;i++){assert.equal(off.state.rules.movement,30);assert.equal(on.state.rules.movement,[12,1,2].includes(month(on))?20:30,"month "+month(on));off=end(off);on=end(on)}
 assert.deepEqual(E.resume(E.save(on)).state,on.state)});
t("a march longer than 20 days stops at 20 in January, and is allowed in full in June",()=>{
 const base=E.order(E.open("la3429-v2"),NEW);
 for(const [m,full] of [[1,false],[6,true]]){const w=to(base,m),s=w.state;let done=false;
  for(const g of s.groups.filter(g=>g.owner==="Gondor"&&S.demand(s,g))){const site=s.sites.filter(d=>d.owner==="Gondor").map(d=>S.route(s,"Gondor",g.hex,d.hex)).find(r=>r&&r.cost>22&&r.cost<=30);if(!site)continue;
   const p=site.path[0]===g.hex?site.path.slice(1):site.path,go=k=>E.order(w,{kind:"march",hungry:true,group:g.id,path:p.slice(0,k),transportEvidence:"test",...note});
   if(full)assert.ok(go(p.length).state.groups.find(x=>x.id===g.id).spent>22);
   else{assert.throws(()=>go(p.length),/movement budget/);let k=0,c=0,h=g.hex;while(c+S.edge(s,h,p[k])<=20){c+=S.edge(s,h,p[k]);h=p[k++]}const x=go(k).state.groups.find(x=>x.id===g.id);assert.ok(x.spent<=20&&x.spent===c)}
   done=true;break}
  assert.ok(done,"no fitting march in month "+m)}});
t("switched on or off in the middle of winter it holds at once, and an army that has marched further stops there",()=>{
 let w=to(E.open("la3429-v2"),1);w={...w,state:{...w.state,groups:w.state.groups.map((g,i)=>i?g:{...g,spent:25,marchDays:25})}};
 w=E.order(w,NEW);assert.equal(w.state.rules.movement,20);assert.equal(w.state.groups[0].spent,20);assert.equal(w.state.groups[0].marchDays,25);
 w=E.order(w,{...NEW,enabled:false});assert.equal(w.state.rules.movement,30);assert.equal(w.state.winter,undefined)});
t("a new campaign on the page has winter, great rivers and camp sickness on, and no replacements",()=>{
 const ui=fs.readFileSync(path.join(__dirname,"strategic_ui.js"),"utf8");for(const p of ["winter","camp-sickness"])assert.ok(ui.includes('kind:"'+p+'",policy:"'+p+'-2026-12-28",enabled:true'));assert.ok(ui.includes("EVSPlay.riverOrder(candidate)"));assert.ok(!ui.includes("replacements"))});
console.log(n+" checks passed: winter");
