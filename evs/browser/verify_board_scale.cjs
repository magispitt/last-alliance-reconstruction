"use strict";
// Lost Battles counters are scaled to each battle, so that both armies fit on the board, and the setup says how many
// men each one stands for.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","report_text.js","battle_guide.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,S=E.context().S;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
// One Mordor army and one Lindon army placed in the same open hex.
const start=E.open("p02f-v4"),hex="90,20",mordor="p02b-home-27-001",lindon="p02b-home-20-001";
const facing={...start,state:{...start.state,groups:start.state.groups.map(g=>[mordor,lindon].includes(g.id)?{...g,hex}:g)}};
const met=P.settleEncounter(facing,hex,{override:{id:"pitched-battle"},reason:"Both sides fight"}).next;
const side=(m,k)=>m.config.units.filter(u=>u.side===k),full=P.brief(met,hex,{system:"LB",muster:true}),m=full.request?.manifest;
const troops=k=>full.sides[k].groups.flatMap(g=>g.troops).reduce((a,t)=>a+t.quantity,0),placed=(m,k)=>side(m,k).reduce((a,u)=>a+m.ordinaryAllocation.membership[u.id].capacity,0);
t("two whole armies fit: at most 24 counters a side, and nearly everyone is on the board",()=>{
 assert.ok(m,full.exceptions.join("; "));const a=m.ordinaryAllocation;assert.ok(a.M>1);const most=Math.max(side(m,0).length,side(m,1).length);assert.ok(most<=24&&most>=16,String(most));
 for(const k of [0,1])assert.ok(placed(m,k)>=.9*troops(k),placed(m,k)+" of "+troops(k));
 for(const c of Object.values(a.membership))assert.ok(Math.abs(c.ratio-1)<=.2+1e-9)});
// The whole smaller army against at most q men of the larger one.
const picks=q=>full.sides.flatMap(x=>{let left=x.side===(troops(0)<troops(1)?0:1)?Infinity:q;return x.groups.flatMap(g=>g.troops).map(t=>{const quantity=Math.min(left,t.quantity);left-=quantity;return {side:x.side,lotId:t.lot,quantity}}).filter(p=>p.quantity)});
t("a small battle keeps the game's own scale",()=>{
 const small=P.brief(met,hex,{system:"LB",muster:true,picks:picks(4000)}).request.manifest;assert.equal(small.ordinaryAllocation.M,1);
 for(const c of Object.values(small.ordinaryAllocation.membership))assert.ok([125,250,500,1000].includes(c.capacity))});
t("the setup, before and after, says how many men a counter stands for and how many counters each side has",()=>{
 const node=(tag,text)=>({tag,textContent:text??"",children:[],on:{},value:"",checked:false,hidden:false,append(...x){this.children.push(...x)},addEventListener(k,f){(this.on[k]??=[]).push(f)}});
 const put=(h,tag,text)=>{const x=node(tag,text);h.children.push(x);return x},ui={put,btn:(h,s,f)=>Object.assign(put(h,"button",s),{click:f}),number:(h,l,v)=>Object.assign(put(h,"input",l),{value:String(v)}),select:(h,l,o,v)=>Object.assign(put(h,"select",l),{value:String(v??o[0]?.[0]??"")}),check:(h,l)=>put(h,"input",l),details:(h,l)=>put(h,"details",l),autoPlan(){},setupPacket(){}};
 const all=h=>h.children.flatMap(c=>[c,...all(c)]);let w=met,said=null,active=null;
 const guide=root.EVSBattleGuide.create(ui,{commit:(next,msg,rep)=>{w=next;said=rep},open:id=>{active=id},names:()=>root.EVSMapModel.make(w,S),rerender(){}});
 const show=()=>{const h=node("div");guide.render(h,w,{battles:w.state.engagements.filter(e=>e.status==="reserved"),activeId:active,contacts:P.contacts(w),location:null});return all(h)};
 const text=/^In this battle one counter stands for about [\d,]+ (veteran|ordinary|levy).* foot soldiers.*\. (Lindon|Mordor) has \d+ counters, (Lindon|Mordor) has \d+ counters\.$/;
 let ns=show();const game=ns.find(x=>x.tag==="select"&&x.textContent==="Game"),line=()=>ns.find(x=>/one counter stands for/.test(x.textContent)&&!x.hidden)?.textContent;
 game.value="WotR";game.on.change.forEach(f=>f());assert.equal(line(),undefined);game.value="LB";game.on.change.forEach(f=>f());const before=line();assert.match(before,text);
 // Fewer troops on the larger side, fewer men to a counter.
 const inputs=ns.filter(x=>x.tag==="input"&&x.on.change?.length),was=inputs.map(x=>x.value);{const big=inputs.reduce((a,b)=>Number(b.value)>Number(a.value)?b:a);big.value=String(Math.floor(Number(big.value)/2))}inputs[0].on.change[0]();const less=line();assert.match(less,text);
 const first=s=>Number(/about ([\d,]+)/.exec(s)[1].replaceAll(",",""));assert.ok(first(less)<first(before));inputs.forEach((x,i)=>x.value=was[i]);
 ns.find(x=>x.textContent==="Set up the battle").click();assert.ok(said.text.includes(before),said.text);ns=show();assert.equal(line(),before)});
console.log(n+" board-scale checks passed");
