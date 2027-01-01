"use strict";
// Sallies (owner's choice, 2026-12-23): a besieged garrison may come out and fight. It is an ordinary battle; a garrison
// that loses goes back inside and the siege goes on, besiegers who lose fall back and the siege is over.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js","report_text.js","war_report.js","chronicle.js","battle_guide.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,L=root.EVSLogistics,G=root.EVSSuggest,S=E.context().S,ui_src=fs.readFileSync(path.join(__dirname,"battle_ui.js"),"utf8");
const autoPlan=new Function("E","ctx",ui_src.slice(ui_src.indexOf(" function autoPlan("),ui_src.indexOf(" function packing("))+"return autoPlan")(E,()=>E.context());
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},HEX="76,19",IN=["p02b-home-06-003","p02b-home-07-001"],RELIEF="p02b-home-06-001",NEAR="77,19";
let w=L.configure(E.open("p02f-v7"),{enabled:true,build:true});
w=E.order(w,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"sally test"});
w=E.order(w,{kind:"relation",a:"Mordor",b:"Eregion",relation:"hostile",evidence:"sally test"});
const put=(x,ids,hex)=>({...x,state:{...x.state,groups:x.state.groups.map(g=>ids.includes(g.id)?{...g,hex}:g)}}),mordor=w.state.groups.filter(g=>g.owner==="Mordor").map(g=>g.id),hand=(x,...f)=>G.hand(x,f,true);
w=put(w,w.state.groups.filter(g=>g.hex===HEX&&!IN.includes(g.id)).map(g=>g.id),"30,26");
const co=new Map(w.state.roster.cohorts.map(c=>[c.id,c])),people=(x,f)=>x.state.roster.lots.reduce((n,l)=>n+(l.owner===f&&co.get(l.cohortId)?.domain==="personnel"?l.quantity:0),0);
// Most of an army scattered, so that it is weak without anybody being lost.
const weaken=(x,ids,keep)=>{const lots=[];for(const l of x.state.roster.lots){if(!ids.some(id=>l.place==="group:"+id)||l.status!=="ready"||co.get(l.cohortId).domain==="hardware"){lots.push(l);continue}const q=Math.max(1,Math.floor(l.quantity*keep));lots.push({...l,quantity:q});if(l.quantity>q)lots.push({...l,id:l.id+"#away",quantity:l.quantity-q,status:"regrouping"})}return {...x,state:{...x.state,roster:{...x.state.roster,lots}}}};
const besieged=(k,keep=1)=>P.shutGates(weaken(put(w,mordor.slice(0,k),HEX),mordor.slice(0,k),keep),HEX).next;
const hungry=x=>{let gone=0;const less=d=>{const k=Math.floor(d.stock/20);gone+=d.stock-k;return {...d,stock:k}},groups=x.state.groups.map(g=>IN.includes(g.id)?less(g):g),sites=x.state.sites.map(d=>d.hex===HEX?less(d):d);return {...x,state:{...x.state,groups,sites,food:{...x.state.food,discarded:x.state.food.discarded+gone}}}};
const month=x=>{const t0=x.state.turn;for(let i=0;i<6&&x.state.turn===t0;i++)x=P.run(x,{idleMonth:true,allowShort:true,maxMonths:1}).next;return x};
const node=(tag,text)=>({tag,textContent:text??"",children:[],on:{},value:"",checked:false,hidden:false,append(...x){this.children.push(...x)},addEventListener(k,f){(this.on[k]??=[]).push(f)}});
const add=(h,tag,text)=>{const x=node(tag,text);h.children.push(x);return x},all=h=>h.children.flatMap(c=>[c,...all(c)]);
const ui={put:add,btn:(h,s,f)=>Object.assign(add(h,"button",s),{click:f}),number:(h,l,v)=>Object.assign(add(h,"input",l),{value:String(v)}),select:(h,l,o,v)=>Object.assign(add(h,"select",l),{value:String(v??o[0]?.[0]??"")}),check:(h,l)=>add(h,"input",l),details:(h,l)=>add(h,"details",l),autoPlan,setupPacket(){}};
// The page draws itself again after every change, as the real one does.
let cur=null,said=null;const guide=root.EVSBattleGuide.create(ui,{commit:(next,m,r)=>{show(next);said=r},open(){},names:()=>root.EVSMapModel.make(cur??w,S),rerender(){}});
const show=x=>{cur=x;const h=node("div");guide.render(h,cur,{battles:cur.state.engagements.filter(e=>e.status==="reserved"),activeId:null,contacts:P.contacts(cur),location:null});return all(h)},has=(xs,id)=>xs.some(y=>y.id===id);
const walls=(x,f)=>G.list(x,names).find(r=>r.kind==="walls"&&r.faction===f),strong=besieged(12),weak=besieged(1,.05);
t("a garrison that comes out ends the siege, and the campaign waits for an ordinary battle",()=>{
 assert.ok(P.canSally(strong,HEX));assert.equal(P.waiting(strong).length,0);const x=P.sally(strong,HEX).next;assert.ok(P.sallying(x,HEX));assert.equal(P.siegeStatus(x,HEX),null);assert.equal(P.waiting(x).length,1);
 assert.equal(P.run(x,{idleMonth:true}).event.kind,"contact");assert.equal(P.brief(x,HEX,{request:false}).encounter.id,"pitched-battle");assert.equal(G.shutter(x,HEX),null,"nobody suggests shutting the gates it has just opened");
 assert.throws(()=>P.sally(x,HEX),/No besieged garrison/);const back=P.shutGates(x,HEX).next;assert.equal(P.waiting(back).length,0);assert.ok(!P.sallying(back,HEX))});
