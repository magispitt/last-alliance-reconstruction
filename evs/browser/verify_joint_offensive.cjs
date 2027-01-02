"use strict";
// Joining an ally's distant war: a force of the size needed builds its own road, gathers at the end of it and strikes
// together with the ally; peoples who need each other find each other by the ordinary proposals.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","diplomacy_ui.js","campaign_command.js","logistics.js","campaign_play.js","suggest_diplomacy.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,P=root.EVSPlay,L=root.EVSLogistics,G=root.EVSSuggest,S=E.context().S,D=E.module("./diplomacy.cjs");
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},ORCS="Northern mountain Orcs",FAR="Rhûn",DWARVES="Northern Longbeards";
const relate=(w,a,b,relation)=>E.order(w,{kind:"relation",a,b,relation,evidence:"joint offensive regression",reason:"joint offensive regression"});
const start=E.open("p02f-v5"),goal=start.state.sites.find(d=>d.owner===DWARVES&&d.fort>0).hex,ready=(w,ids)=>{const soldiers=new Set(w.state.roster.cohorts.filter(c=>c.domain==="personnel").map(c=>c.id));
 return w.state.roster.lots.filter(l=>l.status==="ready"&&soldiers.has(l.cohortId)&&l.place?.startsWith("group:")&&ids.includes(l.place.slice(6))).reduce((n,l)=>n+l.quantity,0)};
let base=L.configure(start,{enabled:true,build:true});if(!base.state.trains)base=E.order(base,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"joint offensive regression"});
const talk=(w,f)=>G.list(G.hand(w,f,true),names,{all:true}).filter(x=>x.faction===f&&x.kind==="talk");
t("a people too weak to attack alone and a larger one with troops to spare find each other, nobody else",()=>{
 const x=talk(base,ORCS)[0];assert.deepEqual([x.request,x.b],["alliance",FAR]);assert.match(x.why,/not strong enough to take .* alone/);
 const y=talk(base,FAR)[0];assert.equal(y.request,"alliance");assert.match(y.why,/larger and has troops to spare/);
 // When both follow their suggestions, only the larger one asks: its odds are better.
 assert.deepEqual(G.list(G.hand(G.hand(base,FAR,true),ORCS,true),names,{all:true}).filter(x=>x.kind==="talk").map(x=>x.faction),[FAR]);
 for(const f of ["Lindon","Dorwinion"])assert.deepEqual(talk(base,f),[],f);
 // Mordor can take the nearest enemy place, but its enemies together outweigh it.
 const m=talk(base,"Mordor")[0];assert.deepEqual([m?.request,m?.b],["alliance","Khand"]);assert.match(m.why,/enemies of Mordor can together raise more troops/)});
t("once allied, the weaker one asks it into the war; after that nothing more is asked",()=>{
 const w=relate(base,FAR,ORCS,"allied"),x=talk(w,ORCS)[0];assert.deepEqual([x.request,x.b,x.opponent],["join-war",FAR,DWARVES]);
 assert.deepEqual(talk(relate(w,FAR,DWARVES,"hostile"),ORCS),[])});
const war=(far,near,foe)=>relate(relate(base,far,near,"allied"),far,foe,"hostile");
let w=G.hand(G.hand(war(FAR,ORCS,DWARVES),FAR,true),ORCS,true);
t("the distant ally sends a force of the size needed, not its whole army, and the force builds its own road",()=>{
 const xs=G.list(w,names).filter(x=>x.faction===FAR),x=xs.find(x=>x.kind==="road");assert.ok(x,xs.map(x=>x.title).join());assert.match(x.why,new RegExp("^To help "+ORCS+" against "+DWARVES));
 const all=w.state.groups.filter(g=>g.owner===FAR).map(g=>g.id),sent=ready(w,x.ids);assert.ok(sent<ready(w,all)/3);
 assert.ok(!xs.some(x=>["gather","offensive","help"].includes(x.kind)))});
