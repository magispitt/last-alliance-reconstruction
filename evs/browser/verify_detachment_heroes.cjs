"use strict";
// SBG and WotR are played 1:1. A points limit fields the same share of both sides, but heroes give a skirmish its
// stakes: every side that brings a hero keeps at least one, and a side pushed over the limit by its heroes is named.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","report_text.js","battle_guide.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,S=E.context().S,ui_src=fs.readFileSync(path.join(__dirname,"battle_ui.js"),"utf8");
const autoPlan=new Function("E","ctx",ui_src.slice(ui_src.indexOf(" function autoPlan("),ui_src.indexOf(" function packing("))+"return autoPlan")(E,()=>E.context());
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const start=E.open("p02f-v5"),hex="90,20",mordor="p02b-home-27-001",lindon="p02b-home-20-001";
const facing={...start,state:{...start.state,groups:start.state.groups.map(g=>[mordor,lindon].includes(g.id)?{...g,hex}:g)}};
const met=P.settleEncounter(facing,hex,{override:{id:"pitched-battle"},reason:"Both sides fight"}).next;
const node=(tag,text)=>({tag,textContent:text??"",children:[],on:{},value:"",checked:false,hidden:false,append(...x){this.children.push(...x)},addEventListener(k,f){(this.on[k]??=[]).push(f)}});
const put=(h,tag,text)=>{const x=node(tag,text);h.children.push(x);return x},all=h=>h.children.flatMap(c=>[c,...all(c)]);
const ui={put,btn:(h,s,f)=>Object.assign(put(h,"button",s),{click:f}),number:(h,l,v)=>Object.assign(put(h,"input",l),{value:String(v)}),select:(h,l,o,v)=>Object.assign(put(h,"select",l),{value:String(v??o[0]?.[0]??"")}),check:(h,l)=>put(h,"input",l),details:(h,l)=>put(h,"details",l),autoPlan,setupPacket(){}};
function run(game,points,edit){
 let w=met,said=null;const guide=root.EVSBattleGuide.create(ui,{commit:(next,msg,rep)=>{w=next;said=rep},open(){},names:()=>root.EVSMapModel.make(w,S),rerender(){}});
 const h=node("div");guide.render(h,w,{battles:[],activeId:null,contacts:P.contacts(w),location:null});const ns=all(h);
 const g=ns.find(x=>x.tag==="select"&&x.textContent==="Game");g.value=game;g.on.change.forEach(f=>f());
 ns.find(x=>x.tag==="input"&&x.textContent==="Points for each side (0 = whole armies)").value=String(points);edit?.(ns);
 ns.find(x=>x.textContent==="Set up the battle").click();const m=w.state.roster.battles.at(-1),man=w.drafts.find(d=>d.id===m.id).fates.manifest;
 return {said,heroes:k=>man.components.filter(c=>c.scope==="main"&&c.side===k&&c.kind==="hero").reduce((a,c)=>a+c.quantity,0),lines:w.drafts.find(d=>d.id===m.id).rosters.main.lines};
}
const brief=P.brief(met,hex,{system:"SBG",muster:true,request:false}),had=k=>brief.sides[k].groups.some(g=>g.heroes.some(x=>x.quantity>0));
assert.ok(had(0)||had(1),"fixture armies need a hero");
for(const game of ["SBG","WotR"])t(game+": a 300-point detachment keeps at least one hero on each side that has one, and names a side the heroes push over",()=>{
 const r=run(game,300);assert.match(r.said.text,/Each side fields up to/);
 for(const k of [0,1])if(had(k))assert.ok(r.heroes(k)>=1,"side "+k+" lost its heroes");
 const pts=k=>r.lines.filter(l=>l.side===k).reduce((a,l)=>a+(l.points??0),0);
 for(const k of [0,1])if(pts(k)>300)assert.match(r.said.text,/points over the limit/)});
t("a hero the referee sets to 0 stays out, so the choice is the referee's",()=>{
 const k=had(0)?0:1,hero=brief.sides[k].groups.flatMap(g=>g.heroes)[0];
 const r=run("SBG",300,ns=>{const x=ns.find(b=>b.tag==="input"&&b.textContent&&hero.name.startsWith(b.textContent));assert.ok(x,"no input for "+hero.name);x.value="0"});
 assert.equal(r.heroes(k),0)});
