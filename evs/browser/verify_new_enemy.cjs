"use strict";
// A new war told to the side being played: what a declaration brings, who called an enemy in, and leave to cross many lands.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","diplomacy_ui.js","report_text.js","campaign_command.js","logistics.js","campaign_play.js","suggest_diplomacy.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,D=E.module("./diplomacy.cjs"),R=root.EVSReport,w=E.order(E.open("p02f-v9"),{kind:"peace-terms",policy:"good-and-evil-2026-12-24",enabled:true,evidence:"test",reason:"test"}),ME="Mordor",ALLY="Khazad-dûm";let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const war=(x,a,b)=>E.order(x,{kind:"relation",a,b,relation:"hostile",evidence:"test",reason:"test"}),allow=(x,owner)=>E.order(x,{kind:"permission",actor:ME,owner,transit:true,supply:true,evidence:"test",reason:"test"});
t("declaring war says what it brings and how it can end",()=>{
 assert.equal(R.order(w,war(w,ME,"Northmen")),"Mordor and Northmen are at war.\nEach may then enter the other's land and attack its towns, but not draw food from its depots.\nThis war can end only if Northmen give in.");
 assert.match(R.order(w,war(w,ME,ALLY)),/No peace can end this war\.$/)});
t("leave to cross many lands is one sentence that names them all",()=>{
 const lands=["Northmen","Dorwinion","Rhûn","Khand","Dunlending ancestors","Hostile Mountain Men"],x=lands.reduce(allow,w);
 assert.equal(R.order(w,x),"Mordor may cross the land of Northmen, Dorwinion, Rhûn, Khand, Dunlendings and Mountain Men and use the supplies there.")});
t("an enemy called in comes first, with who asked and the food lost",()=>{
 const before=allow(w,ALLY),e={kind:"diplomacy",action:"negotiate",reason:"test",evidence:"test",a:"Eregion",b:ALLY,request:"join-war",opponent:ME,coercion:false,circumstances:[],method:"direct",dice:null,direct:"agreement",acceptCounteroffer:false,terms:"Join the war",level:0,expires:null,changedCircumstance:""};e.result=D.preview(before.state,e);
 const next=E.order(before,e),text=R.run(before,{next,months:0,monthly:[],event:{kind:"war",foes:[[ALLY,ME]]},fights:["Rhûn beat Iron Hills."],to:"May S.A. 1694"},null).split("\n");
 assert.equal(text[0],"Khazad-dûm is now at war with Mordor, called in by Eregion. Mordor can no longer draw food from its depots.");assert.equal(text[1],"Look to the towns within their reach, then continue.");
 assert.equal(text.filter(x=>/Khazad-dûm/.test(x)).length,1)});
t("a report opens with why the campaign stopped; other peoples' battles follow, the player's own come first",()=>{
 const G=root.EVSSuggest,x=G.hand(w,G.offered(w).filter(f=>f!==ME),true),tell=fights=>R.run(x,{next:x,months:3,monthly:[],event:{kind:"limit",text:""},fights,to:"May S.A. 1694"},null).split("\n");
 assert.deepEqual(tell(["Rhûn beat Iron Hills."]),["3 months passed. None of your armies has orders.","Rhûn beat Iron Hills.","It is now May S.A. 1694."]);
 assert.deepEqual(tell(["Rhûn beat Iron Hills.","Mordor beat Eregion."]).slice(0,3),["Mordor beat Eregion.","3 months passed. None of your armies has orders.","Rhûn beat Iron Hills."])});
t("what only sides nobody plays have spotted does not stop the campaign",()=>{
 const P=root.EVSPlay,x=war(w,"Khazad-dûm","Lórinand"),seen=P.advance(x);assert.ok(seen.spotted.length&&!seen.commands);
 const r=P.run(x,{maxMonths:1,idleMonth:true,others:f=>f!==ME});assert.equal(r.event.kind==="spotted",false);assert.equal(r.months,1);
 assert.equal(P.run(x,{maxMonths:1,idleMonth:true}).event.kind,"spotted")});
