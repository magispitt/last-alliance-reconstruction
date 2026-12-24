"use strict";
// War of the Ring scenarios: one is suggested from the campaign situation, its rules go with the battle, and its result
// fills in who held the field.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","report_text.js","wotr_scenarios.js","battle_guide.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,W=root.EVSWotRScenarios,S=E.context().S,ui_src=fs.readFileSync(path.join(__dirname,"battle_ui.js"),"utf8");
const autoPlan=new Function("E","ctx",ui_src.slice(ui_src.indexOf(" function autoPlan("),ui_src.indexOf(" function packing("))+"return autoPlan")(E,()=>E.context());
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const base={cls:"pitched-battle",sallying:false,walls:false,holder:null,town:false,terrain:"open",water:null,defender:null,surprised:[false,false]},pick=x=>W.suggest({...base,...x});
const ALL=W.SCENARIOS.flatMap(x=>Object.keys(W.DEPLOY).map(deploy=>({id:x.id,deploy})));
t("the book's nine battles are there, each with a full page of rules",()=>{
 assert.equal(ALL.length,9);const pages=new Set();for(const c of ALL){const s=W.sheet(c),text=s.parts.flatMap(p=>p[1]).join("\n");assert.deepEqual(s.parts.map(p=>p[0]).filter(x=>x!=="Special rules"),["Set-up","Who wins"]);assert.doesNotMatch(text,/undefined|null/);assert.match(text,/victory points/);assert.match(text,/priority in turn 1/);assert.match(text,/8 turns/);pages.add(s.title+text)}assert.equal(pages.size,9)});
t("two dice pick a battle as in the book, each of the nine equally often",()=>{
 const n=new Map();for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){const k=JSON.stringify(W.roll(a,b));n.set(k,(n.get(k)??0)+1)}assert.equal(n.size,9);assert.ok([...n.values()].every(x=>x===4));assert.deepEqual(W.roll(1,6),{id:"high-ground",deploy:"maelstrom"});assert.deepEqual(W.roll(5,3),{id:"swords",deploy:"pass"})});
t("the situation suggests one of them",()=>{
 const cases=[[{},"swords","shieldwalls"],[{terrain:"hills"},"high-ground","shieldwalls"],[{terrain:"mountain"},"high-ground","pass"],[{terrain:"forest"},"swords","pass"],[{water:"river",defender:1},"high-ground","shieldwalls"],[{water:"river"},"swords","shieldwalls"],[{town:true,defender:1},"high-ground","shieldwalls"],
  [{walls:true,holder:1,defender:1},"high-ground","pass"],[{sallying:true,walls:true,holder:1},"swords","shieldwalls"],[{cls:"ambush",surprised:[false,true]},"swords","maelstrom"],[{cls:"rearguard-action"},"prize","pass"],[{cls:"meeting-engagement"},"prize","maelstrom"]];
 for(const [x,id,deploy] of cases){const r=pick(x);assert.equal(r.id+" "+r.deploy,id+" "+deploy,JSON.stringify(x));assert.ok(r.why)}});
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
const setUp=(id,deploy)=>{w=facing;const x=show(),game=x.find(y=>y.tag==="select"&&y.textContent==="Game"),box=x.find(y=>y.className==="wotr-scenario");set(game,"LB");assert.equal(box.hidden,true);set(game,"WotR");assert.equal(box.hidden,false);if(id){set(get(x,"wotr-objective"),id);set(get(x,"wotr-setup"),deploy)}get(x,"battle-setup").click()};
t("the chosen battle is kept through saving and loading",()=>{
 setUp();const hint=W.suggest(P.fieldFacts(facing,hex,P.brief(facing,hex,{request:false})));assert.deepEqual(w.drafts[0].scenario,{id:hint.id,deploy:hint.deploy});
 for(const c of ALL){setUp(c.id,c.deploy);assert.deepEqual(w.drafts[0].scenario,c);assert.ok(said.text.includes("Scenario: "+W.sheet(c).title+"."))}
 const {C,ledger,refs}=E.context(),again=C.replay(ledger,refs,JSON.parse(JSON.stringify({schema:w.schema,state:w.state,actor:w.actor,drafts:w.drafts})),w.state);assert.deepEqual(again.drafts[0].scenario,w.drafts[0].scenario);
 assert.throws(()=>C.draft(w,w.drafts[0].id,{kind:"scenario",scenario:{id:"swords"}},refs),/invalid/)});
