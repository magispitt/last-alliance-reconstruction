"use strict";
// From the campaign to the table and back: siege engines and their crews reach the table, each side stays within its
// points, the setup sheet says in plain words all a player needs, one figure for soldiers lost is split and shown before it
// is recorded, and the player says what became of each hero.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","report_text.js","war_report.js","wotr_scenarios.js","chronicle.js","lb_board.js","table_sheet.js","battle_guide.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,S=E.context().S,ui_src=fs.readFileSync(path.join(__dirname,"battle_ui.js"),"utf8");
const autoPlan=new Function("E","ctx",ui_src.slice(ui_src.indexOf(" function autoPlan("),ui_src.indexOf(" function packing("))+"return autoPlan")(E,()=>E.context());
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const start=E.open("p02f-v5"),hex="90,20",mordor="p02b-home-27-001",lindon="p02b-home-20-001";
const facing={...start,state:{...start.state,groups:start.state.groups.map(g=>[mordor,lindon].includes(g.id)?{...g,hex}:g)}};
const met=P.settleEncounter(facing,hex,{override:{id:"pitched-battle"},reason:"Both sides fight"}).next;
const node=(tag,text)=>({tag,textContent:text??"",children:[],on:{},value:"",checked:false,hidden:false,append(...x){this.children.push(...x)},addEventListener(k,f){(this.on[k]??=[]).push(f)}});
const put=(h,tag,text)=>{const x=node(tag,text);h.children.push(x);return x},all=h=>h.children.flatMap(c=>[c,...all(c)]);
const ui={put,btn:(h,s,f)=>Object.assign(put(h,"button",s),{click:f}),number:(h,l,v)=>Object.assign(put(h,"input",l),{value:String(v)}),select:(h,l,o,v)=>Object.assign(put(h,"select",l),{value:String(v??o[0]?.[0]??"")}),check:(h,l)=>put(h,"input",l),details:(h,l)=>put(h,"details",l),autoPlan};
function play(game,points){
 let w=met,said=null;const guide=root.EVSBattleGuide.create(ui,{commit:(next,msg,rep)=>{w=next;said=rep},open(){},names:()=>root.EVSMapModel.make(w,S),rerender(){}});
 const show=()=>{const h=node("div"),b=w.state.engagements.filter(e=>e.status==="reserved");guide.render(h,w,{battles:b,activeId:b[0]?.id,contacts:P.contacts(w),location:null});return all(h)};
 const ns=show(),g=ns.find(x=>x.tag==="select"&&x.textContent==="Game");g.value=game;g.on.change.forEach(f=>f());const cap=ns.find(x=>x.textContent==="Points for each side (0 = whole armies)");if(cap)cap.value=String(points);ns.find(x=>x.textContent==="Set up the battle").click();
 return {show,world:()=>w,said:()=>said,draft:()=>w.drafts.at(-1)};
}
const {refs}=E.context(),T=root.EVSTableSheet,label=["Lindon","Mordor"];
const armies=d=>[0,1].map(i=>T.army(d.fates.manifest,d.rosters.main,i,refs,c=>c.label??c.profile));
for(const game of ["WotR","SBG"])t(game+": engines take the table with their crews, and nobody of theirs is left without a line",()=>{
 const d=play(game,0).draft(),r=d.rosters.main,comp=new Map(d.fates.manifest.components.map(c=>[c.id,c])),guns=r.lines.filter(l=>comp.get(l.members[0].componentId).kind==="artillery");
 assert.ok(guns.length,"the fixture brings engines");for(const l of guns){assert.ok(l.points>0);assert.ok(l.members.some(m=>comp.get(m.componentId).kind==="crew"))}
 assert.ok(!r.residuals.some(x=>comp.get(x.componentId).kind==="artillery"))});
for(const [game,points] of [["WotR",10000],["WotR",2000],["SBG",1500]])t(game+": a detachment keeps within "+points+" points a side and uses most of them",()=>{
 const x=play(game,points),a=armies(x.draft());for(const y of a)assert.ok(y.points<=points&&y.points>points*.85,game+" "+y.points);assert.doesNotMatch(x.said().text,/over the limit/)});