t("outside its walls the garrison attacks and the besiegers stand",()=>{
 const side=x=>P.encounter(x,HEX).sides.find(y=>y.owners.includes("Eregion")).side,one=P.shutGates(put(put(w,[IN[1]],"30,26"),mordor.slice(0,1),HEX),HEX).next,x=P.sally(one,HEX).next,b=P.brief(x,HEX,{system:"LB",muster:true});assert.ok(b.request,b.exceptions.at(-1));assert.equal(b.scene.defender,1-side(x));assert.equal(b.scene.first,side(x));
 const m=P.stormWalls(one,HEX).next;assert.equal(P.brief(m,HEX,{system:"LB",muster:true}).scene.defender,side(m))});
// Fought by the computer; Mordor holds the field, also when neither army broke.
const beaten=(x,none)=>{show(x).find(y=>y.id==="battle-setup").click();if(!none)show(cur).find(y=>y.textContent==="Let the computer play it").click();const r=cur.state.engagements.find(e=>e.status==="reserved");if(!r)return;const ys=show(cur),held=ys.find(y=>y.tag==="select"&&/held the field/.test(y.textContent));if(held)held.value=none??String(cur.state.roster.battles.find(b=>b.id===r.id).sides.findIndex(s=>s.includes("Mordor")));ys.find(y=>y.id==="battle-record").click()};
let lost=null;
t("a garrison that loses goes back inside, the siege goes on, and it cannot try again the same month",()=>{
 const x=P.sally(strong,HEX).next,r=guide.unattended(x,HEX);assert.ok(r,"the computer can fight it");lost=r.next;assert.match(r.text,/goes back inside the walls of .+, and the siege goes on\./);
 for(const g of lost.state.groups.filter(g=>IN.includes(g.id)))assert.equal(g.hex,HEX);assert.equal(P.waiting(lost).length,0);assert.ok(P.siegeStatus(lost,HEX));assert.equal(lost.state.sites.find(d=>d.hex===HEX).owner,"Eregion");
 for(const f of ["Mordor","Eregion"])assert.equal(people(lost,f),people(x,f),"every soldier is accounted for");
 assert.ok(!P.canSally(lost,HEX));const next=month(lost);assert.equal(next.state.turn,lost.state.turn+1);assert.ok(P.siegeStatus(next,HEX));
 assert.ok(!has(show(lost),"siege-sally"));assert.ok(has(show(lost),"siege-storm"))});
t("the month after, the garrison can come out again and the walls can be stormed: each is a new battle",()=>{
 let x=lost;for(let i=0;i<3&&!P.canSally(x,HEX);i++)x=month(x);const c=y=>P.contacts(y).find(c=>c.hex===HEX);
 for(const y of [P.sally(x,HEX).next,P.stormWalls(x,HEX).next]){assert.equal(P.settledAt(y,c(y)),null);assert.ok(has(show(y),"battle-setup"),"the battle can be set up");beaten(y);assert.equal(cur.state.engagements.filter(e=>e.status==="settled").length,x.state.engagements.filter(e=>e.status==="settled").length+1)}});
t("besiegers who lose fall back and the siege is over",()=>{
 const x=P.sally(weak,HEX).next,r=guide.unattended(x,HEX);assert.ok(r);assert.doesNotMatch(r.text,/back inside/);assert.equal(P.contacts(r.next).length,0);assert.ok(r.next.state.sieges.every(z=>z.status!=="active"));assert.equal(r.next.state.sites.find(d=>d.hex===HEX).owner,"Eregion")});