const asks=(w,a,b,opponent)=>{const e={kind:"diplomacy",action:"negotiate",evidence:"test",a,b,request:"join-war",opponent,coercion:false,circumstances:[],method:"direct",dice:null,direct:"agreement",acceptCounteroffer:true,terms:"test",level:0,expires:null,changedCircumstance:""};e.result=D.preview(w.state,e);return E.order(w,e)};
t("a war an ally asked for comes before a nearer war of its own",()=>{
 const own=relate(relate(base,FAR,ORCS,"allied"),FAR,"Dorwinion","hostile"),goes=x=>G.list(G.hand(x,FAR,true),names).filter(y=>y.faction===FAR&&["road","gather","offensive"].includes(y.kind)),alone=goes(own),asked=goes(asks(own,ORCS,FAR,DWARVES));
 assert.ok(alone.length&&!alone.some(y=>y.why.includes(DWARVES)||y.title.includes(goal)),JSON.stringify(alone.map(y=>y.title)));assert.ok(asked.length&&asked.every(y=>y.why.includes(DWARVES)||y.title.includes(goal)),JSON.stringify(asked.map(y=>y.title)))});
t("allies at war with the same enemy share a target, proposed by the one who called or else the largest; goodwill makes a yes likelier",()=>{
 const own=relate(relate(base,FAR,ORCS,"allied"),FAR,"Dorwinion","hostile"),x=asks(own,ORCS,FAR,DWARVES),of=(w,f)=>G.sharedAim(w,f,names),a=of(x,ORCS),b=of(x,FAR),big=relate(own,FAR,DWARVES,"hostile");
 for(const f of [FAR,ORCS])assert.equal(of(big,f).leader,FAR);assert.equal(of(big,ORCS).hex,of(big,FAR).hex);
 assert.equal(a.leader,ORCS);assert.equal(b.leader,ORCS);assert.equal(a.hex,b.hex);assert.ok(a.follows);assert.equal(x.state.sites.find(d=>d.hex===a.hex).owner,DWARVES);
 const like=D.view(x.state).attitude(FAR,ORCS);assert.equal(like,2);const yes=w=>{let n=0;for(let i=1;i<=300;i++)n+=of({...w,state:{...w.state,dice:i}},FAR).follows;return n/300};
 let cold=x;for(let i=0;i<2;i++){const e={kind:"diplomacy",action:"incident",evidence:"test",a:FAR,b:ORCS,change:-2,note:"test"};e.result=D.preview(cold.state,e);cold=E.order(cold,e)}
 assert.ok(Math.abs(yes(x)-33/36)<.06,yes(x));assert.ok(Math.abs(yes(cold)-15/36)<.1,yes(cold));
 assert.equal(of(relate(base,FAR,ORCS,"allied"),FAR),null); // not in that war
 const goes=w=>G.list(G.hand(w,FAR,true),names).filter(y=>y.faction===FAR&&["road","gather","offensive"].includes(y.kind)),seed=v=>{for(let i=1;;i++){const w={...x,state:{...x.state,dice:i}};if(of(w,FAR).follows===v)return w}};
 const with1=seed(true),first=goes(with1)[0];assert.equal(first.aim,a.hex);assert.match(first.why,new RegExp(ORCS+" proposes this target"));
 const no=goes(seed(false))[0];assert.ok(no&&!no.aim);assert.match(no.why,/does not follow/);
 // Skipping it has the same effect as a refusal.
 const after=goes(G.skip(G.hand(with1,FAR,true),first))[0];assert.ok(after&&!after.aim,JSON.stringify(after?.title));assert.match(after.why,/does not follow/)});
