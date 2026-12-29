"use strict";
// Fortresses hold out (owner 2026-12-28, every faction): an army beaten before its own fortress goes back inside, only as
// many stay as the food lasts for, and suggested orders keep a garrison in every fortress near the enemy.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js","report_text.js","war_report.js","chronicle.js","battle_guide.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,L=root.EVSLogistics,G=root.EVSSuggest,S=E.context().S,ui_src=fs.readFileSync(path.join(__dirname,"battle_ui.js"),"utf8");
const autoPlan=new Function("E","ctx",ui_src.slice(ui_src.indexOf(" function autoPlan("),ui_src.indexOf(" function packing("))+"return autoPlan")(E,()=>E.context());
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},HEX="76,19",IN=["p02b-home-06-003","p02b-home-07-001"],RELIEF="p02b-home-06-001",NEAR="77,19";
let w=L.configure(E.open("p02f-v7"),{enabled:true,build:true});
w=E.order(w,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"fortress test"});
w=E.order(w,{kind:"relation",a:"Mordor",b:"Eregion",relation:"hostile",evidence:"fortress test"});
const put=(x,ids,hex)=>({...x,state:{...x.state,groups:x.state.groups.map(g=>ids.includes(g.id)?{...g,hex}:g)}}),mordor=w.state.groups.filter(g=>g.owner==="Mordor").map(g=>g.id),hand=(x,...f)=>G.hand(x,f,true);
w=put(w,w.state.groups.filter(g=>g.hex===HEX&&!IN.includes(g.id)).map(g=>g.id),"30,26");
const co=new Map(w.state.roster.cohorts.map(c=>[c.id,c])),people=(x,f)=>x.state.roster.lots.reduce((n,l)=>n+(l.owner===f&&co.get(l.cohortId)?.domain==="personnel"?l.quantity:0),0);
const month=x=>{const t0=x.state.turn;for(let i=0;i<6&&x.state.turn===t0;i++)x=P.run(x,{idleMonth:true,allowShort:true,maxMonths:1}).next;return x};
const node=(tag,text)=>({tag,textContent:text??"",children:[],on:{},value:"",checked:false,hidden:false,append(...x){this.children.push(...x)},addEventListener(k,f){(this.on[k]??=[]).push(f)}});
const add=(h,tag,text)=>{const x=node(tag,text);h.children.push(x);return x},all=h=>h.children.flatMap(c=>[c,...all(c)]);
const ui={put:add,btn:(h,s,f)=>Object.assign(add(h,"button",s),{click:f}),number:(h,l,v)=>Object.assign(add(h,"input",l),{value:String(v)}),select:(h,l,o,v)=>Object.assign(add(h,"select",l),{value:String(v??o[0]?.[0]??"")}),check:(h,l)=>add(h,"input",l),details:(h,l)=>add(h,"details",l),autoPlan,setupPacket(){}};
let cur=null,said=null;const guide=root.EVSBattleGuide.create(ui,{commit:(next,m,r)=>{show(next);said=r},open(){},names:()=>root.EVSMapModel.make(cur??w,S),rerender(){}});
const show=x=>{cur=x;const h=node("div");guide.render(h,cur,{battles:cur.state.engagements.filter(e=>e.status==="reserved"),activeId:null,contacts:P.contacts(cur),location:null});return all(h)},has=(xs,id)=>xs.some(y=>y.id===id);
const weaken=(x,ids,keep)=>{const lots=[];for(const l of x.state.roster.lots){if(!ids.some(id=>l.place==="group:"+id)||l.status!=="ready"||co.get(l.cohortId).domain==="hardware"){lots.push(l);continue}const q=Math.max(1,Math.floor(l.quantity*keep));lots.push({...l,quantity:q});if(l.quantity>q)lots.push({...l,id:l.id+"#away",quantity:l.quantity-q,status:"regrouping"})}return {...x,state:{...x.state,roster:{...x.state.roster,lots}}}};
const empty=x=>{let gone=0;const sites=x.state.sites.map(d=>d.hex===HEX?(gone+=d.stock,{...d,stock:0}):d);return {...x,state:{...x.state,sites,food:{...x.state.food,discarded:x.state.food.discarded+gone}}}};
const host=put(w,mordor.slice(0,12),HEX);
const beaten=(x,none)=>{show(x).find(y=>y.id==="battle-setup").click();if(!none)show(cur).find(y=>y.textContent==="Let the computer play it").click();const r=cur.state.engagements.find(e=>e.status==="reserved");if(!r)return;const ys=show(cur),held=ys.find(y=>y.tag==="select"&&/held the field/.test(y.textContent));if(held)held.value=none??String(cur.state.roster.battles.find(b=>b.id===r.id).sides.findIndex(s=>s.includes("Mordor")));ys.find(y=>y.id==="battle-record").click()};
t("an army beaten before its own fortress goes back inside, and the siege begins",()=>{
 const x=P.settleEncounter(host,HEX,{override:{id:"pitched-battle"},reason:"They meet before the walls"}).next;assert.equal(P.cameOut(x,HEX).met,true);beaten(x);
 assert.match(said.title,/Victory for Mordor/);assert.match(said.text,/The beaten army goes back inside the walls of .+, and the siege begins\./);
 const z=P.siegeStatus(cur,HEX);assert.ok(z.quiet);assert.ok(z.inside.length&&z.inside.every(g=>IN.includes(g.id)));assert.equal(cur.state.sites.find(d=>d.hex===HEX).owner,"Eregion");
 for(const f of ["Mordor","Eregion"])assert.equal(people(cur,f),people(x,f),"every soldier is accounted for");assert.equal(month(cur).state.turn,cur.state.turn+1)});
