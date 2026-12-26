"use strict";
// The quick ways of working (opening a save, cutting a month off at a sighting) give exactly what the slow ways give.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","diplomacy_ui.js","campaign_command.js","logistics.js","campaign_play.js","suggest_diplomacy.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,L=root.EVSLogistics,G=root.EVSSuggest,{S,ledger,refs}=E.context();
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},note={evidence:"same-dice regression",reason:"same-dice regression"};
let seed=5;Math.random=()=>(seed=seed*48271%2147483647)/2147483647;
// A war of every faction on its suggested orders and proposals, always with the same dice. Every month as ordered, before it was played, is kept.
let w=L.configure(E.open("p02f-v7"),{enabled:true,build:true});
for(const o of [{kind:"campaign-dice",seed:5},{kind:"forward-depots",policy:"forward-depots-2026-12-23",enabled:true},{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true}])w=E.order(w,{...o,...note});
w=G.hand(w,G.offered(w),true);const months=[];
for(let i=0;i<14&&!P.waiting(w).length;i++){const rows=G.list(w,names);if(rows.length)w=G.approveAll(w,names,rows).next;months.push(w);w=P.run(w,{maxMonths:1,allowShort:true,idleMonth:true}).next}
const text=E.save(w),save=()=>JSON.parse(text);
t("a save opens to the same campaign whether its orders are gone through quickly or carefully",()=>{
 const {events}=save(),journal=o=>JSON.stringify(S.journal(ledger,refs,w.state.genesis,events,o));for(const k of ["march","freight","load"])assert.ok(events.some(e=>e.kind===k),k);
 const whole=JSON.stringify(w.state);assert.equal(journal({careful:false}),whole);assert.equal(journal({careful:true}),whole);assert.equal(E.save(E.resume(text)),text)});
t("a save that was changed is refused",()=>{
 const change=f=>{const d=save();f(d);assert.throws(()=>E.resume(JSON.stringify(d)))};
 change(d=>{d.events.pop()});change(d=>{d.events.find(e=>e.kind==="march").path.pop()});change(d=>{d.events.find(e=>e.quantity>1).quantity--});change(d=>{d.stateSig="0"+d.stateSig})});
t("a campaign opened from a save goes on exactly as the one that was never closed",()=>{
 const go=w=>E.save(P.run(w,{maxMonths:1,allowShort:true,idleMonth:true}).next);assert.equal(go(E.resume(E.save(months.at(-1)))),go(months.at(-1)))});
t("a month cut off at any of its days is the same whether taken from the whole month or marched again",()=>{
 const options={budget:120,stopOnContact:true};let days=0;
 for(const m of months.slice(-4)){const trail={},whole=L.run(m,{...options,trail});assert.equal(JSON.stringify(whole),JSON.stringify(L.run(m,options)));
  for(const day of [...trail.days?.keys()??[]].filter(d=>d%5===2).reverse()){days++;const cut=()=>JSON.stringify(L.run(m,{...options,untilDay:day,trail})),again=JSON.stringify(L.run(m,{...options,untilDay:day}));assert.equal(cut(),again);assert.equal(cut(),again)}}
 assert.ok(days>=4,"days compared: "+days)});
t("depots finished this month are counted the same when only food has moved since they were last worked out",()=>{
 const open=(s,g)=>!s.sites.some(d=>d.hex===g.hex)&&s.hexes.find(h=>h.id===g.hex).owner===g.owner,beside=(s,g)=>s.sites.find(d=>d.hex===g.hex&&d.owner===g.owner&&d.stock<d.capacity&&g.stock>9);let seen=0,founded=0;
 for(const at of months){const s=at.state,b=s.groups.find(g=>open(s,g)),g=s.groups.find(g=>beside(s,g));if(!b||!g)continue;const d=beside(s,g);
  // One army stands on open land of its own, where its depot is ready at the month's end.
  const m={...at,logistics:{...at.logistics,building:[{hex:b.hex,group:b.id,owner:b.owner,capacity:100000,need:1,days:1,startTurn:s.turn,lastTurn:s.turn,fromDay:0}]}};
  // An unfrozen copy is always worked out from the start.
  const fresh=x=>JSON.stringify(L.projectedRisk({...x,state:JSON.parse(JSON.stringify(x.state))}));let v=m;
  for(let k=0;k<3;k++){v={...E.order(v,{kind:"unload",group:g.id,site:d.id,quantity:3,...note}),logistics:m.logistics};assert.equal(JSON.stringify(L.projectedRisk(v)),fresh(v));seen++}
  if(L.founded(v).state.sites.length===s.sites.length+1)founded++}
 assert.ok(founded>0,"no depot was founded");
 assert.ok(seen>=3,"forecasts compared: "+seen)});
t("the searches of only the latest few maps are remembered, so that a long war does not fill the browser's memory",()=>{
 const m=S.recent(2),a={},b={},c={};m.set(a,1);m.set(b,2);assert.equal(m.get(a),1);m.set(c,3);assert.equal(m.get(b),undefined);assert.equal(m.get(a),1);assert.equal(m.get(c),3);m.delete(a);assert.equal(m.get(a),undefined);
 assert.ok(S.RECENT_MAPS<=4);
 for(const f of ["logistics.js","campaign_command.js"])assert.ok(fs.readFileSync(path.join(__dirname,f),"utf8").includes("S().recent(S().RECENT_MAPS)"),f)});
console.log(n+" same-dice checks passed");
