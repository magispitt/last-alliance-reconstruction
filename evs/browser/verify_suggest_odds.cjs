"use strict";
// Suggested orders judge an attack by the strength of the troops, not by their number, and say the odds in words.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,L=root.EVSLogistics,G=root.EVSSuggest,R=E.module("./reconnaissance.cjs"),K=E.module("./campaign_commitment.cjs");
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},cp=x=>JSON.parse(JSON.stringify(x));
// Play on with every suggestion approved until the main force is asked to march.
const toMarch=w=>{for(let i=0;i<8;i++){const l=G.list(w,names),x=l.find(x=>x.kind==="offensive");if(x)return [w,x];if(l.length)w=G.approveAll(w,names,l).next;w=root.EVSPlay.run(w,{maxMonths:1,allowShort:true}).next}throw Error("no offensive within eight months")};
const base=E.order(L.configure(E.open("p02f-v4"),{enabled:true,build:true}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"suggested odds regression"}),army=(w,id)=>w.state.groups.find(g=>g.id===id);
const at=(w,id,hex)=>({...w,state:{...w.state,groups:w.state.groups.map(g=>g.id===id?{...g,hex}:g)}});
const report=(w,f,id,x)=>{const g=army(w,id),recon=cp(w.recon??R.blank(w.state));recon.cursor=w.state.turn*30+(x.later??0);(recon.intel[f]??={})[id]={level:1,label:"Contact",abs:w.state.turn*30,turn:w.state.turn,day:0,owner:g.owner,by:"x",distance:1,where:{hex:x.hex},size:x.size};return {...w,recon}};
t("an ordinary heavy foot soldier is worth 1, and others what the computer's own battles showed",()=>{
 for(const [code,v] of [["AHI",1],["VHI",2.4],["ALI",.72],["LLI",.17],["AHC",1.04],["VHC",3.4]])assert.ok(Math.abs(G.worth(code)-v)<1e-9,code);assert.equal(G.worth(undefined),0);assert.equal(G.worth("hero"),0)});
t("a people's reputation comes from its whole establishment, so moving or losing troops gives nothing away",()=>{
 const elf=G.reputation(base.state,"Lindon"),orc=G.reputation(base.state,"Mordor");assert.ok(elf>2&&orc<1);
 const w={...base,state:{...base.state,roster:{...base.state.roster,lots:base.state.roster.lots.filter(l=>l.place!=="group:p02b-home-20-001")}}};assert.equal(G.reputation(w.state,"Lindon"),elf)});
// The same reported number of enemies beside the same army: Elves are too strong, hill tribes are not.
// Beside the army that garrisons the fortress stands another, free to go out.
const west="p02b-home-28-001",near="124,14",seen=(id,size,kind)=>{let w=at(at(G.hand(base,"Mordor",true),id,near),west,army(base,"p02b-home-27-006").hex);const o=army(w,id).owner,rs=w.state.relations;
 w={...w,state:{...w.state,relations:[...rs.filter(r=>!([r.a,r.b].includes("Mordor")&&[r.a,r.b].includes(o))),{...rs[0],a:"Mordor",b:o,kind:"hostile"}]}};return G.list(report(w,"Mordor",id,{hex:near,size}),names)};