t("engines standing in several lots are counted together",()=>{
 const k=met.state.roster.cohorts.find(c=>c.kind==="artillery"&&c.faction==="Mordor"&&met.state.roster.lots.some(l=>l.cohortId===c.id&&l.place==="group:"+mordor&&l.status==="ready")).id,key=P.brief(met,hex,{system:"WotR",muster:true,request:false}).sides.find(s=>s.groups.some(g=>g.id===mordor)).side+"|"+k;
 const n=ask=>P.brief(met,hex,{system:"WotR",muster:true,specials:ask}).assets.packages.reduce((a,p)=>a+p.primary.quantity,0);assert.equal(n([[key,2],[key,1]]),n([[key,3]]));assert.equal(n([[key,3]]),3)});
t("an engine fights only with a full crew fit for work, also when the crew stands in many lots after a battle",()=>{
 const co=new Map(met.state.roster.cohorts.map(c=>[c.id,c])),gun=met.state.roster.cohorts.find(c=>c.kind==="artillery"&&c.faction==="Mordor"&&c.profile==="siege"),side=P.brief(met,hex,{system:"WotR",muster:true,request:false}).sides.find(s=>s.groups.some(g=>g.id===mordor)).side,place="group:"+mordor;
 const sum=(w,f)=>w.state.roster.lots.reduce((n,l)=>n+(l.place===place&&l.status==="ready"&&f(co.get(l.cohortId))?l.quantity:0),0),mine=c=>c.kind==="crew"&&c.faction==="Mordor"&&c.profile==="siege",guns=sum(met,c=>c.id===gun.id),all=sum(met,mine);assert.ok(guns>1&&all>=guns*10);
 // Keeps so many of the crew fit, in lots of 7; the others are wounded.
 const cut=keep=>{let left=keep;const lots=met.state.roster.lots.flatMap(l=>{if(l.place!==place||l.status!=="ready"||!mine(co.get(l.cohortId)))return [l];const out=[];let q=l.quantity;for(let i=0;q>0&&left>0;i++){const k=Math.min(7,q,left);out.push({...l,id:l.id+"#"+i,quantity:k});q-=k;left-=k}if(q)out.push({...l,id:l.id+"#hurt",quantity:q,status:"wounded"});return out});return {...met,state:{...met.state,roster:{...met.state.roster,lots}}}};
 for(const [crew,most] of [[all,guns],[25,2],[9,0]])for(const system of ["WotR","SBG"]){const a=P.brief(cut(crew),hex,{system,muster:true,specials:[[side+"|"+gun.id,guns]]}).assets,n=a.packages.reduce((k,p)=>k+p.primary.quantity,0);assert.equal(n,Math.min(guns,most));assert.equal(a.skipped.reduce((k,x)=>k+x.quantity,0),guns-n)}});
t("the setup sheet has armies, ground, scenario and what to write down, without engine words",()=>{
 const x=play("WotR",10000),d=x.draft(),b=P.brief(x.world(),hex,{system:"WotR",request:false}),f=P.fieldFacts(x.world(),hex,b),a=armies(d);
 const html=T.page({system:"WotR",game:"War of the Ring",title:"Lindon against Mordor",label,armies:a,ground:T.ground(f,label,"the ford"),idea:"",scenario:root.EVSWotRScenarios.sheet(d.scenario),skirmish:true}),text=html.replace(/<style>.*<\/style>/,"").replace(/<[^>]+>/g," ");
 for(const part of ["The ground","Scenario:","Who wins","Write down","Victory points","Who held the field","lost: soldiers"])assert.ok(text.includes(part),part);
 for(const y of a){assert.ok(text.includes(T.size(y)));for(const h of y.heroes)assert.ok(text.includes(h.name+": came through"))}
 assert.doesNotMatch(text,/undefined|NaN|p02b|personnel|residual|referee|1:1|side 0|battle-\d/i);
 const sbg=T.body({system:"SBG",game:"Strategy Battle Game",title:"x",label,armies:armies(play("SBG",1500).draft()),ground:T.ground(f,label,"the ford"),scenario:null,skirmish:true});assert.match(sbg,/Pick one from your rulebook/)});
