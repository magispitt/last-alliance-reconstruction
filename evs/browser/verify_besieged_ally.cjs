"use strict";
// Suggested orders for the allies of a besieged fortress: they hear who stands outside, march to its relief or gather for it
// first, enter the battle together, and are told why when nothing can be done.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js","report_text.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,L=root.EVSLogistics,G=root.EVSSuggest,C=root.EVSCommand;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},A="Dunlending ancestors",HEX="76,19",IN=["p02b-home-06-003","p02b-home-07-001"];
let w=L.configure(E.open("p02f-v4"),{enabled:true,build:true});
w=E.order(w,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"relief test"});
w=E.order(w,{kind:"relation",a:"Mordor",b:"Eregion",relation:"hostile",evidence:"relief test"});
const put=(x,ids,hex)=>({...x,state:{...x.state,groups:x.state.groups.map(g=>ids.includes(g.id)?{...g,hex}:g)}}),mordor=w.state.groups.filter(g=>g.owner==="Mordor").map(g=>g.id);
// Only the two armies of the garrison are at home.
w=put(w,w.state.groups.filter(g=>g.hex===HEX&&!IN.includes(g.id)).map(g=>g.id),"30,26");
// Food taken out of the world is entered as thrown away, so that the books still balance.
const empty=(x,ids,site=false)=>{let gone=0;const none=g=>{gone+=g.stock;return {...g,stock:0,lastSupply:{...(g.lastSupply??{}),demand:1,deficit:1,ratio:1}}},groups=x.state.groups.map(g=>ids.includes(g.id)?none(g):g),sites=x.state.sites.map(d=>site&&d.hex===HEX?(gone+=d.stock,{...d,stock:0}):d);return {...x,state:{...x.state,groups,sites,food:{...x.state.food,discarded:x.state.food.discarded+gone}}}};
const host=put(w,mordor.slice(0,12),HEX),band=put(w,mordor.slice(0,1),HEX),hand=(x,...f)=>G.hand(x,f,true),walls=(x,f)=>G.list(x,names).find(r=>r.kind==="walls"&&r.faction===f);
let shut;
t("defenders who would be outmatched shut the gates",()=>{
 const x=walls(hand(host,"Eregion"),"Eregion");assert.equal(x?.act,"closeGates",JSON.stringify(x));assert.deepEqual(x.ids.slice().sort(),IN);
 shut=G.approve(hand(host,"Eregion"),x,names);assert.equal(shut.confirm,false);shut=shut.next;assert.equal(P.waiting(shut).length,0);assert.ok(P.siegeStatus(shut,HEX));assert.equal(walls(shut,"Eregion"),undefined)});
const mine=f=>w.state.groups.filter(g=>g.owner===f).map(g=>g.id);
for(const [a,relation] of [["Mordor","hostile"],["Eregion","allied"]])w=E.order(w,{kind:"relation",a,b:"Lindon",relation,evidence:"relief test"});
const lindon=mine("Lindon"),field=mine("Eregion").filter(id=>!IN.includes(id)),TOWN="81,11";
// Twelve armies of Mordor outside, two of Eregion inside, n armies of Lindon within reach and the rest of Eregion at a hex.
const siege=(n,eregion)=>{let x=put(put(put(w,lindon,"13,27"),field,eregion),lindon.slice(-n),"64,20");x=hand(put(x,mordor.slice(0,12),HEX),"Eregion");return hand(G.approve(x,walls(x,"Eregion"),names).next,"Lindon")};
const find=(x,key)=>G.list(x,names,{advice:true}).find(r=>r.faction==="Lindon"&&r.key.startsWith(key));
let strong;
t("allies strong enough march to the relief, though their own scouts have seen nothing",()=>{
 strong=siege(4,TOWN);assert.equal(E.module("./reconnaissance.cjs").reports(strong,"Lindon").filter(r=>r.owner==="Mordor").length,0);
 const x=find(strong,"relief:"+HEX);assert.equal(x?.kind,"offensive",JSON.stringify(x));assert.equal(x.to,HEX);assert.match(x.why,/men of Mordor besiege .* food for about \d+ days/)});
t("those too weak alone gather first with an ally, at a town of their side",()=>{
 const x=siege(2,TOWN),y=find(x,"rally:"+HEX);assert.equal(y?.kind,"gather",JSON.stringify(y));assert.equal(y.to,TOWN);assert.match(y.why,/with Eregion and then march as one/);assert.equal(find(x,"relief:"),undefined)});
