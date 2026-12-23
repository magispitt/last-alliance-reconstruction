/* EVS suggested orders: any faction the referee hands over proposes a few moves each month. Nothing here orders
   anything by itself: every suggestion is applied only when approved, through the same orders a player gives.
   What a faction may use: its own and its allies' forces, the map, places, wars and rights everyone knows, and its
   own reconnaissance reports. It never reads the position or strength of a formation it has no report on. */
(function(root){
"use strict";
const E=root.EVS,C=root.EVSCommand,L=root.EVSLogistics,P=root.EVSPlay,O=root.EVSOrders,S=()=>E.context().S,R=()=>E.module("./reconnaissance.cjs");
// Gameplay parameters of the adviser (not historical claims).
const HUNGRY=" If the food runs out on the way, the march goes on hungry and more soldiers drop out.";
const POLICY=Object.freeze({
 limit:4,             // suggestions shown at once for each faction
 odds:1.5,            // attack at this advantage in strength, fall back at this disadvantage
 threatHexes:8,       // a reported enemy this close to a settlement threatens it
 reportDays:30,       // older reports are ignored
 memoryDays:360,      // ... except when choosing where to march: a garrison seen this long ago still counts
 realmShare:1/2,      // no offensive into a realm whose land yields more than twice as much as the faction's own
 homeShare:1/3,       // share of ready troops that stays out of an offensive
 maxArmies:8,         // armies in one offensive ...
 mostArmies:16,       // ... or up to this many where the enemy is known to need them
 battleDays:720,      // those who fought about a goal this recently are expected to defend it again
 gatherMonths:3,      // forces gather only where they can be fed for this long
 foodDays:15,         // an army with less food than this and no depot falls back
 supportHexes:20,     // an ally this much closer to the enemy gets help sent
 supportMonths:6,     // ... if the help can be fed there for this long
 defendDays:120,      // troops further away than this are not sent to a threatened settlement
 stallMonths:2,       // an offensive that has not moved for this long is stuck
 loneTrials:3,        // one-army trials worked out for a faction in one month
 trials:1,            // whole-force trials worked out for a faction in one month
 trialMonths:6,       // ... and how long a goal that could not be reached is remembered
 scoutShare:1/4,      // against an enemy nobody has seen, an offensive takes at least this share of the ready troops
 together:2/3,        // share of the force that has to arrive fed and together
 probeMonths:12,      // an offensive is tried out for up to this long before it is suggested
 aboutHexes:4,        // an enemy seen this close to a goal counts as defending it
 battleHexes:4,       // an enemy this close to a battle just fought is the one who fought it
 fledDays:90,         // an enemy driven off this recently ...
 fledHexes:12,        // ... within this distance of a goal may be there too
 strikeHexes:8        // ... until it is this close to its goal
});
const by=(a,id)=>a.find(x=>x.id===id),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),fmt=n=>Math.round(n).toLocaleString("en-US");
// Reported sizes are bands, so their middle is given in round numbers.
const rough=n=>{const k=n>=1e4?1000:n>=1000?100:10;return Math.round(n/k)*k};
const rel=(s,a,b)=>a===b?"allied":s.relations.find(r=>r.a===a&&r.b===b||r.a===b&&r.b===a)?.kind??"neutral";
const TEAMS="Referee: engines and other hardware move broken down with the army's own draught teams and crews";
const handed=w=>w?.command?.advice?.factions??[];
// Any faction with an army can be handed over, one or several at a time.
const offered=w=>w.state.factions.filter(f=>w.state.groups.some(g=>g.owner===f));
function hand(w,faction,on){const fs=[faction].flat(),can=offered(w);if(on)for(const f of fs)if(!can.includes(f))throw Error(f+" has no armies to give orders to");return C.setAdvice(w,a=>{a.factions=a.factions.filter(f=>!fs.includes(f));if(on)a.factions.push(...fs)})}
function skip(w,x){const key=x.faction+"|"+x.key;return C.setAdvice(w,a=>{if(!a.skipped.some(x=>x.key===key))a.skipped.push({key,turn:w.state.turn,...(x.kind==="talk"?{until:w.state.turn+root.EVSEnvoys.POLICY.skipMonths}:{})})})}
const sizeOf=x=>R().sizeOf(x);
// Strength, not head count, decides battles: a counter's worth in Lost Battles over the men it stands for, with an
// ordinary foot soldier as 1 (veterans 2 2/3, levies 1/3, riders twice that). Others, such as crews, count nothing.
// Said only where quality makes a real difference.
function manForMan(st,f,start=", because "){const k=(f.might/f.people)/(st.might/st.ready);if(!(k>0)||!Number.isFinite(k)||k<1.5&&k>2/3)return "";
 const more=k>1?k:1/k,times=more>=9.5?"ten or more":more>=5.5?String(Math.round(more)):["one and a half","two","two and a half","three","three and a half","four","four and a half","five"][Math.max(0,Math.round(more*2)-3)];
 return start+(k>1?"one of the enemy's soldiers is worth about "+times+" of these":"one of these soldiers is worth about "+times+" of the enemy's")}
const unitWorth=new Map();function worth(code){if(!code)return 0;let v=unitWorth.get(code);if(v===undefined){try{v=E.module("./native_core.cjs").value({code})/E.module("./campaign_commitment.cjs").nominal(code,1)*500/3}catch{v=0}if(!Number.isFinite(v))v=0;unitWorth.set(code,v)}return v}
const fights=c=>c?.domain==="personnel"&&c.kind==="ordinary"&&!c.roleStockId?worth(c.code):0;
// What everyone knows of a people: how much its soldiers are worth, man for man, over its whole establishment.
const repute=new WeakMap();
function reputation(s,people){let m=repute.get(s.genesis);if(!m){m=new Map();for(const c of s.roster.cohorts)if(c.domain==="personnel"){const x=m.get(c.faction)??{n:0,v:0};x.n+=c.quantity;x.v+=c.quantity*fights(c);m.set(c.faction,x)}repute.set(s.genesis,m)}
 const x=m.get(people);return x?.v?x.v/x.n:1}
// A counted enemy has its troop types listed too.
const counted=x=>sum(x.roster??[],l=>l.quantity*worth(/ ([VAL][A-Z]{2})$/.exec(l.name)?.[1]));
const cap=t=>t[0].toUpperCase()+t.slice(1);
const odds=r=>r>=2?"The odds are strongly in its favour":r>=1.25?"The odds are in its favour":r>=.8?"The odds are about even":r>=.5?"The odds are against it":"The odds are strongly against it";
// Enemies as the faction knows them, one entry per owner and reported place. A size band already covers every
// formation of that owner in the hex, so bands are not added up; exact counts are.
// lost: also those last seen where its own or allied troops stand now. They are gone from there, but not far.
function enemies(w,faction,days=POLICY.reportDays,lost=false){
 const s=w.state,out=new Map(),stand=new Set(s.groups.filter(g=>rel(s,faction,g.owner)==="allied"&&S().present(s,g)).map(g=>g.hex));
 for(const x of R().reports(w,faction)){if(rel(s,faction,x.owner)!=="hostile"||x.ageDays>days||!by(s.groups,x.id))continue; // merged or destroyed since

  const hex=x.where.hex??x.where.estimate??x.where.near,k=x.owner+"|"+hex;if(stand.has(hex)!==lost)continue; // its own or allied troops stand there now, so the report is out of date
  const e=out.get(k)??{owner:x.owner,hex,exact:!!x.where.hex,ids:[],age:Infinity,band:0,counted:0,might:0};
  e.ids.push(x.id);if(x.ageDays<e.age){e.age=x.ageDays;e.lead=x.id}if(Number.isSafeInteger(x.people)){e.counted+=x.people;e.might+=counted(x)}else e.band=Math.max(e.band,sizeOf(x));out.set(k,e)}
 return [...out.values()].map(e=>{const known=e.counted>=e.band&&e.might>0;return {...e,people:Math.max(e.band,e.counted),might:known?e.might:Math.max(e.band,e.counted)*reputation(s,e.owner)}}).sort((a,b)=>b.people-a.people||a.hex.localeCompare(b.hex));
}
// The enemies it or an ally met in the last battle about a place. Whoever fought there knows who stood on the other
// side, and most of the wounded and scattered will be back. A skirmish counts only the soldiers who took part.
function met(s,faction,hex){
 const day=s.turn*s.rules.monthDays;
 for(let i=s.events.length-1;i>=0;i--){const v=s.events[i].kind==="battle"&&s.events[i].request?.reservation;if(!v||!v.location||day-v.day>POLICY.battleDays||C.distance(v.location,hex)>POLICY.aboutHexes)continue;
  const rows=v.commitments.map(c=>{const [owner,,code]=JSON.parse(c.stockId);return {owner,side:c.side,n:c.quantity,might:c.quantity*worth(code)}}),ours=rows.find(r=>rel(s,faction,r.owner)==="allied");if(!ours)continue;
  const foes=rows.filter(r=>r.side!==ours.side&&rel(s,faction,r.owner)==="hostile"),people=sum(foes,r=>r.n);if(people)return {people,might:sum(foes,r=>r.might)||sum(foes,r=>r.n*reputation(s,r.owner)),age:Math.max(0,day-v.day)}}
 return null}
// Straight after a battle both sides know how the other fared: a beaten army's scattered and wounded men are no threat
// until they rejoin, whatever size it was reported at before.
function afterBattle(s,faction,foes){
 const day=s.turn*s.rules.monthDays,left=new Map();
 for(let i=s.events.length-1;i>=0;i--){const b=s.events[i].kind==="settle"&&s.events[i].settlement;if(!b)continue;if(day-b.day>POLICY.reportDays)break;
  const rows=b.stocks.filter(x=>x.domain==="personnel").map(x=>{const [owner,,code]=JSON.parse(x.stockId);return {owner,side:x.side,n:x.counts.ready,might:x.counts.ready*worth(code)}}),ours=rows.find(x=>rel(s,faction,x.owner)==="allied");if(!ours)continue;
  for(const x of rows)if(x.side!==ours.side){const k=x.owner+"|"+b.location;if(!left.has(k))left.set(k,{owner:x.owner,at:b.location,id:b.battleId,n:0,might:0});const y=left.get(k);if(y.id===b.battleId){y.n+=x.n;y.might+=x.might}}}
 return left.size?foes.map(f=>{const y=[...left.values()].find(y=>y.owner===f.owner&&C.distance(y.at,f.hex)<=POLICY.battleHexes);return y&&y.might<f.might?{...f,people:Math.min(f.people,y.n),might:y.might}:f}):foes}
const GATHER="Gather for ";
function forces(w,faction){
 const s=w.state,cohorts=new Map(s.roster.cohorts.map(c=>[c.id,c])),ready=new Map(),might=new Map(),hard=new Set();
 for(const l of s.roster.lots){if(!l.place?.startsWith("group:"))continue;const id=l.place.slice(6),c=cohorts.get(l.cohortId);
  if(c?.domain==="personnel"&&l.status==="ready"){ready.set(id,(ready.get(id)??0)+l.quantity);might.set(id,(might.get(id)??0)+l.quantity*fights(c))}
  if(c?.domain==="hardware"&&!["inactive","dead","destroyed","missing","unassessed"].includes(l.status))hard.add(id)}
 const ops=new Map();for(const o of C.data(w).operations)if(!o.paused&&o.kind!=="mobilize")for(const m of o.members)ops.set(m.id,o);
 // A contact or a reserved battle is the battle desk's business.
 const held=new Set([...S().contacts(s).flatMap(c=>c.groups),...s.engagements.filter(e=>e.status==="reserved").flatMap(e=>e.groups)]);
 return s.groups.filter(g=>g.owner===faction&&!held.has(g.id)&&S().demand(s,g)>0&&(ready.get(g.id)??0)>0).map(g=>({id:g.id,hex:g.hex,g,ready:ready.get(g.id),might:might.get(g.id),hard:hard.has(g.id),op:ops.get(g.id)??null}));
}
// An attack that has stopped moving, for lack of food on the way or because the enemy can't be caught: its armies may
// be given another goal.
function stuck(s,a){return a.op?.kind==="attack"&&s.turn-a.op.createdTurn>=POLICY.stallMonths&&!lately(s,a)}
// Has this army marched in the last few months?
function lately(s,a){
 for(let i=s.events.length-1;i>=0&&s.events[i].turn>=s.turn-POLICY.stallMonths;i--)if(s.events[i].kind==="march"&&s.events[i].group===a.id&&s.events[i].traversed?.length)return true;return false}
const stacks=list=>{const m=new Map();for(const a of list){const x=m.get(a.hex)??{hex:a.hex,armies:[],ready:0,might:0};x.armies.push(a);x.ready+=a.ready;x.might+=a.might;m.set(a.hex,x)}return [...m.values()].sort((a,b)=>b.ready-a.ready||a.hex.localeCompare(b.hex))};
// Rights a march there would need, and the state with them granted (never committed).
function way(s,faction,from,to){
 const passage=O.passageOwners(s,faction,from,to),granted={...s,permissions:[...s.permissions.filter(p=>!(p.actor===faction&&passage.includes(p.owner))),...passage.map(o=>({...s.permissions.find(p=>p.actor===faction&&p.owner===o),actor:faction,owner:o,transit:true,supply:true}))]};
 const open=S().route(s,faction,from,to);if(open?.edges)return {passage:[],route:open};
 const r=S().route(granted,faction,from,to);return r?.edges?{passage,route:r}:null;
}
function draft(w,x){
 let cur=w;for(const owner of x.passage??[]){const prior=cur.state.permissions.find(p=>p.actor===x.faction&&p.owner===owner);
  cur=E.order(cur,{kind:"permission",reason:"Suggested orders: passage",actor:x.faction,owner,transit:true,supply:true,...(prior?.construction?{construction:true}:{}),evidence:"Referee approved "+x.faction+"'s suggested march to "+x.to+" (ruling, not a negotiated agreement)"})}
 if(x.kind==="take")return E.order(cur,x.order);
 const freed=C.release(cur,x.ids);cur=freed.next;for(const n of L.data(cur).networks??[])if(freed.changed.includes(n.operation))cur=L.cancelNetwork(cur,n.id);
 if(x.kind==="halt")return cur;
 const attack=["attack","offensive"].includes(x.kind),rest=x.ids.filter(id=>!x.base?.ids.includes(id));
 if(rest.length)cur=C.add(cur,{name:x.name,kind:attack?"attack":x.kind==="withdraw"?"withdraw":"reinforce",ids:rest,target:x.target?{type:"group",id:x.target}:{type:"hex",id:x.to},radius:0,autoLoad:true,suggested:true,anywhere:!!x.target,hungry:x.kind==="withdraw"||x.kind==="food",finiteMarch:!attack&&x.kind!=="withdraw",transportEvidence:x.hard?TEAMS:undefined});
 // One army builds the depot that keeps the others fed. The logistics planner starts the work when it gets there.
 if(x.base)cur=L.sendBuilder(cur,{id:x.base.ids[0],hex:x.base.hex,suggested:true,name:"Supply depot for "+x.name.replace(/^March on /,""),transportEvidence:x.hard?TEAMS:undefined,evidence:"Referee approved "+x.faction+"'s suggested supply depot (ruling, not a negotiated agreement)"});
 return L.configure(cur,{enabled:true,build:true,infrastructureFirst:true,holdDeficit:true,fairRations:true,stagger:true});
}
// The world a march is tried out in: nobody has other orders, and peoples at peace whose land and depots the march does
// not use are left out, since their armies neither help nor hinder it and would take most of the time.
function trialWorld(w,x){
 const cur=C.release(w,C.data(w).operations.flatMap(o=>o.members.map(m=>m.id))).next,s=cur.state,rights=new Set([...x.passage??[],...s.permissions.filter(p=>p.actor===x.faction&&(p.transit||p.supply)).map(p=>p.owner)]),away=new Set(s.groups.filter(g=>g.owner!==x.faction&&!rights.has(g.owner)&&rel(s,x.faction,g.owner)==="neutral"&&!s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id))).map(g=>g.id));
 return away.size?{...cur,state:{...s,groups:s.groups.filter(g=>!away.has(g.id)),roster:S().freeze({...s.roster,lots:s.roster.lots.filter(l=>!l.place?.startsWith("group:")||!away.has(l.place.slice(6)))})}}:cur}
