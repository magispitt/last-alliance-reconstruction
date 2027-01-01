"use strict";
// Short rations (trial, off unless ordered, the same for every people): a garrison shut in for a month eats half, holds
// out longer, and has fewer and fewer soldiers fit to fight.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","diplomacy_ui.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js","report_text.js","battle_guide.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,L=root.EVSLogistics,S=E.context().S,note={evidence:"trial",reason:"trial"};
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)},month=w=>E.order(w,{kind:"end-month",...note}),site=(w,id)=>w.state.sites.find(d=>d.id===id),army=(w,id)=>w.state.groups.find(g=>g.id===id),rule=w=>E.order(w,{...P.rationOrder(),...note});
const base=E.open("la3429-v2"),of=f=>base.state.groups.filter(g=>g.owner===f&&S.demand(base.state,g)>0).sort((a,b)=>S.demand(base.state,b)-S.demand(base.state,a)),own=of("Gondor")[0].id,foe=of("Mordor")[0].id;
// One army of Gondor shut in with food for so many months, none of it in its bags; everybody else is out of the way.
function shut(id,months,w=base){const hex=site(w,id).hex,away=site(w,"minas-ithil").hex,s=w.state,food=S.demand(s,army(w,own))*30*months;let gone=0;
 const groups=s.groups.map(g=>g.id===own?(gone+=g.stock,{...g,hex,stock:0}):g.id===foe?{...g,hex}:g.hex===hex?{...g,hex:away}:g),sites=s.sites.map(d=>d.id===id?(gone+=d.stock-food,{...d,stock:food,capacity:Math.max(food,d.capacity)}):d);
 return P.shutGates({...w,state:{...s,groups,sites,food:{...s.food,discarded:s.food.discarded+gone}}},hex).next}
const fit=(w,id=own)=>S.fighters(w.state,army(w,id)),status=w=>P.siegeStatus(w,site(w,"osgiliath").hex);
function hold(w){const days=status(w).days,start=fit(w),rows=[];let m=0;while(!status(w).starving&&m<30){w=month(w);m++;rows.push(+(fit(w)/start).toFixed(3))}return {days,m,rows,w}}
t("without the rule three months of food last three months, with it five",()=>{
 const a=hold(shut("osgiliath",3)),b=hold(rule(shut("osgiliath",3)));
 assert.equal(a.days,90);assert.equal(a.m,4);assert.equal(b.days,150);assert.ok(b.m>=6&&b.m<=7);assert.equal(b.rows[0],1);assert.ok(Math.abs(b.rows[1]-.93)<.005);assert.ok(b.rows.at(-1)<a.rows.at(-1))});
t("the forecast calls half rations no shortage, and says so once they run out",()=>{
 let w=L.configure(rule(shut("osgiliath",2)),{enabled:false});for(let i=0;i<4;i++){const told=new Map(L.projectedRisk(w).filter(r=>!r.site).map(r=>[r.id,r.gap])),share=S.rationShare(w.state,"osgiliath"),was=army(w,own),need=S.demand(w.state,was)*30;w=month(w);const g=army(w,own);
  assert.equal(share,i?500:1000);assert.equal(told.get(own)??0,Math.max(0,g.lastSupply.deficit-(need-Math.ceil(need*share/1000))),"month "+i);assert.equal(status(w).short,true)}});
t("nobody dies of it, and the armies outside eat as before",()=>{
 const w=rule(shut("osgiliath",3)),off=shut("osgiliath",3);let a=w,b=off;for(let i=0;i<3;i++){a=month(a);b=month(b)}
 const all=(x,id)=>x.state.roster.lots.filter(l=>l.place==="group:"+id).reduce((n,l)=>n+l.quantity,0);assert.equal(all(a,own),all(w,own));assert.ok(fit(a)<fit(b));assert.equal(fit(a,foe),fit(b,foe))});
t("boats that get through bring full rations",()=>{
 let w=E.order(rule(shut("osgiliath",1)),{...P.boatOrder(base),...note});for(let i=0;i<3;i++)w=month(w);assert.equal(S.rationShare(w.state,"osgiliath"),1000);assert.equal(army(w,own).lastSupply.ratio,0)});
t("suggested orders storm the walls once more of the garrison have fallen out than are fit, at four to one",()=>{
 const G=root.EVSSuggest,names={army:i=>i,place:h=>h},big=of("Mordor").slice(0,4).map(g=>g.id),hex=site(base,"osgiliath").hex,at=w=>({...w,state:{...w.state,groups:w.state.groups.map(g=>big.includes(g.id)?{...g,hex}:g)}});
 let w=rule(at(shut("osgiliath",3))),said=()=>G.list(w,names,{all:true,of:["Mordor"]}).find(x=>x.act==="assault");
 assert.equal(said(),undefined);w=month(w);assert.equal(said(),undefined);
 // A hunger that takes 45 of 100 a month, so that two months are enough.
 w={...w,state:{...w.state,rations:{share:500,loss:900}}};w=month(w);assert.equal(said(),undefined);w=month(w);
 const x=said();assert.ok(x);console.log(x.title,x.why);const y=G.approve(w,x,names).next;assert.ok(P.storming(y,hex));assert.ok(P.waiting(y).some(c=>c.hex===hex));console.log(P.brief(y,hex,{request:false}).encounter.id);
 assert.throws(()=>E.order({...w,state:{...w.state,rations:undefined}},{kind:"storm",siege:w.state.sieges.at(-1).id,actor:"Mordor",...note}))});
t("switched off again, kept in a save, and there for the 1693 war",()=>{
 const w=rule(base);assert.deepEqual(E.resume(E.save(month(w))).state.rations,w.state.rations);assert.equal(E.order(w,{...P.rationOrder(),enabled:false,...note}).state.rations,undefined);assert.ok(rule(E.open("p02f-v9")).state.rations)});
console.log(n+" checks passed: short rations");