t("an enemy spotted still far off does not stop the campaign while nothing is suggested against it",()=>{
 const P=root.EVSPlay,who="Lórinand",x=war(w,who,"Khazad-dûm"),run=settled=>P.run(x,{maxMonths:1,idleMonth:true,others:f=>f!==who,settled});
 const r=run(null);assert.equal(r.event.kind,"spotted");const seen=P.advance(x).spotted.filter(y=>y.observer===who);assert.ok(seen.length);assert.ok(seen.every(y=>P.farOff(x,y)));assert.notEqual(run(()=>true).event.kind,"spotted");
 const near={observer:who,target:seen[0].target},to=x.state.groups.find(g=>g.owner===who).hex;assert.ok(!P.farOff({...x,state:{...x.state,groups:x.state.groups.map(g=>g.id===near.target?{...g,hex:to}:g)}},near),"one beside an army is not far off");
 assert.equal(run(()=>false).event.kind,"spotted")});
t("a far-off people called in against the player is told in the next report, above the other news",()=>{
 const G=root.EVSSuggest,x=G.hand(w,G.offered(w).filter(f=>f!==ME),true),e={kind:"diplomacy",action:"negotiate",reason:"test",evidence:"test",a:"Eregion",b:ALLY,request:"join-war",opponent:ME,coercion:false,circumstances:[],method:"direct",dice:null,direct:"agreement",acceptCounteroffer:false,terms:"Join the war",level:0,expires:null,changedCircumstance:""};e.result=D.preview(x.state,e);
 const text=R.run(x,{next:E.order(x,e),months:2,monthly:[],event:{kind:"limit",text:""},fights:["Rhûn beat Iron Hills."],to:"May S.A. 1694"},null).split("\n");
 assert.deepEqual(text.slice(1,3),["Khazad-dûm is now at war with Mordor, called in by Eregion.","Rhûn beat Iron Hills."]);assert.equal(text.filter(x=>/Khazad-dûm/.test(x)).length,1)});
t("an army that has carried out a suggested order does not stop the campaign while nothing more is suggested",()=>{
 const P=root.EVSPlay,C=root.EVSCommand,x0=root.EVSLogistics.configure(E.open("p02f-v9"),{enabled:true,build:true}),id="p02b-home-27-006",go=suggested=>C.add(x0,{name:"March to Mount Doom",kind:"reinforce",ids:[id],target:{type:"hex",id:"133,14"},radius:0,autoLoad:true,...(suggested?{suggested}:{})});
 const run=(x,settled)=>P.run(x,{maxMonths:3,idleMonth:true,others:f=>f!==ME,ignoreHome:true,settled}).event.kind;let asked=0;
 assert.equal(run(go(true),null),"arrival");assert.equal(run(go(true),()=>false),"arrival");
 assert.notEqual(run(go(true),()=>{asked++;return true}),"arrival");assert.ok(asked);
 assert.equal(run(go(false),()=>true),"arrival","the player's own order is always answered")});
t("the end of an agreement names both sides; one replaced by a new agreement is not told",()=>{
 const deal=(x,more)=>{const e={kind:"diplomacy",reason:"test",evidence:"test",...more};e.result=D.preview(x.state,e);return E.order(x,e)};
 const x=deal(w,{action:"negotiate",a:ME,b:"Khand",request:"alliance",opponent:null,coercion:false,circumstances:[],method:"direct",dice:null,direct:"agreement",acceptCounteroffer:false,terms:"Alliance",level:0,expires:null,changedCircumstance:""});
 const agreement=x.state.events.at(-1).id,end=evidence=>R.order(x,deal(x,{action:"end",agreement,breach:false,evidence}));
 assert.match(end("test"),/The agreement between Mordor and Khand ends\./);assert.doesNotMatch(end("Referee: superseded by a new proposal"),/agreement|undefined/)});
console.log(n+" new enemy checks passed");