t("an ally who is not at war with the attackers and stands by keeps nobody from going back inside",()=>{
 const by="Lindon",id=w.state.groups.find(g=>g.owner===by).id;let x=E.order(w,{kind:"relation",a:by,b:"Eregion",relation:"allied",evidence:"fortress test",reason:"fortress test"});
 x=put({...x,state:{...x.state,relations:x.state.relations.map(r=>[r.a,r.b].includes(by)&&[r.a,r.b].includes("Mordor")?{...r,kind:"neutral"}:r)}},[...mordor.slice(0,12),id],HEX);
 const g=P.gates(x,HEX);assert.ok(g);assert.ok(g.inside.every(y=>IN.includes(y.id)));x=P.settleEncounter(x,HEX,{override:{id:"pitched-battle"},reason:"They meet before the walls"}).next;beaten(x);
 assert.match(said.text,/goes back inside the walls/);const z=P.siegeStatus(cur,HEX);assert.ok(z.quiet);assert.ok(z.inside.every(y=>IN.includes(y.id)));assert.ok(z.attackers.every(y=>y.owner==="Mordor"));assert.equal(month(cur).state.turn,cur.state.turn+1)});
t("only as many as the food lasts half a year for stay inside, the smallest army first and always one",()=>{
 const s=host.state,x=P.gates(host,HEX),eats=S.demand,food=stock=>P.holders(s,{...x.site,stock},x.inside),all=x.inside.reduce((n,g)=>n+eats(s,g),0);
 assert.equal(food(all*P.HOLD_DAYS).length,x.inside.length);const one=food(0);assert.equal(one.length,1);assert.ok(x.inside.every(g=>eats(s,g)>=eats(s,one[0])));
 const shut=P.closeGates(empty(host),HEX);assert.deepEqual(shut.stay,one.map(g=>g.id));assert.equal(shut.leave.length,x.inside.length-1);for(const id of shut.leave)assert.notEqual(shut.next.state.groups.find(g=>g.id===id).hex,HEX);assert.ok(P.siegeStatus(shut.next,HEX).quiet)});
t("attackers beaten before the walls, and an army beaten in the open, fall back as before",()=>{
 const few=weaken(put(w,mordor.slice(0,1),HEX),mordor.slice(0,1),.05),x=G.hand(few,["Mordor",...new Set(P.gates(few,HEX).inside.map(g=>g.owner))],true),r=guide.unattended(x,HEX);assert.ok(r);assert.doesNotMatch(r.text,/inside/);assert.equal(P.contacts(r.next).length,0);
 assert.equal(P.cameOut(put(put(w,IN,"77,19"),mordor.slice(0,2),"77,19"),"77,19"),null)});
t("suggested orders keep a small garrison in every fortress near the enemy, in both openings and for every people",()=>{
 for(const [opening,most] of [["p02f-v9",12],["la3429-v1",12]]){let x=L.configure(E.open(opening),{enabled:true,build:true});x=G.hand(x,G.offered(x),true);const s=x.state,rows=G.list(x,names).filter(y=>y.kind==="garrison"),next=G.approveAll(x,names,rows).next;assert.ok(rows.length>0&&rows.length<most,opening+": "+rows.length);let checked=0;
  for(const f of G.offered(x))for(const hex of G.postsOf(next,f)){const d=next.state.sites.find(d=>d.hex===hex),stay=next.state.groups.filter(g=>g.hex===hex&&g.owner===f).map(g=>S.demand(s,g)).sort((a,b)=>a-b)[0];if(!stay)continue;checked++;
   const made=rows.find(y=>y.site===d.id);if(made)assert.ok(stay*360<=d.stock,d.id+": a new garrison lives a year on the store");
   assert.ok(!G.list(next,names).some(y=>y.faction===f&&y.kind==="garrison"&&y.site===d.id),d.id+": asked once")}
  assert.ok(checked>=3,opening+" "+checked)}
 const calm=G.hand(E.open("la3429-v1"),"Umbar",true);assert.deepEqual(G.postsOf(calm,"Umbar"),[],"a people at peace is not asked")});
console.log(n+" fortress checks passed");