// Very uneven battles (v82q test war): 26,000 Elves against a Mordor army whose rank and file have scattered, leaving
// officers and crews. Lost Battles is not suggested, and both 1:1 games set up a playable skirmish: whole table units,
// each side within the limit by itself, and the setup gives the table odds beside the campaign's.
{const s=JSON.parse(JSON.stringify(start.state)),A=["p02b-home-20-001","p02b-home-20-002","p02b-home-20-003"],B="p02b-home-27-006";s.groups=s.groups.map(g=>[...A,B].includes(g.id)?{...g,hex}:g);
 const co=new Map(s.roster.cohorts.map(c=>[c.id,c])),dead=[];for(const l of s.roster.lots)if(l.place==="group:"+B&&co.get(l.cohortId).kind==="ordinary"&&co.get(l.cohortId).domain==="personnel"){const keep=Math.round(l.quantity*.01);dead.push({...l,id:l.id+"#scattered",quantity:l.quantity-keep,status:"regrouping",place:null});l.quantity=keep}
 s.roster.lots=s.roster.lots.filter(l=>l.quantity>0).concat(dead);
 const uneven=P.settleEncounter({...start,state:s},hex,{override:{id:"pitched-battle"},reason:"Uneven battle check"}).next;
 for(const game of ["WotR","SBG"])t(game+": a very uneven battle still gives a playable skirmish",()=>{
  let w=uneven,said=null;const guide=root.EVSBattleGuide.create(ui,{commit:(next,msg,rep)=>{w=next;said=rep},open(){},names:()=>root.EVSMapModel.make(w,S),rerender(){}});
  const h=node("div");guide.render(h,w,{battles:[],activeId:null,contacts:P.contacts(w),location:null});const ns=all(h),g=ns.find(x=>x.tag==="select"&&x.textContent==="Game");
  g.value=game;g.on.change.forEach(f=>f());ns.find(x=>x.tag==="input"&&x.textContent==="Points for each side (0 = whole armies)").value="700";ns.find(x=>x.textContent==="Set up the battle").click();
  const m=w.state.roster.battles.at(-1),r=w.drafts.find(d=>d.id===m.id).rosters.main,pts=k=>r.lines.filter(l=>l.side===k).reduce((a,l)=>a+(l.points??0),0);
  assert.ok(pts(0)<=760&&pts(0)>=500,"larger side "+pts(0));assert.ok(pts(1)>0,"smaller side fields nobody");assert.ok(pts(1)<=760,"smaller side over the limit "+pts(1));assert.match(said.text,/The odds on the table are .* in the campaign/);assert.doesNotMatch(said.text,/quarter/)});
 t("an uneven battle with a side over 200 models suggests War of the Ring, says why, and keeps it",()=>{
  let w=uneven,said=null;const guide=root.EVSBattleGuide.create(ui,{commit:(next,msg,rep)=>{w=next;said=rep},open(){},names:()=>root.EVSMapModel.make(w,S),rerender(){}});
  const h=node("div");guide.render(h,w,{battles:[],activeId:null,contacts:P.contacts(w),location:null});const ns=all(h),g=ns.find(x=>x.tag==="select"&&x.textContent==="Game");
  assert.equal(g.value,"WotR");ns.find(x=>x.textContent==="Set up the battle").click();assert.match(said.text,/played with War of the Ring\. War of the Ring: a side has more than 200 models/)});
 t("the suggested game sets up, and Lost Battles either sets up or says plainly why not",()=>{
  const go=pickLB=>{let w=uneven,err=null;const guide=root.EVSBattleGuide.create(ui,{commit:(next)=>{w=next},open(){},names:()=>root.EVSMapModel.make(w,S),rerender(){}});
   const h=node("div");guide.render(h,w,{battles:[],activeId:null,contacts:P.contacts(w),location:null});const ns=all(h),g=ns.find(x=>x.tag==="select"&&x.textContent==="Game");
   if(pickLB){g.value="LB";g.on.change.forEach(f=>f())}try{ns.find(x=>x.textContent==="Set up the battle").click()}catch(e){err=e.message}return err};
  assert.equal(go(false),null);const lb=go(true);assert.ok(lb===null||/needs enough ready soldiers on each side for 3 counters/.test(lb),lb)});}
// Owner 2026-12-23: the game is picked by size. Both armies cut to a few dozen soldiers each: Strategy Battle Game,
// everyone fights (no points limit). Whole armies: Lost Battles.
t("whole armies suggest Lost Battles",()=>{const h=node("div"),guide=root.EVSBattleGuide.create(ui,{commit(){},open(){},names:()=>root.EVSMapModel.make(met,S),rerender(){}});guide.render(h,met,{battles:[],activeId:null,contacts:P.contacts(met),location:null});assert.equal(all(h).find(x=>x.tag==="select"&&x.textContent==="Game").value,"LB")});
{const s=JSON.parse(JSON.stringify(start.state));s.groups=s.groups.map(g=>[mordor,lindon].includes(g.id)?{...g,hex}:g);const co=new Map(s.roster.cohorts.map(c=>[c.id,c]));
 // The rest move to another army of the same owner, elsewhere, so every total is kept.
 const spare={[mordor]:"p02b-home-27-006",[lindon]:"p02b-home-20-002"},extra=[];
 for(const l of s.roster.lots)for(const id of [mordor,lindon])if(l.place==="group:"+id){const keep=Math.min(l.quantity,co.get(l.cohortId).kind==="ordinary"?8:1);if(l.quantity>keep)extra.push({...l,id:l.id+"#elsewhere",quantity:l.quantity-keep,place:"group:"+spare[id]});l.quantity=keep}
 s.roster.lots.push(...extra);
 const tiny=P.settleEncounter({...start,state:s},hex,{override:{id:"pitched-battle"},reason:"Small battle check"}).next;
 t("both sides at most 200 models: Strategy Battle Game with everyone fighting",()=>{let w=tiny,said=null;const guide=root.EVSBattleGuide.create(ui,{commit:(next,msg,rep)=>{w=next;said=rep},open(){},names:()=>root.EVSMapModel.make(w,S),rerender(){}});
  const h=node("div");guide.render(h,w,{battles:[],activeId:null,contacts:P.contacts(w),location:null});const ns=all(h);
  assert.equal(ns.find(x=>x.tag==="select"&&x.textContent==="Game").value,"SBG");assert.equal(ns.find(x=>x.tag==="input"&&x.textContent==="Points for each side (0 = whole armies)").value,"0");
  ns.find(x=>x.textContent==="Set up the battle").click();assert.match(said.text,/neither side has more than 200 models/);assert.doesNotMatch(said.text,/Each side fields up to/)})}
console.log(n+" detachment hero checks passed");
