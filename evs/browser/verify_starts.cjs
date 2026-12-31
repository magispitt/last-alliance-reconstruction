"use strict";
// What belongs to a starting point (lb/starts.cjs): 1693 has it all, and a campaign of another year gets none of it.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","war_report.js","chronicle.js","ending.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const read=n=>fs.readFileSync(path.join(__dirname,"../reference",n),"utf8");
const E=root.EVS,X=root.EVSEnding,{of,STARTS}=E.module("./starts.cjs");let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const w=E.open("p02f-v8"),s=w.state,other=year=>({...s,genesis:{...s.genesis,calendarStart:{year,month:3,era:"S.A."}}});
t("a 1693 campaign and one without a calendar are of 1693; other years and ages are of none",()=>{
 assert.equal(of(s),STARTS[0]);assert.equal(of({genesis:{}}),STARTS[0]);assert.equal(of(other(3429)),STARTS[1]);assert.equal(of(other(3000)),null);assert.equal(of({genesis:{calendarStart:{year:1693,month:1,era:"T.A."}}}),null)});
t("every people and settlement the Last Alliance names is in its opening",()=>{const x=E.open("la3429-v1").state,{ending}=of(x);for(const f of [ending.enemy,...ending.elves,...ending.kingdoms,...ending.west])assert.ok(x.factions.includes(f),f);assert.equal(x.sites.find(d=>d.id===ending.tower).name,"Barad-dûr");E.open("p02f-v8")});
t("every people and settlement 1693 names is in its opening",()=>{const {ending,gwathlo,anchors}=of(s);
 for(const f of [ending.enemy,...ending.elves,ending.gate,...ending.west,...gwathlo.flat()])assert.ok(s.factions.includes(f),f);for(const [id] of anchors)assert.ok(s.sites.some(d=>d.id===id),id)});
t("a war of another year is not told the endings of 1693",()=>{const late={...other(3000),turn:120};
 assert.equal(X.due({state:late}),null);assert.equal(X.title(late,"peace"),"How the war ended")});
// A war of its own on four hexes, added as data alone: its years, peoples and wording are invented for this check.
t("another war is its data: it opens, saves, loads and ends by its own words",()=>{
 root.EVSModules["evs_opening_check.cjs"]={opening:ledger=>E.context().S.create(ledger,{openingVersion:"check-v1",assumption:"Check of a second start; not a reconstruction",calendarStart:{year:2999,month:5,era:"S.A."},factions:["Lindon","Dorwinion","Mordor","Eregion"],roster:{baseline:"inactive",assumption:"Check",day:0},
  hexes:[[0,0,"Lindon"],[1,0,"Dorwinion"],[2,0,"Mordor"],[0,1,"Eregion"]].map(([q,r,owner])=>({id:q+","+r,q,r,owner,terrain:"open"})),sites:[["west","0,0","Lindon"],["east","2,0","Mordor"]].map(([id,hex,owner])=>({id,hex,owner,stock:10000,capacity:20000,production:1000,recruitCap:1000,fort:0})),relations:[{a:"Lindon",b:"Mordor",kind:"hostile"}]})};
 const before=E.module("./starts.cjs").offered().length;STARTS.push({year:2999,hidden:true,title:"A check",age:"Second Age",intro:"",books:STARTS[0].books,openings:[{id:"check-v1",module:"evs_opening_check.cjs",label:"Check"}],anchors:[["west","Lindon"]]});
 const x=E.open("check-v1"),saved=E.save(x);assert.equal(of(x.state).title,"A check");assert.equal(JSON.parse(saved).opening,"check-v1");assert.equal(JSON.stringify(E.resume(saved)),JSON.stringify(x));
 assert.equal(root.EVSMapModel.yearOf(x.state),2999);assert.equal(X.due(x),null);assert.equal(of(s).title,"War of the Elves and Sauron");
 assert.equal(E.module("./starts.cjs").offered().length,before);assert.throws(()=>E.open("no-such-opening"),/Unknown opening/);STARTS.pop()});
