"use strict";
// War of the Ring scenarios: one is suggested from the campaign situation, its rules go with the battle, and its result
// fills in who held the field.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","report_text.js","wotr_scenarios.js","battle_guide.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,W=root.EVSWotRScenarios,S=E.context().S,ui_src=fs.readFileSync(path.join(__dirname,"battle_ui.js"),"utf8");
const autoPlan=new Function("E","ctx",ui_src.slice(ui_src.indexOf(" function autoPlan("),ui_src.indexOf(" function packing("))+"return autoPlan")(E,()=>E.context());
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const base={cls:"pitched-battle",sallying:false,walls:false,holder:null,town:false,site:null,terrain:"open",water:null,defender:null,surprised:[false,false],withdrawing:null},pick=x=>W.suggest({...base,...x});
t("the situation picks the scenario and who takes which part",()=>{
 const cases=[[{},"swords",0],[{terrain:"hills"},"high-ground",0],[{water:"river",defender:1},"fords",1],[{water:"river"},"swords",0],[{water:"river",defender:0,town:true,holder:0},"city-river",0],[{terrain:"forest",defender:1},"forest",1],
  [{town:true,holder:1,defender:1},"ruins",1],[{walls:true,holder:1,defender:1,site:"home-06",surprised:[true,false]},"walls",1],[{walls:true,holder:0,defender:0,site:"home-18"},"halls",0],[{sallying:true,walls:true,holder:1,defender:1},"sortie",0],
  [{cls:"ambush",surprised:[false,true]},"ambush",1],[{cls:"deep-envelopment",surprised:[true,false],water:"river"},"ambush",0],[{cls:"rearguard-action",withdrawing:1},"escape",1],[{cls:"rearguard-envelopment",surprised:[false,true]},"escape",1],[{cls:"meeting-engagement"},"prize",0]];
 for(const [x,id,a] of cases){const r=pick(x);assert.equal(r.id,id,JSON.stringify(x));assert.equal(r.a,a,id);assert.ok(W.DEPLOY[r.deploy]&&r.why)}
 assert.equal(pick({terrain:"mountain"}).deploy,"pass");assert.equal(pick({cls:"skirmish"}).deploy,"maelstrom")});
t("every scenario has a full page of rules that names both sides",()=>{
 for(const x of W.SCENARIOS)for(const a of [0,1]){const s=W.sheet({id:x.id,deploy:"pass",a},["Mordor","Lindon"]),text=s.parts.flatMap(p=>p[1]).join("\n");assert.ok(s.parts.some(p=>p[0]==="Who wins"));assert.doesNotMatch(text,/undefined|null/);assert.match(s.source,/1st edition/);if(x.roles)assert.match(text,/Mordor[^]*Lindon|Lindon[^]*Mordor/)}});
t("a side that wins by getting away leaves the field to the enemy",()=>{
 for(const id of ["escape","ambush"]){assert.equal(W.field({id,a:1},1),0);assert.equal(W.field({id,a:1},0),0);assert.equal(W.field({id,a:1},null),null)}assert.equal(W.field({id:"fords",a:1},1),1)});