// Try an offensive with one army: can it be fed all the way to within striking distance? The result is only "gets
// there" or "stalls"; anything the trial meets on the way ends it as "gets there" and is not told to the faction.
const probes=new WeakMap();
function keepsMoving(w,x,lead,budget){
 x={...x,base:undefined};
 const memo=probes.get(w.state.genesis)??new Map();probes.set(w.state.genesis,memo);const k=x.faction+"|"+lead.hex+"|"+x.to,was=memo.get(k);if(was&&w.state.turn-was.turn<(was.ok?POLICY.probeMonths:POLICY.trialMonths)&&w.state.turn>=was.turn)return was.ok;
 if(budget&&budget.lone--<=0)return false; // another month
 let good=false;try{S().lightly(()=>{// Alone: hunger or a held-up order elsewhere says nothing about this march.
  let cur=draft(trialWorld(w,x),{...x,ids:[lead.id]}),last=lead.hex;
  for(let m=0;m<POLICY.probeMonths;m++){const r=P.run(cur,{maxMonths:1,allowShort:true});cur=r.next;const at=by(cur.state.groups,lead.id)?.hex;if(["contact","spotted","arrival"].includes(r.event.kind)||at&&C.distance(at,x.to)<=POLICY.strikeHexes){good=true;break}if(at===last)break;last=at}
 })}catch{good=false}
 memo.set(k,{ok:good,turn:w.state.turn});return good;
}
// The same with the whole force: the armies that get there, all of them if most do. Food that carries one army there may not carry eight: they then turn back one by one,
// and whoever is left meets the enemy alone. Most of the force has to be up with the leaders, and fed, near the goal.
function arrivesTogether(w,x,force,budget){
 const memo=probes.get(w.state.genesis)??new Map();probes.set(w.state.genesis,memo);
 const k="all|"+x.faction+"|"+force[0].hex+"|"+x.to+"|"+force.length+"|"+(x.base?.hex??""),was=memo.get(k);if(was&&w.state.turn-was.turn<POLICY.trialMonths&&w.state.turn>=was.turn)return was.ids;
 if(!budget.left)return [];budget.left--;
 let ids=[];try{S().lightly(()=>{
  let cur=draft(trialWorld(w,x),x),last="";const going=force.filter(a=>!x.base?.ids.includes(a.id));
  for(let m=0;m<POLICY.probeMonths;m++){
   const q=P.run(cur,{maxMonths:1,allowShort:true});cur=q.next;const hungry=new Set(L.projectedRisk(cur,going.map(a=>a.id)).filter(r=>r.gap>0).map(r=>r.id)),at=going.map(a=>({a,hex:by(cur.state.groups,a.id)?.hex})).filter(y=>y.hex),front=Math.min(...at.map(y=>C.distance(y.hex,x.to)));
   const up=at.filter(y=>!hungry.has(y.a.id)&&C.distance(y.hex,x.to)<=front+POLICY.strikeHexes).map(y=>y.a),now=at.map(y=>y.hex).join();
   if(front<=POLICY.strikeHexes||["contact","spotted"].includes(q.event.kind)){ids=(sum(up,a=>a.ready)>=sum(going,a=>a.ready)*POLICY.together?force:up).map(a=>a.id);break}
   if(now===last)break;last=now}
 })}catch{ids=[]}
 memo.set(k,{ids,turn:w.state.turn});return ids;
}
const lasts=o=>o.months>=L.OUTLOOK_MONTHS?"for as long as it stays":"for about "+o.months+(o.months===1?" month":" months");
const IMPOSSIBLE=/No permitted route|Military passage|explicit hostile relationship|no longer exists/i;
const cache=new WeakMap();
// All suggestions for one faction, most pressing first. names: {army(id), place(hex)} for the wording.
function build(w,faction,names){
 const s=w.state,all=forces(w,faction),foes=afterBattle(s,faction,enemies(w,faction)),out=[],used=new Set(),md=s.rules.monthDays;
 // An order no longer possible (a peace closed the way, or its target is gone) binds nobody.
 const dead=new Map();for(const a of all)if(a.op){const p=C.plan(s,a.g,a.op);if(p.problem&&IMPOSSIBLE.test(p.problem)){dead.set(a.id,a.op);a.op=null}}
 // A pursuit ends when the enemy has got away or has not been heard of for a month.
 for(const a of all)if(a.op?.kind==="attack"&&a.op.target.type==="group"&&!foes.some(f=>f.ids.includes(a.op.target.id)&&C.distance(f.hex,a.hex)<=POLICY.threatHexes))a.op=null;
 // An order carried out leaves its army free: it has fallen back, or the place it marched on is taken. An army that
 // built a depot stays by it while an offensive is under way.
 const ours=new Set(s.sites.filter(d=>rel(s,faction,d.owner)==="allied").map(d=>d.hex)),pressing=all.some(a=>a.op?.kind==="attack"&&!(a.op.target.id===a.hex&&ours.has(a.hex)));
 for(const a of all)if(a.op?.target.type==="hex"&&a.op.target.id===a.hex&&(a.op.base?!pressing:a.op.kind!=="attack"||ours.has(a.hex)))a.op=null;
 const near=(a,b)=>C.distance(a,b),free=()=>all.filter(a=>!used.has(a.id)),halted=new Set(all.filter(a=>stuck(s,a)).map(a=>a.id)),idle=()=>free().filter(a=>!a.op||halted.has(a.id));
 const push=x=>{x.faction=faction;x.passage??=[];x.ids??=[];x.hard=all.some(a=>a.hard&&x.ids.includes(a.id));x.name??=x.title;for(const id of x.ids)used.add(id);out.push(x)};
 // Other ready troops of its own and of allies close to a stack: an army is not outnumbered while they are beside it.
 const friends=s.factions.filter(f=>f!==faction&&rel(s,faction,f)==="allied").flatMap(f=>forces(w,f)),beside=hex=>sum([...all,...friends].filter(a=>a.hex!==hex&&near(a.hex,hex)<=2),a=>a.might)+sum(friends.filter(a=>a.hex===hex),a=>a.might);
 const who=a=>a.length===1?names.army(a[0].id):a.length+" armies",people=n=>"about "+fmt(rough(n))+" men",troops=a=>fmt(sum(a,x=>x.ready))+" ready";
 const homes=s.sites.filter(d=>rel(s,faction,d.owner)==="allied"),safe=hex=>!foes.some(f=>near(f.hex,hex)<=2);
 const refuge=(st,ok)=>{let best=null;const need=sum(st.armies,a=>S().demand(s,a.g))*md;
  for(const d of homes.filter(d=>d.hex!==st.hex&&safe(d.hex)&&d.stock+(d.production??0)>=need&&ok(d)).sort((a,b)=>near(a.hex,st.hex)-near(b.hex,st.hex)).slice(0,4)){const r=S().route(s,faction,st.hex,d.hex);if(r?.edges&&(!best||r.cost<best.cost))best={d,cost:r.cost}}return best};
 // Diplomacy first: at most one proposal, and no new offensive while the faction asks for peace.
 const talk=root.EVSEnvoys?.build(w,faction,{foes,names,rough,guard:hex=>sum([...all,...friends].filter(a=>near(a.hex,hex)<=2),a=>a.might)})??[];for(const x of talk)push(x);
 if(!all.length)return out;
 const take=st=>{for(const d of s.sites.filter(d=>d.hex===st.hex&&rel(s,faction,d.owner)==="hostile")){
  const siege=d.fort>0&&!s.sieges.some(z=>z.site===d.id&&z.status==="active"),a=st.armies[0],order=siege?{kind:"siege",group:a.id,site:d.id,siege:"siege-"+(s.events.length+1)+"-"+d.id,reason:"Suggested orders: siege"}:{kind:"capture-site",group:a.id,site:d.id,evidence:"Referee approved "+faction+"'s suggestion: no enemy force holds "+(d.name??d.id),reason:"Suggested orders: capture"};
  try{E.order(w,order)}catch{continue}
  push({kind:"take",key:(siege?"siege:":"capture:")+d.id,ids:st.armies.map(a=>a.id),to:d.hex,order,against:d.owner,title:(siege?"Besiege ":"Take ")+names.place(d.hex),why:who(st.armies)+" ("+troops(st.armies)+") "+(siege?"stand before its walls.":"hold the ground and nobody defends it.")+(S().freedFor(s,faction,d)?" Once taken, it goes back to "+S().freedFor(s,faction,d)+", who held it when the war began.":"")});return true}
  return false};
 // 1. Reported enemies close to an army: attack, or fall back. An undefended enemy settlement it stands in comes first.
 for(const st of stacks(free())){
  const f=foes.find(f=>near(f.hex,st.hex)<=POLICY.threatHexes&&f.people>0);if(!f)continue;
  const seen=f.owner+" "+(f.exact?"at ":"near ")+names.place(f.hex)+", "+people(f.people);
  const engaged=st.armies.every(a=>a.op?.kind==="attack");
  if(f.might<(st.might+beside(st.hex))*POLICY.odds&&take(st))continue;
  const road=way(s,faction,st.hex,f.hex),fed=!!road&&!st.armies.some(a=>dead.get(a.id)?.target.id===f.lead)&&st.armies.every(a=>a.g.stock>=S().demand(s,a.g)*road.route.cost);
  if(fed&&st.might>=f.might*POLICY.odds&&f.age<=R().POLICY.refreshDays){if(engaged)continue;
   push({kind:"attack",key:"attack:"+f.lead+":"+st.hex,ids:st.armies.map(a=>a.id),to:f.hex,target:f.lead,against:f.owner,passage:road.passage,title:"Attack the enemy "+(f.exact?"at ":"near ")+names.place(f.hex),why:who(st.armies)+" ("+troops(st.armies)+") against "+seen+". "+odds(st.might/f.might)+manForMan(st,f)+"."});continue}
  if(f.might>=(st.might+beside(st.hex))*POLICY.odds&&near(f.hex,st.hex)<=4&&!st.armies.every(a=>a.op?.kind==="withdraw")&&!homes.some(d=>d.hex===st.hex&&d.fort>0)){
   const back=refuge(st,d=>near(d.hex,f.hex)>near(st.hex,f.hex));if(back)push({kind:"withdraw",key:"withdraw:"+f.lead+":"+st.hex,ids:st.armies.map(a=>a.id),to:back.d.hex,title:"Fall back to "+names.place(back.d.hex),why:who(st.armies)+" ("+troops(st.armies)+") would be outmatched by "+seen+manForMan(st,f)+". "+back.cost+" days' march."+HUNGRY})}
 }
 // 2. Settlements a reported enemy threatens and nobody near is strong enough to hold.
 const sent=new Set();for(const f of [...foes].sort((a,b)=>b.might-a.might||a.hex.localeCompare(b.hex))){
  const d=homes.filter(d=>d.owner===faction&&near(d.hex,f.hex)<=POLICY.threatHexes).sort((a,b)=>near(a.hex,f.hex)-near(b.hex,f.hex)||(b.production??0)-(a.production??0))[0];if(!d)continue;
  const near2=[...all,...friends].filter(a=>near(a.hex,d.hex)<=2||a.op?.target?.id===d.hex),guard=sum(near2,a=>a.might);if(sent.has(d.hex)||guard>=f.might)continue;
  let gap=f.might-guard;const pick=[];for(const st of stacks(idle().filter(a=>near(a.hex,d.hex)>2)).sort((a,b)=>near(a.hex,d.hex)-near(b.hex,d.hex))){const r=S().route(s,faction,st.hex,d.hex);if(!r?.edges||r.cost>POLICY.defendDays)continue;for(const a of st.armies)if(gap>0){pick.push(a);gap-=a.might}if(gap<=0)break}
  if((guard+sum(pick,a=>a.might))/f.might<.5)continue; // too few to make a stand
  sent.add(d.hex);
  if(pick.length)push({kind:"defend",key:"defend:"+d.id,ids:pick.map(a=>a.id),to:d.hex,title:"Defend "+names.place(d.hex),why:f.owner+" reported "+(f.exact?"at ":"near ")+names.place(f.hex)+", "+people(f.people)+". "+(near2.length?fmt(sum(near2,a=>a.ready))+" ready there now":"No army is there now")+"; send "+who(pick)+" ("+troops(pick)+"). "+odds((guard+sum(pick,a=>a.might))/f.might).replace("The odds","With them there, the odds").replace("its favour","their favour").replace("against it","against them")+manForMan({might:sum(pick,a=>a.might),ready:sum(pick,a=>a.ready)},f)+"."});
 }
 // 3. Enemy settlements an army is standing in: besiege a fortress, take an open one.
 for(const st of stacks(free()))take(st);
 // 4. Hungry armies get a depot built behind them, or go back to food.
 const granted=o=>s.permissions.some(p=>p.actor===faction&&p.owner===o&&p.transit&&p.supply),reach=s.trains?.haulage?Math.floor(s.trains.rangeKm*1000/s.trains.metresPerHex):0;
 const gaps=new Map(L.projectedRisk(w,all.map(a=>a.id)).map(r=>[r.id,r.gap]));
 for(const st of stacks(free().filter(a=>gaps.get(a.id)>0||!a.op&&a.g.stock<S().demand(s,a.g)*POLICY.foodDays&&!homes.some(d=>d.hex===a.hex)&&!S().trainSources(s,a.g).length))){
  // A depot already being built close by will feed them; otherwise one army of several can step back and build it.
  if(reach&&all.some(a=>a.op?.base&&near(a.op.target.id,st.hex)<=reach&&!s.sites.some(d=>d.hex===a.op.target.id)))continue;
  const spare=st.armies.length>1&&st.armies.every(a=>!a.op||a.op.target?.id===st.hex)?st.armies.slice().sort((a,b)=>a.ready-b.ready||a.id.localeCompare(b.id))[0]:null,plan=spare?L.supplyBase(w,st.armies.map(a=>a.id),st.hex):null;
  if(plan){push({kind:"base",key:"base:"+st.hex,ids:[spare.id],to:plan.hex,passage:plan.rights.filter(o=>!granted(o)),base:{hex:plan.hex,owner:plan.owner,ids:[spare.id]},title:"Build a supply depot at "+names.place(plan.hex),name:names.place(st.hex),why:who([spare])+" steps back to build it. Supply trains can then feed the force at "+names.place(st.hex)+" "+lasts(plan.outlook)+". It goes hungry until the depot is ready, about a month."});for(const a of st.armies)used.add(a.id);continue}
  const back=refuge(st,()=>true);if(!back||st.armies.every(a=>a.op?.target?.id===back.d.hex&&a.op.hungry))continue;
  push({kind:"food",key:"food:"+st.hex,ids:st.armies.map(a=>a.id),to:back.d.hex,title:"Fall back to food at "+names.place(back.d.hex),why:who(st.armies)+" will run out of food where "+(st.armies.length>1?"they stand":"it stands")+". "+back.cost+" days' march."+HUNGRY})}
 // An army left on the land of a side that has made peace goes home. It needs that side's leave to cross its land.
 const landOf=new Map(s.hexes.map(h=>[h.id,h.owner]));
 for(const st of stacks(free().filter(a=>!a.op||a.op.kind==="attack"))){
  const owner=landOf.get(st.hex);if(!owner||!s.factions.includes(owner)||rel(s,faction,owner)!=="neutral"||s.permissions.some(p=>p.actor===faction&&p.owner===owner&&p.transit))continue;
  const back=homes.filter(d=>d.owner===faction&&safe(d.hex)).sort((a,b)=>near(a.hex,st.hex)-near(b.hex,st.hex)||a.id.localeCompare(b.id)).slice(0,3).map(d=>({d,way:way(s,faction,st.hex,d.hex)})).find(x=>x.way);if(!back)continue;
  push({kind:"return",key:"leave:"+st.hex,ids:st.armies.map(a=>a.id),to:back.d.hex,passage:back.way.passage,title:"Go home to "+names.place(back.d.hex),why:who(st.armies)+(st.armies.length>1?" stand":" stands")+" on "+owner+"'s land, and the two are not at war. "+back.way.route.cost+" days' march."})}
 // 5. One offensive at a time against the nearest enemy settlement, from the strongest idle stack, leaving a home guard.
 const known=enemies(w,faction,POLICY.memoryDays),fled=enemies(w,faction,POLICY.fledDays,true)
 // Land that was theirs or an ally's when the war began: they defend it before anything else, and always want it back.
 // An outpost taken since, too far gone to save, does not keep everyone else at home.
 const ancestral=new Set((s.genesis.sites??[]).filter(d=>rel(s,faction,d.owner)==="allied").map(d=>d.id));
 if(!all.some(a=>a.op?.kind==="attack"&&!halted.has(a.id))&&!out.some(x=>["attack","withdraw","defend","take"].includes(x.kind)||x.request==="truce")&&!foes.some(f=>homes.some(d=>d.owner===faction&&ancestral.has(d.id)&&near(d.hex,f.hex)<=POLICY.threatHexes&&sum([...all,...friends].filter(a=>near(a.hex,d.hex)<=2),a=>a.might)<f.might))){
  const total=sum(all,a=>a.ready),yields=f=>sum(s.sites.filter(d=>d.owner===f),d=>d.production??0),mine=yields(faction),places=[...new Set(s.sites.filter(d=>rel(s,faction,d.owner)==="hostile"&&(mine>=yields(d.owner)*POLICY.realmShare||ancestral.has(d.id))&&((d.production??0)>0||d.fort>0||d.name)).map(d=>d.hex))];let tried=0;
  // Each stack gets its own few tries, so a large force far away does not use them all up.
  const sets=stacks(free().filter(a=>halted.size?halted.has(a.id):!a.op)),largest=sets[0],budget={left:POLICY.trials,lone:POLICY.loneTrials};
  // While forces are gathering, nobody sets out.
  if(!all.some(a=>a.op?.name?.startsWith(GATHER)))search:for(const st of sets){tried=0;
   // A captured settlement keeps its smallest army as a garrison.
   const here=st.armies.slice().sort((a,b)=>b.ready-a.ready||a.id.localeCompare(b.id));if(here.length>1&&homes.some(d=>d.hex===st.hex)&&!homes.some(d=>d.hex===st.hex&&ancestral.has(d.id)))here.pop();
   const usual=[];{let n=0;for(const a of here)if(usual.length<POLICY.maxArmies&&n+a.ready<=total*(1-POLICY.homeShare)){usual.push(a);n+=a.ready}}
   if(!usual.length)continue;
   const goals=places.filter(h=>h!==st.hex).sort((a,b)=>near(a,st.hex)-near(b,st.hex)||a.localeCompare(b)).slice(0,3).map(hex=>({hex,way:way(s,faction,st.hex,hex)})).filter(x=>x.way).sort((a,b)=>a.way.route.cost-b.way.route.cost);
   for(const goal of goals){
    // Everyone known to be about the place counts, and so does a beaten enemy who has got away and may have gone there.
    const about=[...known.filter(f=>near(f.hex,goal.hex)<=POLICY.aboutHexes),...fled.filter(f=>near(f.hex,goal.hex)<=POLICY.fledHexes)],seen=about.length?{people:sum(about,f=>f.people),might:sum(about,f=>f.might),age:Math.min(...about.map(f=>f.age))}:null,last=met(s,faction,goal.hex),battle=!!last&&last.might>(seen?.might??0),foe=battle?last:seen;
    const force=usual.slice(),short=()=>!!foe&&foe.might*POLICY.odds>sum(force,a=>a.might);let n=sum(force,a=>a.ready);
    const more=list=>{for(const a of list)if(short()&&force.length<POLICY.mostArmies&&!force.includes(a)&&n+a.ready<=total*(1-POLICY.homeShare)){force.push(a);n+=a.ready}};
    more(here);
    // Too few here, but enough with those from elsewhere: bring them together first.
    if(short()){
     if(st!==largest||!homes.some(d=>d.hex===st.hex))continue;
     more(stacks(free().filter(a=>!a.op&&a.hex!==st.hex)).map(x=>({x,r:S().route(s,faction,x.hex,st.hex)})).filter(y=>y.r?.edges&&y.r.cost<=POLICY.defendDays).sort((a,b)=>a.r.cost-b.r.cost).flatMap(y=>y.x.armies));
     if(short())continue;
     const come=force.filter(a=>a.hex!==st.hex),stay=L.outlook(w,force.map(a=>a.id),st.hex);if(stay&&stay.months<POLICY.gatherMonths)continue;
     push({kind:"gather",key:"gather:"+goal.hex+":"+st.hex,ids:come.map(a=>a.id),to:st.hex,title:GATHER+names.place(goal.hex)+" at "+names.place(st.hex),why:who(come)+" ("+troops(come)+") join the "+fmt(sum(force,a=>a.ready)-sum(come,a=>a.ready))+" ready there. "+cap(people(foe.people))+(battle?" fought the last battle there":" were last seen about there")+", more than one of these forces should face alone. Together, "+odds(sum(force,a=>a.might)/foe.might).replace("The odds","the odds").replace("its favour","their favour").replace("against it","against them")+"."});break search}
    // What is left of a force in the field does not go on alone against an enemy nobody has seen.
    if(!foe&&(halted.size||!homes.some(d=>d.hex===st.hex))&&n<total*POLICY.scoutShare)continue;
    if(tried++>=3)break;
    const x={kind:"offensive",key:"offensive:"+goal.hex,faction,ids:force.map(a=>a.id),to:goal.hex,passage:goal.way.passage,days:goal.way.route.cost,name:"Suggested offensive",hard:force.some(a=>a.hard)};
    // Can the force be fed once it is there? If not, its smallest army stops a few hexes short and builds a depot.
    let stay=L.outlook(w,x.ids,goal.hex,{rights:x.passage}),plan=null;
    if(force.length>1&&stay&&stay.months<L.OUTLOOK_MONTHS){plan=L.supplyBase(w,x.ids,goal.hex,{path:goal.way.route.path,rights:x.passage,from:st.hex,minMonths:Math.max(3,stay.months+1)});
     if(plan){x.passage=[...new Set([...x.passage,...plan.rights])].filter(o=>!granted(o));x.base={hex:plan.hex,owner:plan.owner,ids:[force.at(-1).id]}}}
    if(!plan&&s.trains?.enemyLand&&stay&&!stay.months)continue; // nothing could ever feed it there
    if(!keepsMoving(w,x,force[0],budget))continue;
    if(force.length>1){
     // If the food carries only some of them, only those go, provided they are enough by themselves.
     const fed=arrivesTogether(w,x,force,budget);if(!fed.length)continue;
     if(fed.length<force.length){force.splice(0,force.length,...force.filter(a=>fed.includes(a.id)));n=sum(force,a=>a.ready);x.ids=fed;x.hard=force.some(a=>a.hard);if(short()||!foe&&n<total*POLICY.scoutShare)continue;
      if(x.base){plan=null;x.base=undefined;x.passage=goal.way.passage;stay=L.outlook(w,x.ids,goal.hex,{rights:x.passage});if(!stay?.months)continue}}}
    const owner=s.sites.find(d=>d.hex===goal.hex&&rel(s,faction,d.owner)==="hostile").owner;
    x.against=owner;x.title=x.name="March on "+names.place(goal.hex);x.why=who(force)+" ("+troops(force)+") from "+names.place(st.hex)+" against "+owner+". About "+fmt(x.days)+" days' march. "+fmt(total-n)+" troops stay behind. "+(foe?(battle?"In the last battle there, "+Math.round(foe.age/30)+(Math.round(foe.age/30)===1?" month ago: ":" months ago: "):foe.age>POLICY.reportDays?"Last seen about there, "+Math.round(foe.age/30)+(Math.round(foe.age/30)===1?" month ago: ":" months ago: "):"Reported about there: ")+people(foe.people)+". "+odds(sum(force,a=>a.might)/foe.might)+manForMan({might:sum(force,a=>a.might),ready:n},foe)+".":"Nothing is known of its garrison"+manForMan({might:sum(force,a=>a.might),ready:n},{might:reputation(s,owner),people:1},", but ")+".");
    if(plan)x.why+=" "+names.army(x.base.ids[0])+" stops at "+names.place(plan.hex)+" to build a supply depot. Once that is ready, about a month later, the force can be fed "+lasts(plan.outlook)+".";
    else if(stay&&stay.months<L.OUTLOOK_MONTHS)x.why+=stay.months?" The force can be fed there "+lasts(stay)+".":" Warning: nothing can feed the force once it is there. It has only the food it carries, a few weeks at most.";
    if(halted.size)x.why="The present attack can't get any further. "+x.why;
    push(x);break search}
  }
  // Nowhere to go forward: bring the stuck armies home rather than leave them standing there.
  if(halted.size&&!out.some(x=>x.kind!=="talk"))for(const st of stacks(free().filter(a=>halted.has(a.id)&&a.op.target.type==="hex"))){const back=refuge(st,()=>true);if(back)push({kind:"return",key:"return:"+st.hex,ids:st.armies.map(a=>a.id),to:back.d.hex,title:"Bring the offensive home to "+names.place(back.d.hex),why:who(st.armies)+" can't be fed any further forward. "+back.cost+" days' march."})}}
 // Armies left standing in open country with nothing to do go back to a settlement.
 if(!out.some(x=>["attack","offensive","return"].includes(x.kind))&&!pressing)for(const st of stacks(idle().filter(a=>!a.op&&!homes.some(d=>d.hex===a.hex)&&landOf.get(a.hex)!==faction&&!lately(s,a)))){
  const back=refuge(st,()=>true);if(back)push({kind:"return",key:"return:"+st.hex,ids:st.armies.map(a=>a.id),to:back.d.hex,title:"Return to "+names.place(back.d.hex),why:who(st.armies)+(st.armies.length>1?" have":" has")+" nothing left to do there. "+back.cost+" days' march."})}
 // 6. Help for an ally who stands much closer to a common enemy, while the rest stay at home.
 const enemiesOf=f=>s.factions.filter(e=>rel(s,f,e)==="hostile"),mineAtWar=enemiesOf(faction);
 if(mineAtWar.length&&!out.some(x=>["attack","withdraw","defend","offensive"].includes(x.kind))){
  const lands=f=>s.sites.filter(d=>d.owner===f&&((d.production??0)>0||d.fort>0)),gap=(f,es)=>{const a=lands(f),b=es.flatMap(lands);let m=Infinity;for(const x of a)for(const y of b)m=Math.min(m,near(x.hex,y.hex));return m},own=gap(faction,mineAtWar);
  const total=sum(all,a=>a.ready),there=hex=>all.some(a=>near(a.hex,hex)<=2||a.op&&near(a.op.target?.type==="hex"?a.op.target.id:a.hex,hex)<=2);
  const help=[...new Set(friends.map(a=>a.g.owner))].map(f=>({f,es:enemiesOf(f).filter(e=>mineAtWar.includes(e))})).filter(x=>x.es.length&&gap(x.f,x.es)+POLICY.supportHexes<=own);
  if(help.length&&!help.some(x=>lands(x.f).some(d=>there(d.hex))))for(const st of stacks(idle())){
   const force=[];let n=0;for(const a of st.armies)if(n+a.ready<=total*POLICY.homeShare&&force.length<POLICY.maxArmies){force.push(a);n+=a.ready}if(!force.length)continue;
   const goal=help.flatMap(x=>lands(x.f).filter(d=>safe(d.hex)).map(d=>({...x,d}))).sort((a,b)=>near(a.d.hex,st.hex)-near(b.d.hex,st.hex)||a.d.id.localeCompare(b.d.id))[0],to=goal?.d.hex,r=goal&&way(s,faction,st.hex,to);if(!r)break;
   const stay=L.outlook(w,force.map(a=>a.id),to,{rights:r.passage}),x={kind:"support",key:"support:"+to,faction,ids:force.map(a=>a.id),to,passage:r.passage,hard:force.some(a=>a.hard),title:"Send help to "+goal.f+" at "+names.place(to)};x.name=x.title;
   if(!stay||stay.months<POLICY.supportMonths||!keepsMoving(w,x,force[0]))break;
   x.why=who(force)+" ("+troops(force)+") from "+names.place(st.hex)+". "+goal.f+" stands closer to "+goal.es.join(" and ")+". "+r.route.cost+" days' march; "+fmt(total-n)+" troops stay behind. The force can be fed there "+lasts(stay)+".";push(x);break}}
 // Whoever got no better order gives up the impossible one, so that it no longer holds up the campaign.
 for(const o of new Set(free().map(a=>dead.get(a.id)).filter(Boolean))){const armies=free().filter(a=>dead.get(a.id)===o);
  push({kind:"halt",key:"halt:"+o.id,ids:armies.map(a=>a.id),to:armies[0].hex,title:"Give up: "+o.name,why:who(armies)+" can't carry out this order any more: "+(rel(s,faction,landOf.get(o.target.id)??faction)==="hostile"?"there is no way there":"there is no way there without passage, or the target is gone")+". Approving stands "+(armies.length>1?"them":"it")+" down."})}
 return out;
}
// What is already worked out for this position, per faction.
function known(w){const key=JSON.stringify(w.command?.operations??[]);let at=cache.get(w.state);if(!at||at.key!==key||at.recon!==w.recon)cache.set(w.state,at={key,recon:w.recon,rows:new Map()});return at.rows}
function list(w,names,{all=false}={}){
 if(!w||w.state.phase!=="orders")return [];const m=known(w),rows=handed(w).flatMap(f=>{if(!m.has(f))m.set(f,build(w,f,names));return m.get(f)});
 const skipped=new Set((w.command?.advice?.skipped??[]).filter(x=>x.turn===w.state.turn||x.until>w.state.turn).map(x=>x.key));
 const shown=new Map();let room=root.EVSEnvoys?.room(w)??0;
 return all?rows:rows.filter(x=>{if(skipped.has(x.faction+"|"+x.key)||skipped.has(P.droppedKey(x.faction,x.target??x.to)))return false;if(x.kind==="talk")return room-->0;const n=shown.get(x.faction)??0;shown.set(x.faction,n+1);return n<POLICY.limit});
}
// Whether list() is already worked out for this position (it can take several seconds when an offensive is tried out).
const waitingFor=w=>handed(w).filter(f=>!known(w).has(f));
function ready(w){return w.state.phase!=="orders"||!waitingFor(w).length}
// Work out the factions still missing, for about this long; the caller comes back for the rest.
function work(w,names,ms=1500){const end=Date.now()+ms;for(const f of waitingFor(w)){known(w).set(f,build(w,f,names));if(Date.now()>=end)break}}
// Approve: the same orders a player would give. Granting passage is a ruling, so the caller shows it for confirmation.
function approve(w,x,names){
 if(w.actor!==null)throw Error("Switch control to Referee to approve suggested orders");
 if(x.kind==="talk"){const a=root.EVSEnvoys.ask(w,x);return {next:a.next,confirm:true,summary:a.text+"\n"+x.why}}
 const next=draft(w,x),lines=[x.title+": "+(x.ids.map(names.army).join(", ")),x.why,...(x.passage.length?["Grants "+x.faction+" military passage and supplies through "+x.passage.join(", ")+" (referee ruling, not a negotiated agreement)."]:[])];
 if(x.kind==="offensive")lines.push("The march is fed month by month. It stops and waits if food runs short, and Continue stops when an enemy is seen.");
 return {next,confirm:x.passage.length>0,summary:lines.join("\n")};
}
// Approve everything shown, in order. One that no longer fits after the others is left out and named.
function approveAll(w,names,rows=list(w,names)){
 let next=w;const lines=[],left=[],passage=new Map();
 // Answers to proposals come first: an order against a side that has just made peace is left out.
 for(const x of [...rows.filter(x=>x.kind==="talk"),...rows.filter(x=>x.kind!=="talk")]){try{if(x.against&&rel(next.state,x.faction,x.against)!=="hostile")throw Error("now at peace with "+x.against);
  const a=approve(next,x,names);next=a.next;lines.push(x.faction+": "+(x.kind==="talk"?a.summary.split("\n")[0]:x.title+". "+x.why));if(x.passage.length)passage.set(x.faction,new Set([...(passage.get(x.faction)??[]),...x.passage]))}catch(e){left.push(x.faction+": "+x.title+" ("+e.message+")")}}
 for(const [f,os] of passage)lines.push("Grants "+f+" military passage and supplies through "+[...os].join(", ")+" (referee ruling, not a negotiated agreement).");
 if(left.length)lines.push("Left out: "+left.join("; ")+".");return {next,summary:lines.join("\n"),approved:rows.length-left.length};
}
// For Continue: stop at the end of a month in which a suggestion appears that was not there before.
function watcher(w,names){
 if(!handed(w).length)return null;const seen=new Set(list(w,names,{all:true}).map(x=>x.faction+"|"+x.key));
 return cur=>{const fresh=list(cur,names).filter(x=>!seen.has(x.faction+"|"+x.key));for(const x of list(cur,names,{all:true}))seen.add(x.faction+"|"+x.key);return fresh.length?{kind:"suggestion",text:fresh.map(x=>x.faction+" suggests: "+x.title+".").join(" ")}:null};
}
root.EVSSuggest=Object.freeze({POLICY,offered,handed,hand,work,waitingFor,approveAll,skip,enemies,odds,worth,reputation,ready,list,approve,watcher});
})(globalThis);
