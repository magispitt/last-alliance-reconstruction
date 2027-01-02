"use strict";
// Suggested orders concentrate a faction's armies: a supply road first, as few as possible left behind, everyone
// else together or in waves, and a side that faces a stronger army cuts its supply road.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,L=root.EVSLogistics,P=root.EVSPlay,O=root.EVSOrders,G=root.EVSSuggest,S=E.context().S,R=E.module("./reconnaissance.cjs");
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},F="Mordor",town="76,19",rule="concentration regression";
let opening=E.order(L.configure(E.open("p02f-v5"),{enabled:true,build:true}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,evidence:rule});
opening=E.order(opening,{kind:"captured-output",policy:"captured-output-2026-12-22",permille:500,evidence:rule});
const s=opening.state,armies=(f,w=opening)=>w.state.groups.filter(g=>g.owner===f),ids=f=>armies(f).map(g=>g.id),landOf=new Map(s.hexes.map(h=>[h.id,h.owner]));
// Test fixtures, never saved: armies standing elsewhere, passage everywhere, depots already built, and reports.
const place=(w,at)=>({...w,state:{...w.state,groups:w.state.groups.map(g=>at[g.id]?{...g,hex:at[g.id]}:g)}});
const open=(w,...who)=>({...w,state:{...w.state,permissions:[...w.state.permissions.filter(p=>!who.includes(p.actor)),...who.flatMap(actor=>[...new Set(w.state.hexes.map(h=>h.owner).filter(o=>o&&(w.state.relations.find(r=>[r.a,r.b].includes(actor)&&[r.a,r.b].includes(o))?.kind??"neutral")==="neutral"&&o!==actor))].map(owner=>({...w.state.permissions[0],actor,owner,transit:true,supply:true})))]}});
const depots=(w,owner,hexes)=>({...w,state:{...w.state,hexes:w.state.hexes.map(h=>hexes.includes(h.id)?{...h,owner}:h),sites:[...w.state.sites,...hexes.map((hex,i)=>({id:"road-"+i,hex,owner,stock:0,capacity:1e7,production:0,fort:0,recruitCap:0,recruited:0}))]}});
const seen=(w,f,at,size)=>{const recon=JSON.parse(JSON.stringify(w.recon??R.blank(w.state))),now=w.state.turn*30;recon.cursor=now;for(const [id,hex] of Object.entries(at))(recon.intel[f]??={})[id]={level:1,label:"Contact",abs:now,turn:w.state.turn,day:0,owner:w.state.groups.find(g=>g.id===id).owner,by:"x",distance:1,where:{hex},size};return {...w,recon}};
const list=(w,f)=>G.list(G.hand(w,f,true),names,{all:true}).filter(x=>x.faction===f);

t("a supply road for all of Mordor's armies is worked out from the map and the food, through the Gap of Rohan",()=>{
 const all=ids(F),from="140,23",passage=O.passageOwners(s,F,from,town),granted={...s,permissions:[...s.permissions,...passage.map(owner=>({actor:F,owner,transit:true,supply:true}))]},way=S.route(granted,F,from,town),road=L.supplyRoad(opening,all,town,{way,rights:passage,from});
 assert.equal(road.short,0);assert.ok(road.depots.length>=2&&road.depots.length<=5);assert.equal(road.outlook.months,L.OUTLOOK_MONTHS);
 // One feeds them at the goal, the rest lie on the way, each within a freight leg of the next or of a store.
 assert.ok(C.distance(road.depots[0].hex,town)<=5);for(const d of road.depots)assert.equal(landOf.get(d.hex),d.owner);
 const line=new Set(way.path);for(const d of road.depots)assert.ok([...line].some(h=>C.distance(h,d.hex)<=5),d.hex);
 // The depots a full-strength march was worked out with by hand (notes/evil-full-strength.md) lie close to some of these.
 assert.ok(road.depots.filter(d=>["108,22","98,22","88,24","73,24"].some(h=>C.distance(h,d.hex)<=4)).length>=2,JSON.stringify(road.depots));
 // Two armies, the way the old offensives went, need less.
 assert.ok((L.supplyRoad(opening,all.slice(0,2),town,{way,rights:passage,from})?.depots.length??0)<road.depots.length)});

t("the road goes up step by step: nobody is sent further than the food carried",()=>{
 const x=list(opening,F).find(x=>x.kind==="road");assert.ok(x);const homes=s.sites.filter(d=>d.owner===F);
 for(const b of x.bases)assert.ok(homes.some(d=>C.distance(d.hex,b.hex)<=12+13),b.hex);assert.match(x.why,/build and guard/);
 const w=G.approve(opening,{...x},names).next,ops=C.data(w).operations;assert.equal(ops.length,x.bases.length);assert.ok(ops.every(o=>o.base&&o.members.length===1))});