// The desk itself, with two armies face to face.
const opening=E.open("p02f-v5"),hex="90,20",mordor="p02b-home-27-001",lindon="p02b-home-20-001";
const start=[...new Set(opening.state.hexes.filter(h=>root.EVSCommand.distance(h.id,hex)<=1&&h.owner).map(h=>h.owner))].filter(o=>!["Mordor","Lindon"].includes(o)).flatMap(owner=>["Mordor","Lindon"].map(actor=>({kind:"permission",actor,owner,transit:true,supply:false,evidence:"scenario test",reason:"scenario test"}))).reduce((w,e)=>E.order(w,e),opening);
const met={...start,state:{...start.state,groups:start.state.groups.map(g=>[mordor,lindon].includes(g.id)?{...g,hex}:g)}},facing=P.settleEncounter(met,hex,{override:{id:"pitched-battle"},reason:"Both sides fight"}).next;
const node=(tag,text)=>({tag,textContent:text??"",children:[],on:{},value:"",checked:false,hidden:false,append(...x){this.children.push(...x)},replaceChildren(){this.children=[]},addEventListener(k,f){(this.on[k]??=[]).push(f)},fire(k){for(const f of this.on[k]??[])f()}});
const put=(h,tag,text)=>{const x=node(tag,text);h.children.push(x);return x},all=h=>h.children.flatMap(c=>[c,...all(c)]);
const ui={put,btn:(h,s,f)=>Object.assign(put(h,"button",s),{click:f}),number:(h,l,v)=>Object.assign(put(h,"input",l),{value:String(v)}),select:(h,l,o,v)=>Object.assign(put(h,"select",l),{value:String(v??o[0]?.[0]??"")}),check:(h,l)=>put(h,"input",l),details:(h,l)=>put(h,"details",l),autoPlan,setupPacket(){}};
let w=facing,said=null;const guide=root.EVSBattleGuide.create(ui,{commit:(next,m,r)=>{w=next;said=r},open(){},names:()=>root.EVSMapModel.make(w,S),rerender(){}});
const show=()=>{const h=node("div");guide.render(h,w,{battles:w.state.engagements.filter(e=>e.status==="reserved"),activeId:null,contacts:P.contacts(w),location:null});return all(h)},get=(xs,id)=>xs.find(y=>y.id===id);
const set=(x,v,k="change")=>{x.value=v;x.fire(k)};
const setUp=(scenario,role)=>{w=facing;const x=show(),game=x.find(y=>y.tag==="select"&&y.textContent==="Game"),box=x.find(y=>y.className==="wotr-scenario");set(game,"LB");assert.equal(box.hidden,true);set(game,"WotR");assert.equal(box.hidden,false);if(scenario){set(get(x,"wotr-scenario"),scenario);set(get(x,"wotr-role"),role)}get(x,"battle-setup").click()};
t("the chosen scenario is kept with the battle, through saving and loading",()=>{
 setUp();const hint=W.suggest(P.fieldFacts(facing,hex,P.brief(facing,hex,{request:false})));assert.deepEqual(w.drafts[0].scenario,{id:hint.id,deploy:hint.deploy,a:hint.a});
 setUp("fords","1");assert.deepEqual(w.drafts[0].scenario,{id:"fords",deploy:hint.deploy,a:1});assert.match(said.text,/Scenario: River crossing\./);
 const {C,ledger,refs}=E.context(),again=C.replay(ledger,refs,JSON.parse(JSON.stringify({schema:w.schema,state:w.state,actor:w.actor,drafts:w.drafts})),w.state);assert.deepEqual(again.drafts[0].scenario,w.drafts[0].scenario);
 assert.throws(()=>C.draft(w,w.drafts[0].id,{kind:"scenario",scenario:{id:"fords",deploy:"pass",a:2}},refs),/invalid/)});
t("the result of the scenario fills in who held the field, and is told in the report",()=>{
 setUp("fords","1");let x=show();const held=()=>x.find(y=>y.textContent==="Who held the field?");set(get(x,"wotr-winner"),"0");assert.equal(held().value,"0");get(x,"battle-record").click();assert.match(said.text,/^Scenario River crossing: won by .+\./);
 assert.equal(w.state.roster.battles.at(-1).status,"settled");
 setUp("escape","1");x=show();set(get(x,"wotr-winner"),"1");assert.equal(held().value,"0","the side that got away does not hold the field");set(get(x,"wotr-winner"),"none");assert.equal(held().value,"none");set(get(x,"wotr-winner"),"1");get(x,"battle-record").click();assert.match(said.text,/^Scenario Fighting retreat: won by .+, which got away\./)});
t("victory points decide the general battle, and a tie is a draw",()=>{
 setUp("swords","0");const x=show(),held=x.find(y=>y.textContent==="Who held the field?"),a=get(x,"wotr-points-0"),b=get(x,"wotr-points-1");set(a,"4","input");assert.equal(held.value,"");set(b,"7","input");assert.equal(held.value,"1");set(a,"7","input");assert.equal(held.value,"none");set(a,"9","input");assert.equal(held.value,"0");
 get(x,"battle-record").click();assert.match(said.text,/^Scenario The Field of Swords: won by .+, 9 to 7\./)});
t("other games have no scenario",()=>{w=facing;const x=show(),game=x.find(y=>y.tag==="select"&&y.textContent==="Game");set(game,"SBG");get(x,"battle-setup").click();assert.equal(w.drafts[0].scenario,undefined)});
console.log(n+" scenario checks passed");
