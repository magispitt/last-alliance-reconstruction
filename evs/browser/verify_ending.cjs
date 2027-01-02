"use strict";
// Endings of the war (owner 2026-12-23): noticed, never forced; told once; the campaign goes on. Hand-made campaigns, then the real opening.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","war_report.js","chronicle.js","ending.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const X=root.EVSEnding,E=root.EVS;let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={realm:f=>f,place:h=>h,date:t=>"month "+t},rel=(a,b,kind)=>({a,b,kind}),M="Mordor",L="Lindon",G="Eregion",D="Dunlending ancestors";
// Lindon and Eregion hold a town each, Mordor two; a battle or capture is added by the helpers below.
function world(turn,{events=[],groups=[{id:"m1",owner:M,hex:"mordor"}],owners={},relations=[rel(M,L,"hostile"),rel(M,G,"hostile"),rel(L,G,"allied")],before=null,fights=[],heroes=[],lost=90}={}){
 const sites=[["lin",L],["ere",G],["mor",M],["dun",D],["iron","Iron Hills"]].map(([id,owner])=>({id,hex:{lin:"lindon",ere:"eregion",mor:"mordor",dun:"dunland",iron:"iron"}[id],owner,production:5})),place=id=>"group:"+id;
 const s={phase:"orders",turn,day:turn*30,rules:{monthDays:30},factions:[M,L,G,D,"Iron Hills"],genesis:{calendarStart:{year:1693,month:3},relations:before??relations,sites,hexes:sites.map(d=>({id:d.hex,owner:d.owner})).concat({id:"plain",owner:"Northmen"})},
  sites:sites.map(d=>({...d,owner:owners[d.id]??d.owner})),hexes:[],relations,sieges:[],groups,engagements:[],events:[],roster:{cohorts:[{id:"c",domain:"personnel"},{id:"h",domain:"personnel",kind:"hero",profile:"named:Elrond",label:"Elrond (stand-in)"}],battles:[],events:[{id:"b",day:40,kind:"settle"}],lots:[...groups.filter(g=>!g.gone).map(g=>({id:"l"+g.id,place:place(g.id),owner:g.owner,cohortId:"c",status:"ready",quantity:10})),{id:"lost",place:null,owner:M,cohortId:"c",status:"dead",quantity:lost},...heroes]}};
 for(const f of fights){s.engagements.push({id:f.id,hex:f.hex,status:"settled",field:f.won??1,groups:f.groups??["m1"]});s.roster.battles.push({id:f.id,manifest:{day:f.turn*30+5},sides:f.sides??[[M],[G]],settlement:{components:[{side:0,domain:"personnel",counts:{dead:f.lost?.[0]??9}},{side:1,domain:"personnel",counts:{dead:f.lost?.[1]??4}}]}});events=[...events,{kind:"settle",turn:f.turn,battleId:f.id}]}
 for(let i=0;i<turn;i++)events=[...events,{kind:"end-month",turn:i}];
 const order={"end-month":2,retreat:1};s.events=events.map((e,i)=>({id:"e"+i,...e})).sort((a,b)=>a.turn-b.turn||(order[a.kind]??0)-(order[b.kind]??0));return {state:s};
}
const kind=w=>X.due(w)?.kind??null,march=(turn,...traversed)=>({kind:"march",turn,group:"m1",traversed}),raid=[march(5,"plain","eregion"),{kind:"retreat",turn:6,group:"m1",to:"plain"}],battle={id:"x",hex:"eregion",turn:6};
t("nothing ends before Sauron has come: a quiet opening, a march elsewhere, or a march through without a fight",()=>{
 assert.equal(kind(world(60)),null);assert.equal(kind(world(60,{events:[march(3,"plain")],fights:[{id:"p",hex:"plain",turn:3}]})),null);assert.equal(kind(world(60,{events:raid})),null)});