t("they meet at the end of the road, the ally joins them there, and they strike as one force that has food",()=>{
 const seen=[];let end=null;
 for(let m=0;m<24&&!end;m++){const rows=G.list(w,names).filter(x=>x.kind!=="talk");seen.push(...rows);w=G.approveAll(w,names,rows).next;const q=P.run(w,{maxMonths:1,allowShort:true,idleMonth:true,watchFood:true});w=q.next;end=P.contacts(w)[0]??null}
 const far=seen.find(x=>x.faction===FAR&&x.kind==="gather"),near=seen.find(x=>x.faction===ORCS&&x.kind==="gather");assert.ok(far&&near);assert.equal(near.to,far.to);assert.match(near.why,/joins Rhûn's force there/);
 assert.ok(end,"no battle");const here=w.state.groups.filter(g=>end.groups.includes(g.id)),hex=here[0].hex,mine=w.state.groups.filter(g=>g.owner===FAR&&g.hex===hex);assert.ok(C.distance(hex,goal)<=6,hex);
 assert.ok(mine.length>=3,mine.length+" armies");assert.ok(ready(w,mine.map(g=>g.id))>=25000);for(const g of mine)assert.ok(g.stock>0)});
t("a people with nobody fit to go to an ally's distant war still gets its other suggestions",()=>{
 const f="Mordor",kinds=new Map(base.state.roster.cohorts.map(c=>[c.id,c.domain]));let x=war(f,ORCS,DWARVES);for(const r of base.state.relations.filter(r=>r.kind==="hostile"&&[r.a,r.b].includes(f)))x=relate(x,r.a,r.b,"neutral");x=G.hand(x,f,true);
 const its=x.state.groups.filter(g=>g.owner===f).map(g=>g.id),tired=its[0],busy=C.add(x,{name:"Elsewhere",kind:"reinforce",ids:its.slice(1),target:{type:"hex",id:"128,24"},radius:0,autoLoad:true,transportEvidence:"fixture"});
 const spent={...busy,state:{...busy.state,roster:{...busy.state.roster,lots:busy.state.roster.lots.map(l=>l.place==="group:"+tired&&l.status==="ready"&&kinds.get(l.cohortId)!=="hardware"?{...l,status:"regrouping"}:l)}}};
 assert.equal(ready(spent,[tired]),0);assert.ok(ready(busy,[tired])>0);assert.doesNotThrow(()=>G.list(spent,names))});
t("armies with chariots or siege engines go too: in 3429 every army of Khand has chariots",()=>{
 const f="Khand";let x=L.configure(E.open("la3429-v1"),{enabled:true,build:true});if(!x.state.trains)x=E.order(x,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,evidence:"joint offensive regression"});
 const kinds=new Map(x.state.roster.cohorts.map(c=>[c.id,c.domain])),slow=new Set(x.state.roster.lots.filter(l=>kinds.get(l.cohortId)==="hardware"&&l.place?.startsWith("group:")).map(l=>l.place.slice(6)));
 const its=x.state.groups.filter(g=>g.owner===f&&S.present(x.state,g));assert.ok(its.length>3&&its.every(g=>slow.has(g.id)));
 x=G.hand(relate(relate(x,f,"Mordor","allied"),f,"Gondor","hostile"),f,true);
 const row=G.list(x,names).find(y=>y.faction===f&&["road","gather","offensive"].includes(y.kind));assert.ok(row,"Khand stays at home");assert.match(row.why,/^To help .* against Gondor/);
 x=G.approve(x,row,names).next;for(let i=0;i<8&&x.state.turn<2;i++){const q=P.run(x,{maxMonths:1,allowShort:true,idleMonth:true});x=q.next}
 assert.ok(row.ids.some(id=>x.state.groups.find(g=>g.id===id)?.hex!==its.find(g=>g.id===id).hex),"nobody set out")});
t("an undefended goal that nobody can be fed at does not stop the suggestions",()=>{
 // Here no supply road can ever feed anyone.
 const x=war(FAR,ORCS,DWARVES),empty={...x,state:{...x.state,sites:x.state.sites.map(d=>d.owner===DWARVES?{...d,recruitCap:0}:d)}};
 const hungry={...root,EVSLogistics:{...L,supplyRoad:(w,ids,...rest)=>{assert.ok(ids.length,"a road for nobody");const r=L.supplyRoad(w,ids,...rest);return r&&{...r,short:1}}}};
 new Function("globalThis",fs.readFileSync(path.join(__dirname,"suggest.js"),"utf8"))(hungry);
 assert.doesNotThrow(()=>hungry.EVSSuggest.list(hungry.EVSSuggest.hand(empty,FAR,true),names))});
console.log(n+" joint-offensive checks passed");