t("soldiers lost are split before they are recorded, and a hero's fate is the player's word",()=>{
 const x=play("SBG",1500);let ns=x.show();const at=(name,i=0)=>ns.filter(y=>y.textContent===name)[i],man=x.draft().fates.manifest,hero=man.components.find(c=>c.kind==="hero"&&c.scope==="main");assert.ok(hero);
 assert.equal(ns.find(y=>y.textContent.startsWith("Enter losses as")).value,"table");at("Who held the field?").value="0";at("Soldiers lost",0).value="10";at("Soldiers lost",1).value="30";at("Who held the field?").on.change.forEach(f=>f());
 assert.ok(ns.some(y=>/^This records: .*2 killed, 8 wounded.*8 killed, 14 wounded, 8 missing/.test(y.textContent)),ns.map(y=>y.textContent).filter(y=>/^This records/.test(y)).join());
 const pick=ns.find(y=>y.tag==="select"&&y.textContent===hero.label.replace(/\s*\(.*$/,""));assert.ok(pick,"a choice for "+hero.label);pick.value="captured";ns.find(y=>y.textContent==="Record the result").click();
 const ledger=x.world().state.roster,b=ledger.battles.at(-1),lots=ledger.lots.filter(l=>l.cohortId===ledger.cohorts.find(c=>c.stockId===hero.stockId).id);assert.ok(b.settlement);assert.equal(lots.filter(l=>l.status==="captured").reduce((n,l)=>n+l.quantity,0),1)});
t("Lost Battles on one's own table: a sheet of counters, and the counters at the end give the losses",()=>{
 const x=play("LB",0),m=x.draft().fates.manifest,ns=x.show(),count=i=>m.config.units.filter(u=>u.side===i).length,men=i=>m.components.filter(c=>c.side===i&&c.scope==="main"&&c.domain==="personnel").reduce((k,c)=>k+c.quantity,0);assert.ok(ns.some(y=>y.textContent==="Open the setup sheet"));
 const text=T.page({title:"x",html:T.counters(m,{label,name:()=>null,title:"Lindon against Mordor",scale:"",score:[0,12],heroes:["Elrond"]})}).replace(/<style>.*<\/style>/,"").replace(/<[^>]+>/g," ");
 for(const part of ["Lindon: "+count(0)+" counters","Mordor: "+count(1)+" counters","key zone","moves first","Mordor starts with 12 points in hand","Elrond: came through"])assert.ok(text.includes(part),part);assert.doesNotMatch(text,/undefined|NaN|p02b|null/);
 const says=()=>ns.find(y=>/^This records|^Check|had only/.test(y.textContent)).textContent,held=ns.find(y=>y.textContent==="Who held the field?"),box=(name,i)=>ns.filter(y=>y.textContent===name)[i],tell=()=>held.on.change.forEach(f=>f());
 assert.equal(ns.find(y=>y.textContent==="Enter losses as").value,"counters");held.value="0";box("Counters shattered",1).value=String(count(1)+1);tell();assert.match(says(),/Mordor had only/);
 box("Counters shattered",1).value="2";box("Counters spent",0).value="3";tell();assert.match(says(),/Lindon [\d,]+ killed, [\d,]+ wounded, [\d,]+ scattered; Mordor [\d,]+ killed/);
 const hero=m.components.find(c=>c.kind==="hero"&&c.scope==="main"&&c.side===0),name=hero.label.replace(/\s*\(.*$/,"");ns.find(y=>y.tag==="select"&&y.textContent===name).value="wounded";ns.find(y=>y.textContent==="Record the result").click();
 const f=x.world().state.roster.battles.at(-1).settlement;assert.ok(f);assert.match(x.said().text,new RegExp(name+" was wounded\\."));
 const away=label.map(l=>Number(x.said().text.match(new RegExp(l+" lost .* Another ([\\d,]+) are scattered"))[1].replaceAll(",","")));assert.ok(away[1]>men(1)/2,"an army that broke is scattered");assert.ok(away[0]<men(0)/4);
 const told=root.EVSWars.battles(x.world().state).at(-1);assert.equal(told.won,0,"the campaign knows who won");assert.deepEqual(told.fought,[men(0),men(1)]);assert.equal(told.system,"LB")});
console.log(n+" table sheet checks passed");