// Found in a 3429 war: Rhovanion stood beside the Northern Longbeards with only hurt soldiers, so the same armies had to fight three times in one day.
t("a people beside the beaten side with nobody fit to fight falls back with it, and nobody has to fight twice",()=>{
 const FIELD=NEAR,friend=w.state.groups.find(g=>g.owner==="Lindon"&&S.combatReady(w.state,g)).id,foe=mordor.slice(0,8);
 const x0=E.order(E.order(w,{kind:"relation",a:"Mordor",b:"Lindon",relation:"hostile",evidence:"test"}),{kind:"relation",a:"Eregion",b:"Lindon",relation:"allied",evidence:"test"});
 let x=put(x0,[...foe,IN[0],friend],FIELD);assert.ok(!x.state.sites.some(d=>d.hex===FIELD));
 x={...x,state:{...x.state,roster:{...x.state.roster,lots:x.state.roster.lots.map(l=>l.place==="group:"+friend&&l.status==="ready"&&co.get(l.cohortId).domain!=="hardware"?{...l,status:"regrouping"}:l)}}};
 const R=E.module("./reconnaissance.cjs");for(const id of [...foe,IN[0]])x=R.posture(x,id,{stance:"offensive"});
 assert.ok(!S.combatReady(x.state,x.state.groups.find(g=>g.id===friend)));
 const r=guide.unattended(x,FIELD);assert.ok(r);assert.doesNotMatch(r.text,/could not fall back/);assert.equal(P.contacts(r.next).filter(c=>c.hex===FIELD).length,0);
 assert.ok(r.next.state.groups.filter(g=>foe.includes(g.id)).every(g=>g.hex===FIELD));assert.notEqual(r.next.state.groups.find(g=>g.id===friend).hex,FIELD)});
t("defenders who give their own orders and leave the gates open fight on the way; the player's own are asked",()=>{
 const x=weaken(put(w,mordor.slice(0,1),HEX),mordor.slice(0,1),.05);assert.ok(P.gates(x,HEX));assert.equal(G.shutter(x,HEX),null);assert.equal(guide.unattended(hand(x,"Mordor"),HEX),null);
 const others=[...new Set(P.gates(x,HEX).inside.map(g=>g.owner))],r=guide.unattended(hand(x,"Mordor",...others),HEX);assert.ok(r);assert.equal(P.contacts(r.next).length,0);assert.equal(r.next.state.sites.find(d=>d.hex===HEX).owner,"Eregion")});
t("the battle desk offers it to whoever holds the walls, not to a player who only besieges",()=>{
 assert.ok(has(show(strong),"siege-sally"));assert.ok(has(show(hand(strong,"Mordor")),"siege-sally"));assert.ok(!has(show(hand(strong,"Mordor")),"siege-storm"));assert.ok(!has(show(hand(strong,"Eregion")),"siege-sally"));assert.ok(has(show(hand(strong,"Eregion")),"siege-storm"));
 // Somebody else's siege is theirs to decide.
 const others=show(hand(strong,"Mordor","Eregion"));for(const id of ["siege-storm","siege-lift","siege-sally"])assert.ok(!has(others,id),id);
 const b=show(strong).find(y=>y.id==="siege-sally");b.click();assert.ok(P.sallying(cur,HEX));assert.match(show(cur).map(y=>y.textContent).join("\n"),/comes out to fight the besiegers/)});
t("the battle desk lets the player send some of the besiegers away",()=>{
 const xs=show(strong),box=xs.find(y=>y.id==="siege-part"),first=all(box).find(y=>y.tag==="input");first.checked=true;all(box).find(y=>y.id==="siege-leave").click();
 assert.equal(P.siegeStatus(cur,HEX).attackers.length,11);assert.equal(said.title,"Part of the besiegers leave");assert.match(said.text,/goes on\. .+ falls back to /);assert.ok(!has(show(besieged(1)),"siege-part"))});
t("suggested orders come out when the odds are good, never when they are hopeless, even with the food nearly gone",()=>{
 assert.equal(walls(hand(strong,"Eregion"),"Eregion"),undefined);assert.equal(walls(hand(hungry(strong),"Eregion"),"Eregion"),undefined);
 const x=hand(weak,"Eregion"),y=walls(x,"Eregion");assert.equal(y?.act,"sally");assert.ok(P.sallying(G.approve(x,y,names).next,HEX));assert.equal(walls(lost&&hand(lost,"Eregion"),"Eregion"),undefined)});