t("driven out needs two whole years without an army or a town in Eriador, or five while most of his soldiers are left",()=>{const at=n=>world(n,{events:raid,fights:[battle]});
 assert.equal(kind(at(30)),null);assert.deepEqual(X.due(at(31)),{kind:"driven-out",turn:31,since:7});
 const strong=n=>world(n,{events:raid,fights:[battle],lost:5});assert.equal(kind(strong(66)),null);assert.equal(kind(strong(67)),"driven-out");
 // While an army of his has orders to go there, he has not given up.
 const coming=(target,paused=false)=>kind({...at(31),command:{operations:[{id:"o",paused,kind:"attack",members:[{id:"m1",owner:M}],target:{type:"hex",id:target}}]}});assert.equal(coming("eregion"),null);assert.equal(coming("eregion",true),"driven-out");assert.equal(coming("plain"),"driven-out")});
t("a new march into Eriador starts the count again, even without a battle",()=>{const again=[...raid,march(14,"eregion"),{kind:"retreat",turn:15,group:"m1",to:"plain"}];
 assert.equal(kind(world(39,{events:again,fights:[battle]})),null);assert.equal(X.due(world(40,{events:again,fights:[battle]})).since,16)});
t("an army that stays, or a town he keeps, is no ending; an army destroyed there counts until its last battle",()=>{
 assert.equal(kind(world(60,{events:[march(5,"eregion")],fights:[battle],groups:[{id:"m1",owner:M,hex:"eregion"}]})),null);
 assert.equal(kind(world(60,{events:[...raid,{kind:"capture-site",turn:6,site:"ere",group:"m1"}],fights:[battle],owners:{ere:M}})),null);
 assert.equal(X.due(world(60,{events:[march(5,"eregion")],fights:[battle],groups:[{id:"m1",owner:M,hex:"eregion",gone:true}]})).since,7)});
t("allies who live in Eriador are at home there; allies sent there are not",()=>{const relations=ally=>[rel(M,L,"hostile"),rel(M,G,"hostile"),rel(M,ally,"allied")],with_=(ally,hex)=>world(60,{events:raid,fights:[battle],relations:relations(ally),groups:[{id:"m1",owner:M,hex:"plain"},{id:"a1",owner:ally,hex}]});
 assert.equal(kind(with_(D,"dunland")),"driven-out");assert.equal(kind(with_("Iron Hills","eregion")),null);
 // A people of Eriador that has lost its towns and follows Sauron's orders is still no army he sent there; anyone else under his orders is.
 const under=(owner,hex)=>{const w=with_(owner,hex);w.state.groups[1].command=M;return kind(w)};assert.equal(under(D,"eregion"),"driven-out");assert.equal(under("Iron Hills","eregion"),null)});
const falls=[{kind:"capture-site",turn:4,site:"ere",group:"m1"},{kind:"capture-site",turn:9,site:"lin",group:"m1"}];
t("Sauron prevails when Lindon and Eregion have held no town for half a year",()=>{const at=n=>world(n,{events:falls,owners:{ere:M,lin:M}});
 assert.equal(kind(at(14)),null);assert.deepEqual(X.due(at(15)),{kind:"prevails",turn:15,since:9});assert.equal(kind(world(60,{events:falls.slice(0,1),owners:{ere:M}})),null)});
t("a Lindon taken by a people that is not Sauron's ally is not his victory",()=>{const w=world(60,{events:[falls[0],{kind:"capture-site",turn:9,site:"lin",group:"d1"}],owners:{ere:M,lin:D},groups:[{id:"m1",owner:M,hex:"mordor"},{id:"d1",owner:D,hex:"dunland"}]});assert.equal(kind(w),null)});
t("peace must be with everyone in the west who still fights, and last half a year",()=>{const war=[rel(M,L,"hostile"),rel(M,G,"hostile")],deal=(turn,b)=>({kind:"relation",turn,a:M,b,relation:"neutral"}),at=(n,events,relations)=>world(n,{events,relations,before:war});
 const both=[deal(8,G),deal(10,L)],calm=[rel(M,L,"neutral"),rel(M,G,"neutral")];
 assert.equal(kind(at(15,both,calm)),null);assert.deepEqual(X.due(at(16,both,calm)),{kind:"peace",turn:16,since:10});assert.equal(kind(at(60,both.slice(0,1),[rel(M,L,"hostile"),rel(M,G,"neutral")])),null);
 const late=at(60,both,[...calm,rel(M,"Númenórean relief (1700)","hostile")]);late.state.genesis.releaseTurn={"Númenórean relief (1700)":84};assert.equal(kind(late),"peace","a fleet still at sea does not stand in the way")});