const hub=place(opening,Object.fromEntries(ids(F).map(id=>[id,"140,23"]))),total=armies(F).length;
t("with no known enemy near its towns only about a tenth stays; a known one near a town keeps more there",()=>{
 // Khazad-dûm is within reach of the armies at the western muster, with the road there built.
 const go=open(depots(place(opening,Object.fromEntries(ids(F).map(id=>[id,"126,13"]))),F,["116,13","105,12","95,12"]),F),free=list(go,F).find(x=>x.kind==="offensive");
 assert.ok(free,JSON.stringify(list(go,F).map(x=>x.title)));assert.ok(free.ids.length>=total*.75,free.ids.length+" of "+total);assert.match(free.why,/troops stay behind/);
 const lindon=ids("Lindon").slice(0,2),spot="140,14",threatened=seen(place(go,Object.fromEntries(lindon.map(id=>[id,spot]))),F,Object.fromEntries(lindon.map(id=>[id,spot])),"3,001-12,000"),x=list(threatened,F);
 assert.ok(!x.some(x=>x.kind==="offensive"&&x.ids.length>=free.ids.length),JSON.stringify(x.map(x=>[x.title,x.ids.length])))});

t("enemy armies camped side by side are weighed as one",()=>{
 const host=ids(F).slice(0,6),at=Object.fromEntries(host.map((id,i)=>[id,["80,18","80,17","81,17"][i%3]])),one=Object.fromEntries(host.slice(0,1).map(id=>[id,"80,18"]));
 const why=(at,size)=>list(seen(place(opening,at),"Eregion",at,size),"Eregion").find(x=>["defend","attack"].includes(x.kind))?.why??"";
 assert.match(why(one,"more than 36,000"),/about 54,000 men/);assert.match(why(at,"more than 36,000"),/about 152,000 men/)});

const chain=["116,17","106,17","96,17","84,18"],cells=["79,18","80,18","80,17","81,17","79,19"],host=ids(F).slice(2),there=Object.fromEntries(host.map((id,i)=>[id,cells[i%5]])),beside=Object.fromEntries(ids("Eregion").map(id=>[id,"92,22"]));
const front=seen(open(place(depots(opening,F,chain),{...there,...beside}),"Eregion",F),"Eregion",there,"more than 36,000");
t("a side facing an army too strong for it goes for a depot that army's food passes through",()=>{
 const x=list(front,"Eregion").find(x=>x.kind==="cut");assert.ok(x,JSON.stringify(list(front,"Eregion").map(x=>x.title)));assert.ok(chain.includes(x.to));assert.match(x.why,/too strong to meet head on/);
 const o=C.data(G.approve(front,x,names).next).operations[0];assert.deepEqual([o.kind,o.target.id],["attack",x.to]);
 // Not where a second road brings the food as well, nor where the depot is known to be well guarded.
 const guard=ids(F)[0],held=seen({...front,state:place(front,{[guard]:"96,17",[ids(F)[1]]:"84,18"}).state},"Eregion",{[guard]:"96,17",[ids(F)[1]]:"84,18"},"more than 36,000");assert.ok(!list(held,"Eregion").some(x=>x.kind==="cut"));
 // Eregion has no report of the host: nothing to cut.
 assert.ok(!list({...front,recon:undefined},"Eregion").some(x=>x.kind==="cut"))});

const raiding=(w,more={})=>{const x=E.order({...w,state:opening.state},{kind:"supply-raids",policy:"supply-raids-2026-12-30",enabled:true,floor:50,perMan:800,evidence:rule,reason:rule});
 return {...w,state:{...w.state,raids:x.state.raids,groups:w.state.groups.map(g=>({...g,stock:g.capacity})),...more}}},raidsOf=w=>list(w,"Eregion").filter(x=>x.kind==="raid"),
 stopped=x=>+x.why.match(/food for about ([\d,]+) men/)[1].replace(/,/g,"");
const west=place(front,Object.fromEntries(ids("Eregion").map(id=>[id,"68,27"])));
t("with the raid rule on, raiders lie in wait on the road that feeds the enemy, as many as it takes to stop what passes; without it nobody does",()=>{
 assert.ok(!list(west,"Eregion").some(x=>["raid","post"].includes(x.kind)));
 const w=raiding(west),rows=list(w,"Eregion"),x=rows.find(x=>x.kind==="raid");assert.ok(x,JSON.stringify(rows.map(x=>x.title)));assert.ok(!front.state.sites.some(d=>d.hex===x.to));
 // A raider stops the food of about 27 men, and no more go than there is food to stop.
 assert.ok(x.band>=56&&Math.abs(stopped(x)*30/800-x.band)<=Math.max(5,x.band*.06),x.band+" "+x.why);
 const next=G.approve(w,x,names).next,b=next.state.groups.find(g=>/-raid-1$/.test(g.id));assert.equal(S.raiders(next.state,b),x.band);assert.equal(b.capacity,x.band*17);assert.equal(C.data(next).operations.find(o=>o.members.some(m=>m.id===b.id)).target.id,x.to);
 // The army it left has no order from this. One that marches already keeps its order.
 assert.equal(C.data(next).operations.filter(o=>o.members.some(m=>m.id===x.ids[0])).length,0);const all=G.approveAll(w,names,rows);assert.equal(all.approved,rows.length,all.summary);assert.equal(b.hex,next.state.groups.find(g=>g.id===x.ids[0]).hex);
 // Nobody goes a second time for food that a raid already stops.
 assert.ok(!raidsOf(next).some(y=>y.to===x.to))});