t("with less than a month of food, even odds are enough",()=>{
 // The besieging strength between the two thresholds is looked for, so that the test does not hang on the troop lists.
 let found=null;for(let k=.05;k<=1&&!found;k+=.05){const x=besieged(1,k),plain=walls(hand(x,"Eregion"),"Eregion"),low=walls(hand(hungry(x),"Eregion"),"Eregion");if(!plain&&low)found=low}
 for(let m=2;m<8&&!found;m++)for(let k=.2;k<=1&&!found;k+=.1){const x=besieged(m,k);if(!walls(hand(x,"Eregion"),"Eregion"))found=walls(hand(hungry(x),"Eregion"),"Eregion")??null}
 assert.equal(found?.act,"sally");assert.match(found.why,/food inside lasts about \d+ more days/)});
t("a relief army counts the garrison that will join it",()=>{
 // The relief knows of the besiegers from a report, as scouts would write it.
 const R=E.module("./reconnaissance.cjs"),told=[];for(let m=1;m<8;m++)for(const k of [.3,.6,1]){const x=put(besieged(m,k),[RELIEF],NEAR),recon=JSON.parse(JSON.stringify(x.recon??R.blank(x.state)));recon.cursor=x.state.turn*30;
  for(const id of mordor.slice(0,m))(recon.intel.Eregion??={})[id]={level:1,label:"Contact",abs:recon.cursor,turn:x.state.turn,day:0,owner:"Mordor",by:RELIEF,distance:1,where:{hex:HEX},size:"3,001-12,000"};
  const y={...x,recon};assert.ok(G.enemies(y,"Eregion").some(e=>e.hex===HEX),"a garrison shut in does not hide its besiegers");const a=G.list(hand(y,"Eregion"),names,{all:true}).find(r=>r.kind==="attack"&&r.to===HEX);if(a)told.push(a.why)}
 assert.ok(told.some(y=>/The besieged garrison, [\d,]+ ready, joins in/.test(y)),JSON.stringify(told))});
t("a garrison that loses beside a relief army goes back inside too, and only the relief falls back",()=>{
 const ally=w.state.groups.find(g=>g.owner==="Lindon"&&w.state.roster.lots.some(l=>l.place==="group:"+g.id&&l.status==="ready"&&l.quantity>500)).id;
 for(const id of [RELIEF,ally]){let x=put(strong,[id],HEX);assert.equal(P.waiting(x).length,1);assert.ok(P.cameOut(x,HEX));x=P.settleEncounter(x,HEX,{override:{id:"pitched-battle"},reason:"Relief arrives"}).next;
  beaten(x);assert.match(said.title,/Victory for Mordor/,id);assert.match(said.text,/The garrison goes back inside the walls of .+ falls? back to /);
  assert.equal(P.waiting(cur).length,0);const z=P.siegeStatus(cur,HEX);assert.ok(z.quiet);const inside=z.inside.map(g=>g.id);assert.ok(inside.length&&inside.every(i=>IN.includes(i)));
  const g=cur.state.groups.find(g=>g.id===id);assert.ok(g&&g.hex!==HEX,"the relief is outside");for(const f of ["Mordor","Eregion","Lindon"])assert.equal(people(cur,f),people(x,f),"every soldier is accounted for");
  assert.equal(month(cur).state.turn,cur.state.turn+1)}});
t("when nobody left the field, sending the garrison's side back sends it inside",()=>{
 const x=P.settleEncounter(put(strong,[RELIEF],HEX),HEX,{override:{id:"pitched-battle"},reason:"Relief arrives"}).next;for(const y0 of [x,P.sally(strong,HEX).next]){beaten(y0,"none");
  assert.equal(P.waiting(cur).length,1);show(cur).find(y=>y.textContent==="Send Eregion back").click();assert.match(said.text,/goes back inside the walls/);assert.ok(P.siegeStatus(cur,HEX).inside.every(g=>IN.includes(g.id)))}});
t("a garrison beaten when its walls are stormed does not go back inside",()=>{
 const x=P.stormWalls(strong,HEX).next;assert.equal(P.cameOut(x,HEX),null);beaten(x);assert.match(said.title,/Victory for Mordor/);assert.doesNotMatch(said.text,/back inside/);assert.ok(cur.state.groups.filter(g=>IN.includes(g.id)).every(g=>g.hex!==HEX))});
t("the report and the chronicle tell of it",()=>{
 const run={next:lost,months:0,monthly:[],event:{kind:"limit",text:""},to:"January 1693"},m=root.EVSMapModel.make(strong,S),text=root.EVSReport.run(strong,run,m);assert.doesNotMatch(text,/undefined/);assert.match(text,/came out to fight the besiegers/);
 const c=root.EVSChronicle.tell(lost.state,{realm:f=>f,place:h=>h,date:t=>String(t)});assert.doesNotMatch(JSON.stringify(c),/gave up the siege/);assert.match(JSON.stringify(c),/came out to fight the besiegers.*sally beaten back/)});
console.log(n+" sally checks passed");
