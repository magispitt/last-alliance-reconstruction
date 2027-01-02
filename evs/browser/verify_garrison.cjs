"use strict";
// A town taken in the war keeps as many soldiers as it can feed by itself, for every people, and the rest march on.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","diplomacy_ui.js","campaign_command.js","logistics.js","campaign_play.js","suggest_diplomacy.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,L=root.EVSLogistics,G=root.EVSSuggest,S=E.context().S,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h};
let base=L.configure(E.open("p02f-v6"),{enabled:true,build:true});if(!base.state.trains)base=E.order(base,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"garrison regression"});
base=E.order(base,{kind:"captured-output",policy:"captured-output-2026-12-22",permille:500,evidence:"garrison regression",reason:"garrison regression"});
const men=(s,ids)=>{const c=new Map(s.roster.cohorts.map(c=>[c.id,c]));return sum(s.roster.lots.filter(l=>l.place?.startsWith("group:")&&ids.includes(l.place.slice(6))&&c.get(l.cohortId)?.domain==="personnel"),l=>l.quantity)};
// The armies of one people stand in an empty enemy town; everybody who defended it is far away.
const site=(owner,k=0)=>base.state.sites.filter(d=>d.owner===owner&&d.production>0).sort((a,b)=>b.production-a.production||a.id.localeCompare(b.id))[k];
const stand=(who,count,d,far)=>{let w=base;const rel=w.state.relations.find(r=>[r.a,r.b].includes(who)&&[r.a,r.b].includes(d.owner));if(rel?.kind!=="hostile")w=E.order(w,{kind:"relation",a:who,b:d.owner,relation:"hostile",evidence:"garrison regression",reason:"garrison regression"});
 const ids=w.state.groups.filter(g=>g.owner===who).map(g=>g.id).slice(0,count);return {ids,w:G.hand({...w,state:{...w.state,groups:w.state.groups.map(g=>ids.includes(g.id)?{...g,hex:d.hex}:g.owner!==who?{...g,hex:far??g.hex}:g)}},who,true)}};
const feeds=(w,id)=>{const d=w.state.sites.find(x=>x.id===id);return Math.floor(d.production/w.state.rules.monthDays)};
const home=o=>base.state.groups.find(g=>g.owner===o).hex;
for(const [who,owner,far] of [["Mordor","Eregion",home("Lindon")],["Lindon","Dunlending ancestors",home("Rhûn")],["Rhûn","Dorwinion",home("Lindon")]]){const d=site(owner);
 t(who+" takes a town of "+owner+" and leaves a garrison it can feed",()=>{
  const {ids,w}=stand(who,3,d,far);let x=G.list(w,names).find(x=>x.faction===who&&x.kind==="take"),cur=w;assert.ok(x,G.list(w,names).map(x=>x.title).join());
  if(x.order.kind==="siege"){cur=G.approve(cur,names,x).next??G.approveAll(cur,names,[x]).next;x=null;for(let m=0;m<8&&!x;m++){const q=G.list(cur,names).find(x=>x.kind==="take"&&x.order.kind==="capture-site"&&x.order.site===d.id);if(q)x=q;else cur=P.run(cur,{maxMonths:1,allowShort:true,idleMonth:true}).next}}
  assert.ok(x,"never taken");const total=men(cur.state,ids),after=G.approveAll(cur,names,[x]).next,s=after.state;assert.equal(s.sites.find(y=>y.id===d.id).owner,who);
  const here=s.groups.filter(g=>g.hex===d.hex&&g.owner===who),most=feeds(after,d.id);assert.equal(men(s,here.map(g=>g.id)),total);
  // One army there can live on what the town gives, or, in a rich town, all of them small enough already do.
  const kept=here.filter(g=>S.demand(s,g)<=most);assert.ok(kept.length,"nobody the town can feed ("+most+")");
  const rows=G.list(after,names).filter(y=>y.faction===who);assert.ok(kept.some(g=>!rows.some(y=>y.ids?.includes(g.id)&&!["halt","garrison"].includes(y.kind))),"the garrison was sent away");
  })}
t("a town held without a garrison asks for one, once, and one that yields nothing asks for nobody",()=>{
 for(const yields of [true,false]){const d=yields?site("Lórinand"):base.state.sites.find(d=>!d.production&&!(d.fort>0)&&["Eregion","Lindon","Khazad-dûm"].includes(d.owner));if(!d)continue;
  const {ids,w}=stand("Mordor",3,d,home("Rhûn")),held=E.order(w,{kind:"capture-site",group:ids[0],site:d.id,evidence:"garrison regression",reason:"garrison regression"}),x=G.list(held,names).find(x=>x.kind==="garrison"&&x.site===d.id);
  assert.equal(!!x,yields);if(!x)continue;assert.match(x.title,/^Leave a garrison at /);
  const next=G.approveAll(held,names,[x]).next;assert.equal(next.state.groups.length,held.state.groups.length+1);assert.ok(!G.list(next,names).some(y=>y.kind==="garrison"&&y.site===d.id))}});
console.log(n+" garrison checks passed");