t("the size of a raid follows from the food on the road, and it goes only where that is worth the men risked",()=>{
 // The same road with a tenth of the enemy on it: fewer men go.
 const few=raiding({...west,state:{...west.state,groups:west.state.groups.map(g=>host.slice(1).includes(g.id)?{...g,hex:"140,23"}:g)},recon:seen({...west,recon:undefined},"Eregion",{[host[0]]:there[host[0]]},"36,001-72,000").recon}),men=w=>raidsOf(w).map(x=>x.band);
 const less=men(few),more=men(raiding(west));assert.ok(less.length&&more.length);assert.ok(Math.max(...more)>Math.max(...less),less+" "+more);
 // Where hunger would cost the enemy next to nothing, nobody is risked for it.
 assert.deepEqual(men(raiding(west,{hunger:{policy:"hunger-losses-2026-12-28",permille:3,gone:500}})),[]);
 // An army keeps what it needs to stand against an enemy close to it.
 const alone=place(west,Object.fromEntries(ids("Eregion").slice(1).map(id=>[id,"92,22"]))),close=seen(alone,"Eregion",{[ids(F)[0]]:"72,27"},"36,001-72,000"),free=men(raiding(alone)),kept=men(raiding(close));
 assert.ok(Math.max(...free)>Math.max(0,...kept),free+" "+kept);
});