t("each ending is told once, and another may follow",()=>{const w=world(60,{events:[...raid,...falls.map(e=>({...e,turn:e.turn+30}))],fights:[battle],owners:{ere:M,lin:M}}),x=X.due(w);assert.equal(x.kind,"prevails");
 assert.equal(X.due({...w,command:{endings:[x]}}),null);assert.equal(kind({...w,command:{endings:[{kind:"driven-out",turn:20,since:7}]}}),"prevails");
 assert.equal(X.watcher(w)(w).kind,"ending");assert.equal(X.watcher({command:{endings:[x]}})(w),null)});
t("the closing chronicle sets this war beside canon, up to the ending and no further",()=>{const w=world(40,{events:raid,fights:[battle,{id:"later",hex:"eregion",turn:30,lost:[500,500]}],heroes:[{id:"h1",place:null,owner:G,cohortId:"h",status:"dead",quantity:1,origin:"b"}]}),c=X.tell(w.state,{kind:"driven-out",turn:19,since:7},names);
 assert.equal(c.title,"Sauron is driven out of Eriador");assert.deepEqual(c.rows.map(r=>r.year),[1693,1695,1697,1699,1700,1701]);assert.match(c.rows[0].here,/Eregion beat Mordor at eregion/);assert.equal(c.rows[1].here,"");assert.match(c.rows[5].canon,/driven out of Eriador/);
 assert.match(c.canon,/In canon this came in 1701, 8 years later/);const r=Object.fromEntries(c.reckoning);assert.equal(r.Battles,"1 battle between Sauron and the west. Sauron's side lost 9 soldiers and the west 4 soldiers.");assert.equal(r.Heroes,"Slain: Elrond (1693).");assert.match(r.Towns,/^No town/);assert.match(X.page(c),/<td>1695<\/td><td><\/td><td>Sauron invades/)});
t("a very long war keeps canon's years and its weightiest others",()=>{const fights=Array.from({length:30},(_,i)=>({id:"f"+i,hex:"eregion",turn:120+12*i,lost:[i+1,1]})),c=X.tell(world(500,{fights}).state,{kind:"driven-out",turn:500,since:480},names);assert.equal(c.rows.length,18);assert.equal(c.left,18);assert.match(c.rows[1].here,/A quiet year/)});
t("the real opening ends nothing; the record of what was shown survives a save, an undo and older saves",()=>{const w=E.open("p02f-v5"),before=JSON.stringify(w.state);assert.equal(X.due(w),null);assert.equal(JSON.stringify(w.state),before);
 const m=X.mark(w,{kind:"peace",turn:0,since:0});assert.equal(m.state,w.state);assert.deepEqual(X.shown(w),[]);assert.deepEqual(X.shown(E.resume(E.serialize(m))),[{kind:"peace",turn:0,since:0}]);assert.throws(()=>X.mark(m,{kind:"peace",turn:0,since:0}),/Invalid record/);
 assert.deepEqual(X.tell(w.state,{kind:"peace",turn:0,since:0},names).rows.length,6)});
