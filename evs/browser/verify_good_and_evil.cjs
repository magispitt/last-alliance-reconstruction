"use strict";
// Peace terms setting: Good and Evil do not negotiate, only peoples of Men, the Númenóreans excepted, can submit.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","diplomacy_ui.js","campaign_command.js","logistics.js","campaign_play.js","suggest_diplomacy.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,D=E.module("./diplomacy.cjs"),V=root.EVSEnvoys;let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const note={evidence:"peace terms regression",reason:"peace terms regression"},war=(w,a,b)=>E.order(w,{kind:"relation",a,b,relation:"hostile",...note});
const before=["Northmen","Calenardhon allies","Rhûn"].reduce((w,f,i)=>war(w,f,i<2?"Mordor":"Greenwood"),war(E.open("p02f-v7"),"Rhûn","Khand"));
const on=E.order(before,{kind:"peace-terms",policy:"good-and-evil-2026-12-24",enabled:true,...note});
const ask=(w,a,b,request="truce",direct="agreement")=>{const e={kind:"diplomacy",action:"negotiate",a,b,request,opponent:null,coercion:false,circumstances:[],method:"direct",dice:null,direct,acceptCounteroffer:true,terms:"x",level:0,expires:null,changedCircumstance:"",...note};return E.order(w,{...e,result:D.preview(w.state,e)})};
const may=(w,actor,owner)=>w.state.permissions.find(p=>p.actor===actor&&p.owner===owner);
t("campaigns without the setting make peace as before",()=>{const w=ask(before,"Eregion","Mordor");assert.equal(D.political(w.state,"Eregion","Mordor"),"neutral");assert.equal(may(w,"Mordor","Eregion"),undefined)});
t("Elves, Dwarves, Númenóreans, Orcs and Sauron never negotiate with the other side, whoever is winning",()=>{
 for(const [a,b] of [["Mainland Númenóreans","Mordor"],["Greenwood","Rhûn"],["Northern mountain Orcs","Northern Longbeards"],["Eregion","Mordor"],["Mordor","Lindon"],["Northern Longbeards","Northern mountain Orcs"],["Mordor","Northmen"]])for(const k of ["truce","non-aggression","alliance"])assert.throws(()=>ask(on,a,b,k),/do not negotiate/)});
t("a people of Men submits, on either side: the war ends, the victor's armies pass and are fed, not the other way round",()=>{
 for(const [a,b] of [["Northmen","Mordor"],["Rhûn","Greenwood"]]){assert.throws(()=>ask(on,a,b,"alliance"),/only submit/);const w=ask(on,a,b),p=may(w,b,a);assert.equal(D.political(w.state,a,b),"neutral");assert.ok(p.transit&&p.supply);assert.ok(!may(w,a,b)?.transit);assert.ok(D.submitted(w.state,a,b)&&!D.submitted(w.state,b,a));
  const back=E.resume(E.save(w));assert.equal(E.save(back),E.save(w));assert.ok(!D.submitted(war(w,a,b).state,a,b))}
 const no=ask(on,"Northmen","Mordor","truce","refusal");assert.equal(D.political(no.state,"Northmen","Mordor"),"hostile");assert.ok(!may(no,"Mordor","Northmen")?.transit)});
t("peoples of one side make an ordinary peace",()=>{const w=ask(on,"Rhûn","Khand");assert.equal(D.political(w.state,"Rhûn","Khand"),"neutral");assert.ok(!may(w,"Khand","Rhûn")?.transit)});
// The suggestions: a faction that has lost all its land to Mordor.
const fallen=(w,f)=>{const s=w.state;return {...w,state:{...s,sites:s.sites.map(d=>d.owner===f?{...d,owner:"Mordor"}:d)}}},suggest=(w,f)=>V.build(w,f,{foes:[],guard:()=>0,names:{army:x=>x,place:x=>x}});
t("a beaten people is advised to submit, one that may not is never told to ask for peace",()=>{
 const x=suggest(fallen(on,"Northmen"),"Northmen")[0];assert.equal(x.title,"Submit to Mordor");assert.match(x.why,/feed them/);assert.equal(suggest(fallen(before,"Northmen"),"Northmen")[0].title,"Ask Mordor for peace");
 assert.equal(suggest(fallen(before,"Eregion"),"Eregion")[0].request,"truce");assert.ok(!suggest(fallen(on,"Eregion"),"Eregion").some(x=>x.request==="truce"))});