t("raiders use all the food they carry on the way where their own side's trains come",()=>{
 const far=place(west,Object.fromEntries(ids("Eregion").map(id=>[id,"64,29"]))),x=raidsOf(raiding(far))[0];assert.ok(x);const days=+x.why.match(/(\d+) days' march/)[1];assert.ok(days>17/2&&days<=17,x.why)});
t("scouts go where an enemy force was last seen more than a month ago, stop short of it, and nobody goes where somebody watches",()=>{
 const later=w=>({...w,recon:{...w.recon,cursor:Math.max(w.state.day,w.recon.cursor??0)+60}}),w=later(raiding(west)),scouts=w=>list(w,"Eregion").filter(x=>x.kind==="scout"),x=scouts(w)[0];
 assert.deepEqual(scouts(raiding(west)),[]);assert.deepEqual(list(later(west),"Eregion").filter(x=>x.kind==="scout"),[]);assert.ok(x);assert.equal(x.band,20);assert.match(x.why,/last seen 60 days ago/);
 const off=Math.min(...cells.map(h=>C.distance(h,x.to)));assert.ok(off>=3&&off<=6,String(off));
 const next=G.approve(w,x,names).next,g=next.state.groups.find(g=>/-scout-1$/.test(g.id));assert.equal(S.raiders(next.state,g),20);assert.equal(g.light,true);assert.ok(!scouts(next).some(y=>y.looks===x.looks))});

t("raiders left without a task go back into their army, or on their way to it",()=>{
 const w=raiding(west),sent=G.approve(w,raidsOf(w)[0],names).next,band=sent.state.groups.find(g=>/-raid-1$/.test(g.id)).id,free=C.release(sent,[band]).next,row=w=>list(w,"Eregion").find(x=>x.kind==="rejoin");
 // The enemy it was sent against is gone, so there is nothing to raid any more.
 const calm={...free,recon:{...free.recon,intel:{}}},x=row(calm);assert.ok(x&&x.ids.includes(band));const next=G.approve(calm,x,names).next;assert.ok(!next.state.groups.some(g=>g.id===band));
 const away=place(calm,{[band]:"66,28"}),y=row(away);assert.ok(y&&!y.into&&y.ids.includes(band)&&y.to!=="66,28");assert.ok(!row(sent))});

t("the road is cut before a stand is made that would probably be lost; only allies close by count as help",()=>{
 const x=list(front,"Eregion"),cut=x.find(x=>x.kind==="cut");assert.ok(!x.some(x=>x.kind==="defend"&&x.ids.some(id=>cut.ids.includes(id))));
 const allies=hex=>list(place(front,Object.fromEntries(ids("Lindon").map(id=>[id,hex]))),"Eregion").some(x=>x.kind==="cut");
 assert.ok(allies("62,18"),"Lindon's armies are too far off to help");assert.ok(!allies("76,20"),"with Lindon beside it the host can be met")});
t("what nobody has reported changes no suggestion: neither where other enemy armies are, nor what is in the enemy's stores",()=>{
 const plain=w=>JSON.stringify(list(w,"Eregion").map(x=>[x.key,x.ids,x.why])),was=plain(front),[a,b]=ids(F);assert.match(was,/"cut:/);
 assert.equal(plain(place(front,{[a]:"96,17",[b]:"84,18"})),was);
 const full=front.state.sites.filter(d=>d.owner===F).sort((a,b)=>b.stock-a.stock)[0],moved=5e6;assert.ok(full.stock>moved);
 assert.equal(plain({...front,state:{...front.state,sites:front.state.sites.map(d=>d.id===full.id?{...d,stock:d.stock-moved}:d.id==="road-3"?{...d,stock:moved}:d)}}),was)});
// Mordor at war with the Northmen alone, holding some of their towns.
const north=towns=>{let w=opening;for(const r of s.relations.filter(r=>r.kind==="hostile"&&[r.a,r.b].includes(F)))w=E.order(w,{kind:"relation",a:r.a,b:r.b,relation:"neutral",evidence:rule,reason:rule});
 w=E.order(w,{kind:"relation",a:F,b:"Northmen",relation:"hostile",evidence:rule,reason:rule});w=E.order(w,{kind:"forward-depots",policy:"forward-depots-2026-12-23",enabled:true,evidence:rule});
 const one=ids(F)[2];for(const hex of towns){w=place(w,{[one]:hex});w=E.order(w,{kind:"capture-site",group:one,site:w.state.sites.find(d=>d.hex===hex).id,evidence:rule,reason:rule})}return w};
t("a people knows that its own town has fallen though no army of its own saw it, and marches to take it back",()=>{
 const w=north(["146,-34"]),x=list(w,"Northmen").filter(x=>x.to==="146,-34");assert.ok(!Object.keys(w.recon?.intel?.Northmen??{}).length);assert.equal(x.length,1,JSON.stringify(list(w,"Northmen").map(x=>x.title)));
 // How many hold it stays unknown.
 const host=place(w,Object.fromEntries(ids(F).slice(3,9).map(id=>[id,"146,-34"])));assert.deepEqual(list(host,"Northmen").map(x=>[x.key,x.why]),list(w,"Northmen").map(x=>[x.key,x.why]))});
t("an army sent to build a depot on the enemy's open land gets there; any other march still may not stop there",()=>{
 const [id]=ids(F),w=place(north(["141,-10"]),{[id]:"141,-10"}),spot="140,-14",rights={id,hex:spot,name:"Road",transportEvidence:"fixture",evidence:rule};assert.equal(landOf.get(spot),"Northmen");
 const built=P.run(L.sendBuilder(w,rights),{maxMonths:1,allowShort:true}).next;assert.equal(built.state.groups.find(g=>g.id===id).hex,spot);
 const other=C.add(w,{name:"Stand",kind:"reinforce",ids:[id],target:{type:"hex",id:spot},radius:0,autoLoad:true,transportEvidence:"fixture"});assert.match(C.plan(other.state,other.state.groups.find(g=>g.id===id),C.data(other).operations[0]).problem??"",/No permitted route/)});

t("an offensive waits a few days' march from its goal until most of it is up, then goes in",()=>{
 const three=ids(F).slice(0,3),near="84,18",w=open(place(depots(opening,F,chain),{[three[0]]:near,[three[1]]:"96,17",[three[2]]:"96,17",...Object.fromEntries(ids("Eregion").map(id=>[id,"30,26"]))}),F);
 const go=(at,suggested)=>{let v=C.add(place(w,at),{name:"March",kind:"attack",ids:three,target:{type:"hex",id:town},radius:0,autoLoad:true,suggested,transportEvidence:"fixture"});const far=()=>three.map(id=>C.distance(v.state.groups.find(g=>g.id===id).hex,town));v=P.run(v,{maxMonths:1,allowShort:true}).next;return far()};
 const alone=go({},true);assert.ok(alone[0]>=6,alone.join());assert.ok(go({},false)[0]<6);
 const all=go({[three[1]]:near,[three[2]]:near},true);assert.ok(Math.min(...all)<6,all.join())});

t("a town that yields much of the force's food is taken first where the food at hand would not last at the goal",()=>{
 // Three armies have come through on their own, near Ost-in-Edhil; the richer town lies eight hexes further on, and
 // both garrisons are known to be small.
 const three=["007","008","010"].map(k=>"p02b-home-28-"+k),[one,two]=ids("Eregion"),away=[...ids("Eregion").slice(2),...ids("Lindon")],garrison={[one]:town,[two]:"81,11"};
 const w=seen(open(place(opening,{...Object.fromEntries(three.map(id=>[id,"72,29"])),...garrison,...Object.fromEntries(away.map(id=>[id,"13,27"]))}),F),F,garrison,"601-3,000");
 const busy=C.add(w,{name:"Elsewhere",kind:"reinforce",ids:ids(F).filter(id=>!three.includes(id)),target:{type:"hex",id:"128,24"},radius:0,autoLoad:true,transportEvidence:"fixture"}),x=list(busy,F).find(x=>x.kind==="offensive"||x.kind==="road");
 assert.equal(x?.to,"81,11");assert.match(x.why,/Its fields can feed much of the force for the attack on 76,19 afterwards/);
 // Where captured towns yield nothing, the nearer goal comes first.
 const none={...busy,state:{...busy.state,military:{...busy.state.military,captured:{...busy.state.military.captured,permille:0}}}};assert.equal(list(none,F).find(x=>["offensive","road"].includes(x.kind))?.title,"March on "+town)});

t("a hungry army that gets no closer to the depot it was sent to build goes back to food instead of waiting for it",()=>{
 // Some months have gone by with everyone at home; the army then stands empty beside the place it was sent to.
 let now=opening;for(let i=0;i<G.POLICY.stallMonths;i++)now=E.order(now,{kind:"end-month",reason:rule});
 const id=ids(F)[0],spot="112,18",at=place(now,{[id]:"113,18"}),had=at.state.groups.find(g=>g.id===id).stock,store=at.state.sites.find(d=>d.owner===F&&d.capacity-d.stock>=had).id;
 const poor={...at,state:{...at.state,groups:at.state.groups.map(g=>g.id===id?{...g,stock:0}:g),sites:at.state.sites.map(d=>d.id===store?{...d,stock:d.stock+had}:d)}},sent=L.sendBuilder(poor,{id,hex:spot,name:"Supply road",transportEvidence:"fixture",evidence:rule,suggested:true});
 const back=createdTurn=>list({...sent,command:{...sent.command,operations:sent.command.operations.map(o=>({...o,createdTurn}))}},F).some(x=>x.kind==="food"&&x.ids.includes(id));assert.ok(!back(now.state.turn),"just sent");assert.ok(back(0),"waited for its own depot")});
t("a hungry army is not sent to an ally's town where an enemy of its own stands",()=>{
 // Khazad-dûm's army stands in the field without food. First the place it falls back to; then an army at war with it alone stands there.
 const own="Khazad-dûm",id=ids(own)[0],had=armies(own)[0].stock,store=s.sites.find(d=>d.owner===F&&d.capacity-d.stock>=had).id,goTo=w=>list(w,own).find(x=>["food","return"].includes(x.kind)&&x.ids.includes(id))?.to,starve=w=>({...w,state:{...w.state,groups:w.state.groups.map(g=>g.id===id?{...g,stock:0}:g),sites:w.state.sites.map(d=>d.id===store?{...d,stock:d.stock+had}:d)}});
 const bare=starve(place(opening,{[id]:"88,12"})),first=goTo(bare);assert.ok(first);
 const third=ids("Bruinen valley local inhabitants")[0],w=place(bare,{[third]:first}),both=[own,"Bruinen valley local inhabitants"],feud={...w,state:{...w.state,relations:[...w.state.relations.filter(r=>!(both.includes(r.a)&&both.includes(r.b))),{...w.state.relations.find(r=>r.kind==="hostile"),a:both[0],b:both[1]}]}};
 const other=goTo(feud);assert.ok(other,"no other place");assert.notEqual(other,first);assert.equal(goTo(w),first,"a neutral army there is no hindrance")});
t("a second wave does not go on alone",()=>{
 const wave=ids(F).slice(0,2),v=C.add(open(opening,F),{name:"Follow the offensive to "+town,kind:"attack",ids:wave,target:{type:"hex",id:town},radius:0,autoLoad:true,suggested:true,transportEvidence:"fixture"}),both=C.add(v,{name:"March on "+town,kind:"attack",ids:ids(F).slice(2,6),target:{type:"hex",id:town},radius:0,autoLoad:true,suggested:true,transportEvidence:"fixture"});
 const busy=w=>{const x=list(w,F);return x.some(x=>x.ids.some(id=>wave.includes(id)))};assert.ok(busy(v));assert.ok(!busy(both))});
t("where nothing can feed the whole force, as many armies march as can be fed",()=>{
 // Mordor's armies have come to the Northmen's southernmost towns; the next one yields little and the road is long.
 let w=north(["136,2","128,8","141,-10"]);
 w=place(w,Object.fromEntries(ids(F).filter(id=>!/27-00[126]$/.test(id)).map(id=>[id,"141,-10"])));w=depots(w,F,["140,4","134,4"]);
 const x=list(w,F).find(x=>["offensive","road"].includes(x.kind));assert.ok(x,"everyone stands still");assert.match(x.why,/can be fed there/);assert.ok(x.ids.length<total/2,x.ids.length+" of "+total)});
t("a relief army whose town the enemy has reached first gets new orders instead of standing still",()=>{
 const relief=ids("Lindon").slice(0,5),foe=ids(F)[0],w=C.add(open(place(opening,Object.fromEntries(relief.map(id=>[id,"34,26"]))),"Lindon"),{name:"Send help to "+town,kind:"reinforce",ids:relief,target:{type:"hex",id:town},radius:0,autoLoad:true,suggested:true,transportEvidence:"fixture"});
 assert.ok(!list(w,"Lindon").some(x=>x.ids.some(id=>relief.includes(id))));
 const lost=place(w,{[foe]:town,...Object.fromEntries(ids("Eregion").map(id=>[id,"81,11"]))});assert.ok(list(lost,"Lindon").some(x=>x.ids.some(id=>relief.includes(id))),JSON.stringify(list(lost,"Lindon").map(x=>x.title)))});
t("a request for peace comes before new attacks, but once skipped it no longer holds them back",()=>{
 root.EVSEnvoys={POLICY:{skipMonths:6},room:()=>3,build:(w,f)=>f===F?[{kind:"talk",request:"truce",b:"Eregion",foe:"Eregion",key:"talk:truce:Eregion",title:"Ask Eregion for peace",why:"fixture",ids:[],passage:[]}]:[]};
 try{const now=G.hand(place(opening,{}),F,true),go=w=>list(w,F).filter(x=>["offensive","road","gather"].includes(x.kind)).length,x=list(now,F).find(x=>x.kind==="talk");assert.ok(x);assert.equal(go(now),0);assert.ok(go(G.skip(now,x))>0)}finally{delete root.EVSEnvoys}});
t("troops that hold a place against an enemy close by are not called away to a gathering, to be sent back a month later",()=>{
 // Three armies hold a depot in the west against a Lindon force beside it; everyone else stands ready at another one further on.
 const hold=["007","008","010"].map(k=>"p02b-home-28-"+k),rest=ids(F).filter(id=>!hold.includes(id)),foe=ids("Lindon")[0],away=[...ids("Lindon").slice(1),...ids("Eregion")];
 const w=seen(open(place(depots(opening,F,["95,20","88,24"]),{...Object.fromEntries(hold.map(id=>[id,"95,20"])),...Object.fromEntries(rest.map(id=>[id,"88,24"])),...Object.fromEntries(away.map(id=>[id,"13,27"])),[foe]:"99,20"}),F),F,{[foe]:"99,20"},"3,001-12,000");
 const rows=list(w,F),taken=rows.filter(x=>["gather","offensive","road","wave"].includes(x.kind)).flatMap(x=>x.ids);
 assert.ok(hold.some(id=>!taken.includes(id)),rows.map(x=>x.title).join())});
t("once a depot stands, one of the armies that built it is guard enough and the others join the main force",()=>{
 // Four armies have built a depot on the way; everyone else has just taken the town beyond it.
 const crew=["004","007","009","008"].map(k=>"p02b-home-28-"+k),rest=ids(F).filter(id=>!crew.includes(id)),spot="95,20";
 let w=open(place(opening,{...Object.fromEntries(crew.map(id=>[id,spot])),...Object.fromEntries(rest.map(id=>[id,"88,24"]))}),F);
 w=C.add(w,{name:"Supply depot for "+town,kind:"reinforce",ids:crew,target:{type:"hex",id:spot},radius:0,autoLoad:true,suggested:true,transportEvidence:"fixture"});const data=C.data(w);
 w=depots({...w,command:{...data,operations:data.operations.map(o=>({...o,base:true}))}},F,[spot,"88,24"]);
 const used=list(w,F).filter(x=>["gather","offensive","road","wave"].includes(x.kind)).flatMap(x=>x.ids).filter(id=>crew.includes(id));
 assert.equal(used.length,crew.length-1,list(w,F).map(x=>x.title+": "+x.ids).join("\n"))});
t("depots close together share one guard, those further along the road keep their own",()=>{
 // Three depots within three hexes of each other and one far behind. The main force is beside the three.
 const crew=["004","007","009","008"].map(k=>"p02b-home-28-"+k),spots=["95,20","97,20","95,22","107,22"],rest=ids(F).filter(id=>!crew.includes(id));assert.ok(spots.slice(0,3).every(a=>spots.slice(0,3).every(b=>C.distance(a,b)<=3)));
 let w=open(place(opening,{...Object.fromEntries(crew.map((id,i)=>[id,spots[i]])),...Object.fromEntries(rest.map(id=>[id,"95,21"]))}),F);
 for(const [i,id] of crew.entries())w=C.add(w,{name:"Supply depot "+i+" for "+town,kind:"reinforce",ids:[id],target:{type:"hex",id:spots[i]},radius:0,autoLoad:true,suggested:true,transportEvidence:"fixture"});
 const data=C.data(w);w=depots({...w,command:{...data,operations:data.operations.map(o=>({...o,base:true}))}},F,[...spots,"95,21"]);
 const used=list(w,F).filter(x=>["gather","offensive","road","wave"].includes(x.kind)).flatMap(x=>x.ids).filter(id=>crew.includes(id));
 assert.equal(used.length,2,list(w,F).map(x=>x.title+": "+x.ids).join("\n"));assert.ok(!used.includes(crew[3]))});
t("a supply road has no depot without which the army would be fed just as well",()=>{
 // Eleven armies on the way through the lands of peoples who let Mordor pass: two depots do, where four were asked for before.
 const from="98,15",to="92,10",some=ids(F).slice(0,11),rights=["Druedain","Hostile Mountain Men","Fangorn Ents","Longbeard Dwarves","Men of Minhiriath and Enedwaith","Native Eriador Men","Calenardhon allies","Western Ephel Dúath","Native Men of the Southern Westlands","Dunlending ancestors"];
 const calm=place({...opening,state:{...s,relations:[...s.relations.filter(r=>!(["Lindon","Eregion"].some(f=>[r.a,r.b].includes(f))&&[r.a,r.b].includes("Native Eriador Men"))),...["Lindon","Eregion"].map(a=>({...s.relations[0],a,b:"Native Eriador Men",kind:"allied"}))]}},Object.fromEntries(some.map(id=>[id,from])));
 const granted={...calm.state,permissions:[...calm.state.permissions,...rights.map(owner=>({...calm.state.permissions[0],actor:F,owner,transit:true,supply:true}))]},road=L.supplyRoad(calm,some,to,{way:S.route(granted,F,from,to),from,rights}),hexes=road.depots.map(d=>d.hex);
 assert.equal(road.short,0);assert.equal(road.outlook.months,L.OUTLOOK_MONTHS);assert.equal(hexes.length,2,hexes.join(" "))});
t("a road goes on from the depots built on a neighbour's land, not from the start again",()=>{
 // The first depot toward Ost-in-Edhil stands in the Southern Westlands, whose people let Mordor through.
 const keeper=landOf.get("105,22"),calm={...hub,state:{...hub.state,relations:hub.state.relations.map(r=>[r.a,r.b].includes("Khazad-dûm")&&[r.a,r.b].includes(F)?{...r,kind:"neutral"}:r)}},built=depots(calm,keeper,["105,22"]),w={...built,state:{...built.state,permissions:[...built.state.permissions,{...built.state.permissions[0],actor:F,owner:keeper,transit:true,supply:true}]}},x=list(w,F).find(x=>x.kind==="road");assert.ok(x,list(w,F).map(x=>x.title).join()); // With only the places of its own and its allies to set out from, every new depot would lie behind that one.
 assert.ok(x.bases.some(b=>C.distance(b.hex,town)<C.distance("105,22",town)),x.bases.map(b=>b.hex).join())});
// So many armies of Mordor at a well-stocked depot on a neighbour's land near Khazad-dûm, 79 days from home, the rest in a town of theirs.
const atFront=(n,at={})=>{const spot="98,15",all=ids(F),w=depots(open(place(opening,{...Object.fromEntries(all.map((id,i)=>[id,i<n?spot:"126,13"])),...at}),F),landOf.get(spot),[spot]);let want=9e6;const sites=w.state.sites.map(d=>{if(d.hex===spot||d.owner!==F)return d;const x=Math.min(want,Math.floor(d.stock/2));want-=x;return {...d,stock:d.stock-x}}).map(d=>d.hex===spot?{...d,stock:9e6-want}:d),v={...w,state:{...w.state,sites}};return Object.keys(at).length?seen(v,F,at,"more than 36,000"):v};
t("a large, well-fed force near the front waits there, and the next offensive gathers around it",()=>{
 const x=list(atFront(5),F).find(x=>x.kind==="gather");assert.equal(x?.to,"98,15");assert.ok(!x.ids.some(id=>ids(F).slice(0,5).includes(id)));
 // The enemy is too strong for an attack: nobody is sent home but the guards the towns need, since every army is at the front.
 const strong=Object.fromEntries(["Lindon","Eregion","Khazad-dûm"].flatMap(ids).map((id,i)=>[id,i%2?"92,8":"82,11"])),l=list(atFront(ids(F).length,strong),F),home=l.filter(x=>x.kind==="return").flatMap(x=>x.ids);
 assert.ok(!l.some(x=>x.kind==="offensive"));assert.ok(home.length>=1&&home.length<=3,l.map(x=>x.title+": "+x.ids).join("\n"));assert.match(l.find(x=>x.kind==="return").why,/guard the towns at home/)});
t("a builder who does not get on holds up nobody, and the road goes on with a depot closer by",()=>{
 // All of Mordor's armies stand at home, two months after the war began. The first depot of the road has a builder.
 let old={...hub,state:{...hub.state,relations:hub.state.relations.map(r=>[r.a,r.b].includes("Khazad-dûm")&&[r.a,r.b].includes(F)?{...r,kind:"neutral"}:r)}};for(let i=0;i<2;i++)old=P.run(old,{maxMonths:1,allowShort:true,idleMonth:true}).next;assert.equal(old.state.turn,2);
 const road=list(old,F).find(x=>x.kind==="road"),b=road.bases[0],at=old.state.groups.find(g=>g.id===b.id).hex,laid=since=>{const w=G.approve(old,road,names).next,d=C.data(w);return {...w,command:{...d,operations:d.operations.map(o=>o.base?{...o,createdTurn:since}:o)}}};
 const next=w=>list(w,F).filter(x=>["road","offensive","gather"].includes(x.kind));
 assert.deepEqual(next(laid(2)),[]);const x=next(laid(0))[0];assert.ok(x);assert.ok(x.kind!=="road"||C.distance(x.bases[0].hex,at)<C.distance(b.hex,at))});
t("troops who wait near the front are called back when an enemy comes near a town of their own",()=>{
 const x=list(atFront(12,Object.fromEntries(ids("Lindon").slice(0,3).map(id=>[id,"124,12"]))),F).find(x=>x.kind==="defend");assert.equal(x?.to,"126,13");assert.equal(x.ids.filter(id=>ids(F).slice(0,12).includes(id)).length,12)});
t("a people that goes to an ally's help keeps a garrison in its chief fortress and does not follow month by month until nobody is left",()=>{
 const f="Lindon",haven="30,26",kinds=new Map(s.roster.cohorts.map(c=>[c.id,c.domain])),men=new Map(ids(f).map(id=>[id,s.roster.lots.filter(l=>l.place==="group:"+id&&l.status==="ready"&&kinds.get(l.cohortId)==="personnel").reduce((n,l)=>n+l.quantity,0)])),total=[...men.values()].reduce((a,b)=>a+b,0),gone=new Set();let w=opening;
 for(let i=0;i<5;i++){const x=list(w,f).find(x=>x.kind==="support");if(!x)break;for(const id of x.ids)gone.add(id);w=G.approve(w,x,names).next}
 assert.ok(gone.size);assert.ok(armies(f).some(g=>g.hex===haven&&!gone.has(g.id)),"a garrison stays");
 const left=[...men].filter(([id])=>!gone.has(id)).reduce((n,x)=>n+x[1],0);assert.ok(left>=total*.1&&left<=total*.25,left+" of "+total)});
t("an enemy stronger than a part of a force meets the whole of it at one place, not one part after another",()=>{
 // Armies of Mordor at two depots a fortnight apart, the rest at home; Lindon's come close to the weaker one.
 const near="88,24",main="95,20",all=ids(F),lindon=ids("Lindon"),west=[...lindon,...ids("Eregion")],stand=(few,many,foe)=>{const at={...Object.fromEntries(all.map((id,i)=>[id,i<few?near:i<few+many?main:"126,13"])),...Object.fromEntries(west.map((id,i)=>[id,i<3?foe:"13,27"]))};
  return list(seen(open(place(depots(opening,F,[near,main]),at),F),F,Object.fromEntries(west.slice(0,3).map(id=>[id,foe])),"3,001-12,000"),F)};
 // The enemy is there before any help: the part falls back on the main force and nobody marches to the place it leaves.
 for(const many of [3,5]){const l=stand(2,many,"84,25"),text=l.map(x=>x.title+": "+x.ids).join("\n"),back=l.find(x=>x.kind==="withdraw");
  assert.equal(back?.to,main,text);assert.deepEqual(back.ids,all.slice(0,2));assert.ok(l.filter(x=>x.kind==="defend").every(x=>x.to===main),text)}
 // Further off, those who are near come to where most already stand.
 const l=stand(2,3,"84,22").filter(x=>x.kind==="defend");assert.deepEqual([...new Set(l.map(x=>x.to))],[main]);assert.ok(l[0].ids.includes(all[0]))});
t("where no place can feed everyone, as many gather as it can feed, if they are enough",()=>{
 // Two of Lindon's armies near the goal are too many for either camp of Mordor alone; no place feeds more than thirteen armies.
 const few=n=>{const r={...root,EVSLogistics:{...L,outlook:(w,ids,...x)=>{const y=L.outlook(w,ids,...x);return ids.length>n?{...y,months:0}:y}}};new Function("globalThis",fs.readFileSync(path.join(__dirname,"suggest.js"),"utf8"))(r);return w=>r.EVSSuggest.list(r.EVSSuggest.hand(w,F,true),names,{all:true}).filter(x=>x.faction===F)};
 const all=ids(F),A="88,24",B="95,20",foe={[ids("Lindon")[0]]:"91,12",[ids("Lindon")[1]]:"92,12"},far=[...ids("Lindon").slice(2),...ids("Eregion")];
 const w=seen(open(place(depots(opening,F,[A,B]),{...Object.fromEntries(all.map((id,i)=>[id,i<8?A:B])),...Object.fromEntries(far.map(id=>[id,"13,27"])),...foe}),F),F,foe,"3,001-12,000");
 const some=few(13)(w).find(x=>x.kind==="gather"),everyone=few(99)(w).find(x=>x.kind==="gather");assert.equal(some?.to,B);assert.equal(everyone?.to,B);
 assert.ok(some.ids.length<everyone.ids.length&&all.length-8+some.ids.length<=13);assert.ok(!few(6)(w).some(x=>x.kind==="gather"),"too few to win")});
console.log(n+" concentration checks passed");