// 3429: the real opening, with the towns, armies and battles that each rule reads set by hand.
{const base=E.open("la3429-v1").state,A="Gondor",home=f=>base.sites.filter(d=>d.owner===f&&d.production>0),C=new Map(base.roster.cohorts.map(c=>[c.id,c])),only=k=>k?.kind??null;
 const at=(turn,{take=[],move={},lots=l=>l,fights=[],sieges=[]}={})=>{const sites=base.sites.map(d=>({...d})),events=[];for(const [id,by,t] of take){const g=base.groups.find(g=>g.owner===by);events.push({id:"t"+id+t,kind:"capture-site",turn:t,site:id,group:g.id});sites.find(d=>d.id===id).owner=by}
  return {state:{...base,turn,day:30*turn,phase:"orders",sites,sieges,events,groups:base.groups.map(g=>move[g.id]?{...g,hex:move[g.id]}:g),engagements:fights.map((f,i)=>({id:"f"+i,hex:f.hex,status:"settled",field:0,groups:[]})),roster:{...base.roster,lots:base.roster.lots.map(lots).filter(Boolean),battles:fights.map((f,i)=>({id:"f"+i,manifest:{day:30*f.turn},sides:f.sides,settlement:{components:[]}}))}}}};
 const tower=of=>[["home-28",of,20]],few=l=>l.owner===M&&C.get(l.cohortId).domain==="personnel"?(l.quantity>100?{...l,quantity:Math.ceil(l.quantity/100)}:null):l,host=Object.fromEntries(base.groups.filter(g=>g.owner===A).map(g=>[g.id,base.sites.find(d=>d.id==="home-28").hex]));
 t("3429: good wins when Barad-dûr has been lost for half a year and Mordor has fewer soldiers than stand in its land",()=>{
  assert.equal(X.due(at(60)),null);assert.equal(only(X.due(at(26,{take:tower(A),move:host}))),null,"Mordor could still take it back");assert.equal(only(X.due(at(25,{take:tower(A),move:host,lots:few}))),null);
  assert.deepEqual(X.due(at(26,{take:tower(A),move:host,lots:few})),{kind:"tower-falls",turn:26,since:20});assert.equal(only(X.due(at(26,{take:tower("Rhûn"),move:host,lots:few}))),null,"an ally of his holds it");
  // Its fall is told in its year, though a richer town was taken in the same year.
  const rich=home(M).filter(d=>d.id!=="home-28").sort((a,b)=>b.production-a.production)[0].id,c=X.tell(at(26,{take:[[rich,A,18],...tower(A)],move:host,lots:few}).state,{kind:"tower-falls",turn:26,since:20},{...names,place:h=>h===base.sites.find(d=>d.id==="home-28").hex?"Barad-dûr":"elsewhere"});assert.match(c.rows.find(r=>r.year===3430).here,/took Barad-dûr/)});
 const all=[...home(A),...home("Arnor")].map(d=>[d.id,M,30]),elf=base.groups.find(g=>g.owner==="Lindon"),bree=home("Arnor")[0].hex;
 t("3429: Sauron wins when neither kingdom has a town and no Elves are out of their own lands",()=>{
  assert.deepEqual(X.due(at(36,{take:all})),{kind:"kingdoms-fall",turn:36,since:30});assert.equal(only(X.due(at(35,{take:all}))),null);assert.equal(only(X.due(at(36,{take:all.slice(1)}))),null);
  assert.equal(only(X.due(at(36,{take:all,move:{[elf.id]:bree}}))),null,"Elves still fight in Arnor");assert.equal(only(X.due(at(36,{take:all.map(([id,,t])=>[id,"Dunlendings",t])}))),null,"it is not Sauron who took them")});
 t("3429: the war has died down three years after its last battle, siege or conquest",()=>{const fights=[{hex:"126,21",turn:10,sides:[[M],[A]]}];
  assert.equal(X.due(at(45,{fights})),null);assert.deepEqual(X.due(at(46,{fights})),{kind:"dies-down",turn:46,since:10});assert.equal(X.due(at(60,{fights:[{...fights[0],sides:[["Rhûn"],["Northmen of Rhovanion"]]}]})),null,"a war elsewhere");
  assert.equal(X.due(at(46,{fights,sieges:[{id:"z",status:"active",site:"minas-ithil",attacker:M}]})),null);
  const c=X.tell(at(46,{fights}).state,{kind:"dies-down",turn:46,since:10},names);assert.equal(c.title,"The war has died down");assert.deepEqual(c.rows.map(r=>r.year).filter(y=>[3429,3441].includes(y)),[3429,3441]);assert.match(c.now,/last fought in month 10/);assert.equal(X.title(base,"tower-falls"),"Barad-dûr has fallen")});
 E.open("p02f-v9")}
console.log("PASS endings: "+n+" checks");