// A made-up war with a people 1693 does not know: the 1693 books with one people renamed.
t("a war has its own peoples, troops and prices, and playing it leaves the books of 1693 alone",()=>{
 const base=STARTS[0].books,src=E.context().source,renamed=name=>{root.EVSData("check-"+name,src(name).replaceAll("Dorwinion","Folk of the check"));return "check-"+name};
 const books={ledger:renamed(base.ledger),prices:Object.fromEntries(Object.entries(base.prices).map(([k,f])=>[k,renamed(f)]))},old=E.context().ledger,saved1693=E.save(w);
 root.EVSModules["evs_opening_books.cjs"]={opening:(ledger,refs)=>{assert.ok(refs.some(r=>r.faction==="Folk of the check"));return E.context().S.create(ledger,{openingVersion:"books-v1",assumption:"Check of a second start; not a reconstruction",calendarStart:{year:2998,month:5,era:"S.A."},factions:["Folk of the check","Mordor"],roster:{baseline:"inactive",assumption:"Check",day:0},
  hexes:[[0,0,"Folk of the check"],[1,0,"Mordor"]].map(([q,r,owner])=>({id:q+","+r,q,r,owner,terrain:"open"})),sites:[{id:"west",hex:"0,0",owner:"Folk of the check",stock:10000,capacity:20000,production:1000,recruitCap:1000,fort:0}],relations:[]})}};
 STARTS.push({year:2998,hidden:true,title:"A check",age:"Second Age",intro:"",books,openings:[{id:"books-v1",module:"evs_opening_books.cjs",label:"Check"}],anchors:[]});
 const knows=()=>E.context().ledger.factions.some(f=>f.faction==="Folk of the check"),troops=x=>x.state.roster.cohorts.filter(c=>c.faction==="Folk of the check"),name=x=>root.EVSMapModel.troopName(x);
 let x=E.open("books-v1");assert.ok(knows());assert.ok(troops(x).length);const c=troops(x).find(c=>c.domain==="personnel");assert.ok(!/^undefined|Unknown/.test(name(c)));
 const lot=x.state.roster.lots.find(l=>l.cohortId===c.id);x=E.order(x,{kind:"deploy",id:"check-1",turn:x.state.turn,reason:"Check",site:"west",moves:[{lotId:lot.id,quantity:1}],evidence:"Check"});const saved=E.save(x);
 const e=E.resume(saved1693);assert.ok(E.context().ledger===old);assert.equal(JSON.stringify(e),JSON.stringify(w));assert.ok(!troops(e).length);
 assert.throws(()=>E.resume(saved.replace(/"stateSig":"[^"]*"/,'"stateSig":"x"')));assert.ok(E.context().ledger===old,"a save that does not load changes nothing");
 assert.equal(JSON.stringify(E.resume(saved)),JSON.stringify(x));assert.ok(knows());STARTS.pop();E.resume(saved1693)});
t("the shared map and a file of regions give the land: the same ground as 1693, and nobody's land is nobody's",()=>{
 const O=E.module("./opening_data.cjs"),g=O.land(read,{map:"v63a_recovered_map.json",regions:"la3429_political_map.json",picks:{harondor:"Harondor Men"}}),old=E.open("p02f-v9").state,by=new Map(old.hexes.map(h=>[h.id,h]));
 assert.equal(g.hexes.length,old.hexes.length);for(const h of g.hexes){assert.equal(h.terrain,by.get(h.id).terrain,h.id);assert.equal(h.owner===null,["water","outside"].includes(h.terrain),h.id)}
 assert.deepEqual(g.blocked,old.blocked);assert.ok(g.hexes.some(h=>h.owner==="Harondor Men"));assert.throws(()=>O.land(read,{map:"v63a_recovered_map.json",regions:"la3429_political_map.json",picks:{harondor:"Mordor"}}),/unknown choice/)});
// The Last Alliance: its numbers are checked in la3429/verify_all.cjs, here only that the game knows all of it.
t("3429 opens and saves, is offered after 1693 as an early version, and every people in it has a name, a side and a colour",()=>{
 const x=E.open("la3429-v1"),s=x.state,P=E.module("./peoples.cjs"),D=E.module("./diplomacy.cjs"),M=root.EVSMapModel,m=M.make(x,E.context().S);assert.equal(of(s),STARTS[1]);assert.deepEqual(E.module("./starts.cjs").offered(),STARTS.slice(0,2));assert.match(STARTS[1].early,/early version/);assert.ok(!STARTS[0].early);
 for(const f of s.factions)assert.ok(P[f]?.is||f==="Forodwaith",f);assert.equal(D.camp("Mordor"),"evil");for(const f of ["Gondor","Arnor","Lindon","Imladris"])assert.equal(D.camp(f),"good");
 assert.ok(m.restored);const labels=m.mapData.labels;assert.ok(labels.some(l=>l[0]==="Gondor"&&l[3]>1000)&&!labels.some(l=>l[0]==="Eregion"));for(const [f,q,r] of labels)assert.equal(m.hexes.get(q+","+r).owner,f);
 assert.ok(M.make(w,E.context().S).mapData.labels.some(l=>l[0]==="Eregion"));const saved=E.save(x);assert.equal(JSON.parse(saved).opening,"la3429-v1");assert.equal(E.save(E.resume(saved)),saved);E.open("p02f-v9")});
t("Arnor is at war from the first day in the newest 3429 opening, Mordor's allies are not, and the first opening stays as it was",()=>{
 const D=E.module("./diplomacy.cjs"),newest=STARTS[1].openings[0].id,at=(s,a,b)=>D.political(s,a,b),a=E.open("la3429-v1").state,b=E.open(newest).state;
 assert.equal(newest,"la3429-v3");assert.equal(at(a,"Arnor","Mordor"),"neutral");assert.equal(at(b,"Arnor","Mordor"),"hostile");assert.equal(at(b,"Arnor","Gondor"),"allied");
 for(const f of ["Near Harad","Far Harad","Umbar","Rhûn","Khand"])for(const g of ["Gondor","Arnor"]){assert.equal(at(b,f,"Mordor"),"allied");assert.equal(at(b,f,g),"neutral")}
 const b2=E.open("la3429-v2").state;assert.deepEqual(b2.groups,a.groups);assert.deepEqual(b2.sites,a.sites);
 // v3 moves the Dark Tower to where the map marks it; the soldiers and the food of Mordor stay the same.
 const tower=s=>s.sites.find(d=>d.id===STARTS[1].ending.tower);assert.equal(tower(b).hex,"135,13");assert.equal(tower(b).fort,1);assert.equal(tower(b2).hex,"151,4");
 const men=s=>s.roster.lots.reduce((n,l)=>n+(l.owner==="Mordor"?l.quantity:0),0),food=s=>s.sites.reduce((n,d)=>n+(d.owner==="Mordor"?d.production:0),0);assert.equal(men(b),men(b2));assert.ok(Math.abs(food(b)-food(b2))<12)});
t("neutrals can start as friends: goodwill lasts until something happens between them, and fits only neutrals",()=>{
 let x=E.open("la3429-v1");const D=E.module("./diplomacy.cjs"),mood=(a,b)=>D.view(x.state).attitude(a,b);
 for(const a of ["Lindon","Imladris"])for(const b of ["Gondor","Arnor"]){assert.equal(mood(a,b),1);assert.equal(mood(b,a),1);assert.equal(D.political(x.state,a,b),"neutral")}
 assert.equal(mood("Greenwood","Gondor"),0);assert.equal(mood("Gondor","Mordor"),-2);
 const e={kind:"diplomacy",action:"incident",a:"Gondor",b:"Lindon",change:-2,reason:"Check",evidence:"Check"};x=E.order(x,{...e,id:"check-incident",turn:0,result:D.preview(x.state,e)});assert.equal(mood("Lindon","Gondor"),-1);assert.equal(mood("Lindon","Arnor"),1);
 const O=E.module("./opening_data.cjs"),{ledger}=E.context(),data=JSON.parse(E.context().source("la3429/opening.json")),bad=g=>()=>O.make(ledger,E.context().source,{id:"bad",data:{...data,goodwill:g}});
 for(const g of [{a:"Gondor",b:"Mordor",value:1},{a:"Gondor",b:"Nobody",value:1},{a:"Gondor",b:"Lindon",value:3}])assert.throws(bad([g]),/bad goodwill/);E.open("p02f-v9")});
// Two peoples on a made-up strip of nine hexes: one with its 1693 army, one with an army list of plain numbers.
const lists={peoples:[{people:"Eregion",as1693:true},{people:"Mainland Númenóreans",troops:{num:1654,numa:763,fountain:127},engines:{avenger:12,treb:3}}]};
t("an opening is a data file: army lists, land, towns, armies and the first war, with no code of its own",()=>{
 const L=E.module("./ledger_data.cjs").make(E.context().ledger,E.context().refs,lists).ledger,troops=f=>{const x=L.factions.find(y=>y.faction===f),out={};for(const g of Object.values(x.sourceGroups))out[g.id]=g.quantity;for(const a of [...x.specialAssets,...x.heroes])out[a.id]=(out[a.id]??0)+a.quantity;return out};
 const half=(o,k)=>Object.fromEntries(Object.entries(o).map(([id,n])=>[id,k?n-Math.floor(n/3):Math.floor(n/3)]).filter(([,n])=>n)),cut=(owner,hexes,extra)=>[0,1].flatMap(k=>{let left=half(troops(owner),k);const out=[];while(Object.values(left).some(n=>n)){let room=4000;const take={};for(const id in left){const n=Math.min(left[id],room);if(n)take[id]=n;left[id]-=n;room-=n}out.push({id:owner+"-"+k+"-"+out.length,owner,hex:hexes[k],troops:take,...(k?{}:extra)})}return out});
 const hexes=[0,1,2,3,4,5,6,7,8].map(q=>({id:q+",0",q,r:0,terrain:q===4?"forest":"open",owner:q<4?"Eregion":"Mainland Númenóreans"}));
 const data={assumption:"Check of an opening made from data; not a reconstruction",calendarStart:{year:2997,month:3,era:"S.A."},grades:"one-grade-2026-12-23",slotCap:10000,hexes,
  towns:[{id:"west",name:"West",owner:"Eregion",hex:"0,0",fort:1,production:900000},{id:"west-camp",owner:"Eregion",hex:"2,0"},{id:"east",name:"East",owner:"Mainland Númenóreans",hex:"8,0",production:90000},{id:"east-camp",owner:"Mainland Númenóreans",hex:"6,0"}],
  armies:[...cut("Eregion",["0,0","2,0"],{garrison:true}),...cut("Mainland Númenóreans",["8,0","6,0"])],relations:[{a:"Eregion",b:"Mainland Númenóreans",kind:"hostile"}]};
 root.EVSData("check-lists",JSON.stringify(lists));root.EVSData("check-opening",JSON.stringify(data));
 STARTS.push({year:2997,hidden:true,title:"A check",age:"Second Age",intro:"",books:{...STARTS[0].books,lists:"check-lists"},openings:[{id:"data-v1",data:"check-opening",label:"Check"}],anchors:[]});
 let x=E.open("data-v1"),s=x.state;const count=(f,p)=>s.roster.lots.filter(l=>l.owner===f&&p(l)).reduce((n,l)=>n+l.quantity,0),C=new Map(s.roster.cohorts.map(c=>[c.id,c]));
 for(const f of L.factions){assert.equal(count(f.faction,l=>C.get(l.cohortId).domain==="personnel"),f.audit.grossPeople);assert.ok(count(f.faction,l=>l.place==="site:west"&&l.status==="ready")||f.faction!=="Eregion")}
 for(const g of s.groups){const lots=s.roster.lots.filter(l=>l.place==="group:"+g.id),n=k=>lots.filter(l=>k(C.get(l.cohortId))).reduce((a,l)=>a+l.quantity,0);
  assert.equal(n(c=>c.kind==="pairedMount"),n(c=>c.domain==="personnel"&&/[HLC][CA]$/.test(c.code??"")),g.id+": a horse for every rider");
  for(const a of data.armies.filter(a=>a.id===g.id))for(const [id,k] of Object.entries(a.troops))assert.equal(n(c=>c.profile===id&&["ordinary","embedded","magic","hero"].includes(c.kind))||n(c=>c.profile===id&&c.domain==="hardware"),k,g.id+" "+id)}
 assert.equal(s.sites.find(d=>d.id==="west").name,"West");for(let i=0;i<2;i++)x=E.order(x,{kind:"end-month",id:"check-month-"+i,turn:x.state.turn,reason:"Check"});assert.equal(x.state.turn,2);
 const saved=E.save(x);assert.equal(JSON.parse(saved).opening,"data-v1");assert.equal(JSON.stringify(E.resume(saved)),JSON.stringify(x));
 const M=E.module("./opening_data.cjs"),bad=change=>{const d=JSON.parse(JSON.stringify(data));change(d);return ()=>M.make(L,read,{id:"bad",data:d})};
 assert.throws(bad(d=>d.armies[0].troops.he--),/Eregion has 14448 he, but its armies hold 14447/);assert.throws(bad(d=>d.armies[0].troops.orc=5),/Eregion has no orc/);
 assert.throws(bad(d=>d.armies=d.armies.filter(a=>a.owner!=="Eregion")),/stand nowhere/);assert.throws(bad(d=>d.towns[0].hex="5,0"),/on land of/);assert.throws(bad(d=>d.towns[1].hex="0,0"),/shares its hex/);assert.throws(bad(d=>d.slotCap=100),/more than 100/);
 STARTS.pop();E.open("p02f-v9")});
t("a new people is one line: its side, whether it may submit, and its name on the map",()=>{
 const P=E.module("./peoples.cjs"),D=E.module("./diplomacy.cjs");P["Folk of the check"]={is:["Evil-leaning","Check","Check","Check","Check"],men:true};
 const w={peaceTerms:true,genesis:{relations:[]},events:[],relations:[{a:"Folk of the check",b:"Lindon",kind:"hostile"}]};assert.equal(D.camp("Folk of the check"),"evil");assert.equal(D.terms(w,"Folk of the check","Lindon"),"submission");assert.equal(D.terms(w,"Lindon","Folk of the check"),null);
 delete P["Folk of the check"];assert.equal(D.camp("Folk of the check"),"free");assert.equal(D.camp("toString"),"free");
 for(const [f,x] of Object.entries(P)){assert.ok(!x.is||x.is.length===5&&x.is.every(y=>y.trim()),f);assert.equal(root.EVSMapModel.realm(f),x.name??f)}});
console.log("PASS starting points: "+n+" checks");