t("rolling picks a battle and says what was rolled",()=>{
 w=facing;const x=show();set(x.find(y=>y.textContent==="Game"),"WotR");get(x,"wotr-roll").click();const note=x.find(y=>/^Rolled/.test(y.textContent)),d=note.textContent.match(/\d/g).map(Number),r=W.roll(...d);assert.equal(get(x,"wotr-objective").value,r.id);get(x,"battle-setup").click();assert.deepEqual(w.drafts[0].scenario,r)});
t("victory points say who held the field, a tie is a draw, and the report tells it",()=>{
 setUp("swords","maelstrom");const x=show(),held=x.find(y=>y.textContent==="Who held the field?"),a=get(x,"wotr-points-0"),b=get(x,"wotr-points-1");set(a,"4","input");assert.equal(held.value,"");set(b,"7","input");assert.equal(held.value,"1");set(a,"7","input");assert.equal(held.value,"none");set(a,"9","input");assert.equal(held.value,"0");
 get(x,"battle-record").click();assert.match(said.text,/^Scenario The Field of Swords, Maelstrom of Battle: won by .+, 9 to 7\./);assert.equal(w.state.roster.battles.at(-1).status,"settled")});
t("the Gwathló is offered only when Sauron's side meets the northern allies there",()=>{
 const met=(hex,...owners)=>P.fieldFacts({...facing,state:{...facing.state,relations:[...facing.state.relations.filter(r=>!(r.a==="Khand"||r.b==="Khand")),{a:"Khand",b:"Mordor",kind:"allied"}]}},hex,{...P.brief(facing,"90,20",{request:false}),sides:P.brief(facing,"90,20",{request:false}).sides.map((s,i)=>({...s,owners:[owners[i]]}))});
 const river="54,36";assert.equal(W.named(met(river,"Mordor","Lindon"))?.id,"gwathlo");assert.equal(W.named(met(river,"Mainland Númenóreans","Khand"))?.id,"gwathlo");
 assert.equal(W.named(met(river,"Mordor","Khand")),null);assert.equal(W.named(met(river,"Lindon","Rhûn")),null);assert.equal(W.named(met("90,20","Mordor","Lindon")),null);
 const f=met(river,"Mordor","Lindon");assert.equal(W.named({...f,walls:true}),null);assert.equal(W.named({...f,sallying:true}),null);
 assert.match(W.table(met("80,30","Mordor","Lindon")).text,/fords/);assert.match(W.table(met("100,4","Mordor","Lindon")).text,/woods/);assert.equal(W.table(f),null);assert.ok(W.table({place:"moria",walls:true}));assert.equal(W.table({place:"moria",walls:false}),null)});
t("a battle at the Gwathló prompts for it, and its winner fills in the field",()=>{
 const keep=facing,facts=P.fieldFacts;root.EVSPlay={...P,fieldFacts:(...a)=>({...facts(...a),gwathlo:true})};
 try{w=keep;let x=show();set(x.find(y=>y.textContent==="Game"),"WotR");assert.notEqual(get(x,"wotr-objective").value,"gwathlo");get(x,"wotr-play-named").click();assert.equal(get(x,"wotr-setup").hidden,true);get(x,"battle-setup").click();
  assert.deepEqual(w.drafts[0].scenario,{id:"gwathlo",deploy:"own"});assert.match(said.text,/Battle of the Gwathló \(fan-made\)/);
  x=show();const held=x.find(y=>y.textContent==="Who held the field?");set(get(x,"wotr-won"),"1");assert.equal(held.value,"1");get(x,"battle-record").click();assert.match(said.text,/^Scenario Battle of the Gwathló \(fan-made\): won by /)}finally{root.EVSPlay=P}});
t("other games have no scenario",()=>{w=facing;const x=show(),game=x.find(y=>y.tag==="select"&&y.textContent==="Game");set(game,"SBG");get(x,"battle-setup").click();assert.equal(w.drafts[0].scenario,undefined)});
console.log(n+" scenario checks passed");