t("a joint relief stands once approved, though the ally beside it has no orders yet; left alone it is halted",()=>{
 const joint=(from,ally)=>{let x=put(put(siege(1,from),lindon.slice(-1),from),field,ally);x=C.add(x,{name:"March to the relief of "+HEX,kind:"attack",ids:lindon.slice(-1),target:{type:"hex",id:HEX},radius:0,autoLoad:true,suggested:true});return G.list(x,names,{advice:true}).filter(r=>r.faction==="Lindon"&&r.ids.includes(lindon.at(-1)))};
 assert.deepEqual(joint("81,11","81,11").map(r=>r.key),[]);assert.ok(joint("64,20","30,26").length)});
t("the first army of a strong enough relief does not turn back at the sight of the besiegers",()=>{
 const four=lindon.slice(-4);let x=put(siege(4,TOWN),four.slice(0,1),"73,20");const back=z=>G.list(z,names,{advice:true}).filter(r=>r.faction==="Lindon"&&r.ids.includes(four[0])).map(r=>r.kind);assert.deepEqual(back(x),["withdraw"]);
 x=C.add(x,{name:"March to the relief of "+HEX,kind:"attack",ids:four,target:{type:"hex",id:HEX},radius:0,autoLoad:true,suggested:true});assert.deepEqual(back(x),[])});
t("where nobody can help, the reason is given and there is nothing to approve",()=>{
 const x=siege(1,"30,26"),y=find(x,"besieged:"+HEX);assert.equal(y?.kind,"hold",JSON.stringify(y));assert.match(y.title,/can't be relieved now/);assert.match(y.why,/no clear advantage/);
 assert.ok(!G.list(x,names).some(r=>r.kind==="hold"));assert.equal(find(x,"relief:"),undefined);assert.equal(find(x,"rally:"),undefined)});
t("a people at war with the besiegers but not allied to the besieged is told nothing",()=>{
 const x=siege(4,TOWN),y=E.order(x,{kind:"relation",a:"Eregion",b:"Lindon",relation:"neutral",evidence:"relief test"});assert.ok(!G.list(y,names,{advice:true}).some(r=>r.faction==="Lindon"&&r.to===HEX))});
t("the relief is called off once the siege is over",()=>{
 const x=G.approve(strong,find(strong,"relief:"),names).next,op=x.command.operations.at(-1);assert.equal(op.target.id,HEX);
 const y=put({...x,state:{...x.state,sieges:x.state.sieges.map(z=>({...z,status:"lifted"}))}},mordor,"140,23");
 assert.ok(G.list(y,names,{advice:true}).every(r=>!r.key.startsWith("relief:")&&!r.key.startsWith("besieged:")))});
t("allies who march on the same place meet the enemy in one battle",()=>{
 const from="73,20";let x=put(put(siege(4,from),lindon.slice(-4),"72,20"),field,from);
 for(const [i,ids] of [lindon.slice(-4),field].entries())x=C.add(x,{name:"March to the relief of "+HEX,kind:"attack",ids,target:{type:"hex",id:HEX},radius:0,autoLoad:true,suggested:true});
 const r=C.execute(x,null,null,{stopOnContact:true});assert.equal(r.contact?.hex,HEX);const at=id=>r.next.state.groups.find(g=>g.id===id).hex;
 for(const id of [...lindon.slice(-4),...field])assert.equal(at(id),HEX,id+" was left behind")});
t("Mordor's side gets the same: its ally marches to the relief of its fortress, and it hears of the siege itself",()=>{
 const M="126,13",rhun=mine("Rhûn");let x=E.order(w,{kind:"relation",a:"Rhûn",b:"Mordor",relation:"allied",evidence:"relief test"});for(const b of ["Lindon","Eregion"])x=E.order(x,{kind:"relation",a:"Rhûn",b,relation:"hostile",evidence:"relief test"});
 x=hand(put(put(x,mordor,"151,4"),mordor.slice(0,1),M),"Mordor");x=put(x,lindon,M);x=G.approve(x,walls(x,"Mordor"),names).next;
 const seen=(n,foes)=>{let z=put(put(x,rhun.slice(0,n),"143,6"),lindon.slice(foes),"13,27");z={...z,state:{...z.state,sieges:z.state.sieges.map(q=>({...q,groups:q.groups.filter(id=>!lindon.slice(foes).includes(id))}))}};return G.list(hand(z,"Rhûn","Mordor"),names,{advice:true})};
 const all=seen(24,2),few=seen(4,10);assert.equal(all.find(r=>r.faction==="Rhûn"&&r.key==="relief:"+M)?.kind,"offensive",JSON.stringify(all.map(r=>r.key)));
 assert.equal(few.find(r=>r.faction==="Rhûn"&&r.to===M)?.kind,"hold");assert.match(few.find(r=>r.faction==="Mordor"&&r.to===M)?.why,/None of your armies .* within 75 days/)});
console.log(n+" checks passed");