// The suggestions of Sauron's side with no war to fight. Everyone but the peoples named already lets Mordor through and feeds it.
const G=root.EVSSuggest,S=E.context().S,quiet=[E.open("p02f-v8")].map(w=>w.state.relations.filter(r=>r.kind==="hostile").reduce((w,r)=>E.order(w,{kind:"relation",a:r.a,b:r.b,relation:"neutral",...note}),root.EVSLogistics.configure(E.order(w,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,...note}),{enabled:true,build:true})))[0];
const idle=E.order(quiet,{kind:"peace-terms",policy:"good-and-evil-2026-12-24",enabled:true,...note}),feed=(w,o)=>E.order(w,{kind:"permission",actor:"Mordor",owner:o,transit:true,supply:true,...note}),only=(w,...left)=>w.state.factions.filter(o=>o!=="Mordor"&&!left.includes(o)&&D.camp(o)!=="evil"&&D.political(w.state,"Mordor",o)==="neutral").reduce(feed,w);
const refused=(w,...os)=>os.reduce((w,o)=>ask(w,"Mordor",o,D.camp(o)==="good"?"supply":"alliance","refusal"),w);
const names=w=>{const m=root.EVSMapModel.make(w,S);return {army:m.armyName,place:m.placeName}},advice=(w,k)=>G.list(w,names(w),{all:true,of:["Mordor"]}).filter(x=>k.includes(x.kind));
t("with nothing else to do Sauron attacks a people that takes no side, but not one that already feeds him, and not in older campaigns",()=>{
 const free=only(idle,"Harondor Men"),w=refused(free,"Harondor Men"),x=advice(w,["claim","muster"]);assert.deepEqual(advice(free,["claim","muster"]),[],"it is asked first");assert.equal(x.length,1);assert.equal(x[0].title,"Declare war on Harondor Men");assert.ok(x[0].ids.length);assert.ok(["offensive","road","gather"].includes(x[0].then.kind));
 const on=G.approve(w,x[0],names(w)).next;assert.ok(on.command.operations.some(o=>o.members.some(m=>x[0].ids.includes(m.id))),"the first march goes with it");
 assert.equal(D.political(G.approve(w,x[0],names(w)).next.state,"Mordor","Harondor Men"),"hostile");
 assert.deepEqual(advice(only(idle),["claim","muster"]),[]);assert.deepEqual(advice(refused(only(quiet,"Harondor Men"),"Harondor Men"),["claim","muster"]),[])});
t("there is no limit on such wars in a year",()=>{
 let w=refused(only(idle,"Harondor Men","Lower Anduin Men"),"Harondor Men","Lower Anduin Men");const a=advice(w,["claim"])[0];assert.ok(a);w=G.approve(w,a,names(w)).next;w=E.order(w,{kind:"relation",a:"Mordor",b:a.order.b,relation:"neutral",...note});w=feed(w,a.order.b);assert.deepEqual(advice(w,["claim"]),[],"not while the armies are still busy");
 w=root.EVSCommand.release(w,a.ids).next; const b=advice(w,["claim"])[0];assert.ok(b);assert.notEqual(b.order.b,a.order.b)});
t("from far away the armies first move up over land they may cross, and war is declared once they are there",()=>{
 const w=refused(only(idle,"Calenardhon allies"),"Calenardhon allies"),x=advice(w,["claim","muster"]);assert.equal(x.length,1);const m=x[0];assert.equal(m.kind,"muster");assert.match(m.title,/^Move up toward /);assert.match(m.why,/too far to go to war from here/);assert.deepEqual(m.passage,[]);
 const at=w.state.sites.find(d=>d.hex===m.to);assert.equal(at.owner,"Mordor");const go=G.approve(w,m,names(w)).next;assert.equal(D.political(go.state,"Mordor","Calenardhon allies"),"neutral","no war yet");
 assert.deepEqual(advice(go,["claim","muster"]),[],"one gathering at a time, and no war before it is there");
 const there={...go,state:{...go.state,groups:go.state.groups.map(g=>m.ids.includes(g.id)?{...g,hex:m.to}:g)}},y=advice(there,["claim","muster"]);assert.equal(y.length,1);assert.equal(y[0].title,"Declare war on Calenardhon allies");});
t("whose side is Sauron's goes by the list of peoples, not by the name of Mordor",()=>{
 const P=E.module("./peoples.cjs"),mordor=P["Mordor"].is,rhun=P["Rhûn"].is,w=refused(only(idle,"Harondor Men"),"Harondor Men");
 try{P["Mordor"].is=["Evil-leaning",...mordor.slice(1)];assert.deepEqual(advice(w,["claim","muster"]),[],"no dark lord in this war");
  P["Rhûn"].is=["Evil",...rhun.slice(1)];const x=advice(E.order(w,{kind:"relation",a:"Mordor",b:"Rhûn",relation:"allied",...note}),["claim","muster"]);assert.equal(x.length,1);assert.equal(x[0].title,"Declare war on Harondor Men")}
 finally{P["Mordor"].is=mordor;P["Rhûn"].is=rhun}});
console.log(n+" peace-terms checks passed");