t("the same number of enemies is attacked or avoided by what they are worth",()=>{
 const elves="p02b-home-20-001",hill=base.state.groups.find(g=>g.owner==="Dunlending ancestors").id;
 const easy=seen(hill,"601-3,000").find(x=>x.kind==="attack"&&x.ids.includes(west)),hard=seen(elves,"3,001-12,000");
 assert.ok(!seen(elves,"601-3,000").some(x=>x.kind==="attack"));
 assert.equal(!!easy,true);assert.match(easy.why,/The odds are (strongly )?in its favour/);
 assert.ok(!hard.some(x=>x.kind==="attack"));assert.match(hard.find(x=>["withdraw","defend"].includes(x.kind)).why,/one of the enemy's soldiers is worth about/)});
t("a garrison seen months ago still counts when choosing where to march, for a year",()=>{
 const [on,goal]=toMarch(G.hand(base,"Mordor",true));assert.match(goal.why,/Nothing is known of its garrison, but one of the enemy's soldiers/);
 const id=base.state.groups.find(g=>g.owner==="Lindon").id,w=late=>report(at(on,id,goal.to),"Mordor",id,{hex:goal.to,size:"more than 36,000",later:late});
 assert.ok(!G.list(w(200),names).some(x=>x.kind==="offensive"&&x.to===goal.to));assert.ok(G.list(w(G.POLICY.memoryDays+1),names).some(x=>x.kind==="offensive"&&x.to===goal.to));
 const few=report(at(on,id,goal.to),"Mordor",id,{hex:goal.to,size:"601-3,000",later:90});assert.match(G.list(few,names).find(x=>x.to===goal.to).why,/Last seen about there, 3 months ago: about .* The odds are strongly in its favour/)});
t("a battle fought with crews and beasts, as War of the Ring sets it up, leaves the suggestions working",()=>{
 const id=base.state.groups.find(g=>g.owner==="Lindon").id,rows=["crew:Mordor:831","special:Mordor:main:12","mounts:Lindon",'["Lindon","opening","VHI"]'],on=G.hand(base,"Mordor",true),day=on.state.turn*30;
 const fought={...on,state:{...on.state,events:[...on.state.events,{id:"b",turn:on.state.turn,reason:"regression",kind:"battle",request:{reservation:{location:near,day,commitments:rows.map((stockId,i)=>({stockId,side:i<2?0:1,quantity:50}))}}},{id:"s",turn:on.state.turn,reason:"regression",kind:"settle",settlement:{battleId:"b",location:near,day,stocks:rows.map((stockId,i)=>({stockId,side:i<2?0:1,domain:"personnel",counts:{ready:40}}))}}]}};
 assert.doesNotThrow(()=>G.list(report(at(fought,id,near),"Mordor",id,{hex:near,size:"601-3,000"}),names))});
// The measure has to agree with the battles the computer plays: a sample of small ones, both sides moving first in turn.
t("the side that is twice as strong does not lose the battles the computer plays, whatever the numbers",()=>{
 const {M,A,Q}=E.context().C.tactical({}),units=(by,side)=>Object.entries(by).flatMap(([code,q])=>Array.from({length:Math.floor(q/K.nominal(code,1))},(_,i)=>({id:side+":"+code+":"+i,code,side,zone:null,facing:null})));
 const might=by=>Object.entries(by).reduce((n,[c,q])=>n+q*G.worth(c),0),men=by=>Object.values(by).reduce((a,b)=>a+b,0);
 const elves={VHI:2000,VAR:1000},host={LLI:7000,LHI:1000,ALI:500},guard={AHI:3000,ALI:1000},few={AHI:1500,ALI:500};
 for(const [strong,weak] of [[elves,host],[guard,few]]){assert.ok(might(strong)>=2*might(weak));let won=0;
  for(let i=0;i<6;i++){const k=i%2,s=M.create({startTurn:1,AL:4,units:[...units(k?weak:strong,0),...units(k?strong:weak,1)]});Q.auto(s,{aiSides:[0,1],die:A.dice(100+i),human:()=>null});const lost=M.view(s).fieldLoser;assert.notEqual(lost,k);if(lost===1-k)won++}
  assert.ok(won>=4,won+" of 6")}
 assert.ok(men(host)>2*men(elves),"and the winners of the first set were outnumbered")});
// Generals, creatures and ground.
const v6=E.order(L.configure(E.open("p02f-v6"),{enabled:true,build:true}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"suggested odds regression"});
const hostile=(w,a,b)=>({...w,state:{...w.state,relations:[...w.state.relations.filter(r=>!([r.a,r.b].includes(a)&&[r.a,r.b].includes(b))),{...w.state.relations[0],a,b,kind:"hostile"}]}});
const dun=v6.state.groups.find(g=>g.owner==="Dunlending ancestors").id,meet=(id,hex="124,14",size="601-3,000",change=x=>x)=>G.list(report(change(at(at(hostile(G.hand(v6,"Mordor",true),"Mordor","Dunlending ancestors"),dun,hex),id,hex==="124,14"?"125,14":hex)),"Mordor",dun,{hex,size}),names).find(x=>x.kind==="attack"&&x.ids.includes(id));
t("the odds name the general and the creatures they count",()=>{
 const x=meet("p02b-home-28-004");assert.ok(x);assert.match(x.why,/That counts Sauron in command and 226 trolls\./);
 const plain=meet("p02b-home-27-003");assert.ok(plain);assert.doesNotMatch(plain.why,/That counts/)});
t("a general leads only while alive and ready",()=>{
 const dead=w=>({...w,state:{...w.state,roster:{...w.state.roster,lots:w.state.roster.lots.map(l=>/hero:/.test(l.cohortId)?{...l,status:"regrouping"}:l)}}});
 const x=meet("p02b-home-28-004","124,14","601-3,000",dead);assert.ok(x);assert.match(x.why,/That counts 226 trolls\./)});
t("which general or creatures an unseen army has with it gives nothing away",()=>{
 const why=w=>G.enemies(report(w,"Mordor",id,{hex:near,size:"3,001-12,000"}),"Mordor"),id=v6.state.groups.find(g=>g.owner==="Lindon").id,w=at(G.hand(v6,"Mordor",true),id,near),a=why(w);assert.ok(a[0]?.might>0);
 const none={...w,state:{...w.state,roster:{...w.state.roster,lots:w.state.roster.lots.map(l=>l.place==="group:"+id&&/hero:/.test(l.cohortId)?{...l,place:"group:p02b-home-20-002"}:l)}}};assert.deepEqual(why(none),a)});
t("an enemy who can wait on hills or behind a river is harder to beat, and the suggestion says so",()=>{
 const g=h=>G.ground(v6,h),all=v6.state.hexes.map(h=>[h.id,g(h.id)]),hill=all.find(([,x])=>x.text==="on hills"),both=all.find(([,x])=>x.text==="on hills behind a river");assert.equal(hill[1].k,G.POLICY.hills);assert.ok(both[1].k>hill[1].k);assert.ok(all.some(([,x])=>x.k===1))});
console.log(n+" suggested-odds checks passed");
