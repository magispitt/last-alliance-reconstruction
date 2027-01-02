/* EVS suggested orders: any faction the referee hands over proposes a few moves each month. Nothing here orders
   anything by itself: every suggestion is applied only when approved, through the same orders a player gives.
   What a faction may use: its own and its allies' forces, the map, places, wars and rights everyone knows, and its
   own reconnaissance reports. It never reads the position or strength of a formation it has no report on, unless that
   formation stands before the walls of its fortress. */
(function(root){
"use strict";
const E=root.EVS,C=root.EVSCommand,L=root.EVSLogistics,P=root.EVSPlay,O=root.EVSOrders,S=()=>E.context().S,R=()=>E.module("./reconnaissance.cjs"),D=()=>E.module("./diplomacy.cjs");
// Gameplay parameters of the adviser (not historical claims).
const HUNGRY=" If the food runs out on the way, the march goes on hungry and more soldiers drop out.";
const POLICY=Object.freeze({
 limit:4,             // suggestions shown at once for each faction
 odds:1.5,            // attack at this advantage in strength, fall back at this disadvantage
 threatHexes:8,       // a reported enemy this close to a settlement threatens it
 reportDays:30,       // older reports are ignored
 memoryDays:360,      // ... except when choosing where to march: a garrison seen this long ago still counts
 realmShare:1/2,      // no offensive into a realm whose land yields more than twice as much as the faction's own,
                      // unless the faction's lands raise at least as many soldiers as that realm's
 guardHexes:3,        // one army guards the depots of its side this close to its own
 guardShare:.1,       // at least this share of the ready troops guards the supply road and the towns
 postShare:1/4,       // the garrisons of its fortresses near the enemy together take up to this share of the ready troops
                      // (Diodorus 17.17 and Livy 21.21-23, see garrisonFood in strategic_campaign.cjs)
 postDays:360,        // ... each no larger than the food in store lasts for this long
 raidHexes:24,        // a known enemy this close to a settlement has to be guarded against
 mainShare:1/2,       // an offensive takes at least this share of the troops that need not stay
 vanShare:1/5,        // share of the force that goes ahead to build and guard the depot near the goal
 joinShare:.15,       // others join a force first, or follow it, when they bring at least this share of the ready troops
 roadMonths:6,        // the builders of a supply road wait this long for the next step
 roadHexes:5,         // a depot this close to the way lies on it
 roadDays:50,         // a builder goes no further than this from the last depot, on the food it carries
 breadShare:1/4,      // a town is taken on the way for its food when that feeds at least this share of the force
 chaseShare:1/3,      // up to this share of the ready troops may chase an enemy while the main force goes on
 chaseOdds:4,         // ... with this advantage in strength, if it has it
 cutShare:.5,         // a supply road is worth cutting where the enemy would lose this share of its food
 cutDays:60,          // ... and no further away than this; the nearer and the more it costs the enemy, the better
 battleDays:720,      // those who fought about a goal this recently are expected to defend it again
 campHexes:2,         // armies this close to each other set out together
 gatherMonths:3,      // forces gather only where they can be fed for this long
 siegeOdds:2,         // besiegers who stay behind are at least this much stronger than the garrison if it comes out
 siegeLoss:.15,       // besiegers whose food runs out hold on if the fortress gives in before hunger takes this share of them
 foodDays:15,         // an army with less food than this and no depot falls back
 supportHexes:20,     // an ally this much closer to the enemy gets help sent
 frontShare:1/4,      // a force of at least this share of the ready troops waits near the front as long as it is fed there
 waitMonths:6,        // unbeaten troops with food wait this long near the enemy for a new chance before they go home
 reliefDays:75,       // a besieged ally is relieved by armies no further away than this
 goOnOdds:1,          // ... who turn back when their side has less strength left than this
 supportMonths:6,     // ... if the help can be fed there for this long
 warMen:1000,         // a force of at least this many, an enemy's or a fighting ally's, shows where the war is
 garrisonLeast:300,   // no garrison smaller than this is left in a captured town
 garrisonMost:1/2,    // an army that leaves one gives up at most this share of its soldiers
 // Measured in 8,587 random Lost Battles games the computer played against itself, not historical claims:
 lead:Object.freeze({U:.04,T:.05,A:.05,I:.11,B:.21}), // what the best general adds to the strength of the whole force
 hills:1.08,river:1.12,pass:1.07, // what holding hills, a river bank or a mountain pass is worth to the defender
 ledMen:10000,        // about as many soldiers as one general goes with
 jointDays:120,       // an ally's war further off than this is joined with a force of the size needed, not the main army
 jointOdds:3,         // ... which is this much stronger than the defenders the land can raise, where that can be fed
 jointLate:2,         // ... or this much, once its first army is near
 defendDays:120,      // troops further away than this are not sent to a threatened settlement
 stallMonths:2,       // an offensive that has not moved for this long is stuck
 loneTrials:3,        // one-army trials worked out for a faction in one month
 trials:1,            // whole-force trials worked out for a faction in one month
 trialMonths:6,       // ... and how long a goal that could not be reached is remembered
 scoutShare:1/4,      // against an enemy nobody has seen, an offensive takes at least this share of the ready troops
 fedShare:1/8,        // ... or at least this share, where the food carries no more
 together:2/3,        // share of the force that has to arrive fed and together
 probeMonths:12,      // an offensive is tried out for up to this long before it is suggested
 aboutHexes:4,        // an enemy seen this close to a goal counts as defending it
 reliefHexes:10,      // ... and so does one this close that was seen in the last three months: it will come to help
 battleHexes:4,       // an enemy this close to a battle just fought is the one who fought it
 fledDays:90,         // an enemy driven off this recently ...
 fledHexes:12,        // ... within this distance of a goal may be there too
 // Raids on supply roads, in campaigns with the supply-raids rule. Their size has no limits of its own: see 5d.
 raidRisk:1/10,       // raiders lost in a raid: eight historical raids lost 1% to 30% of theirs, about a tenth over all (Berryville, Grierson, Holly Springs, Morgan 1862, Domstadtl, the Herrings, Forrest 1862, Wilson-Kautz)
 bandFood:17,         // days of food raiders carry, having no wagons: what Julian's soldiers carried (Ammianus 17.9.2)
 scoutMen:20,         // soldiers in a scouting party: Mosby went alone in June 1862, and his parties were usually 20 to 80 men; Darius had a whole troop of horse out in front in 331 BC
 bandHexes:4,         // raiders keep this far from the army they rob
 claims:Object.freeze(["evil"]), // sides that may be advised to attack peoples who take no part: Sauron, and those allied with him
 claimOdds:2,         // ... with this advantage over what their lands can raise
 claimDays:120,       // ... armies further away than this first move up, and war is declared once they are there
 claimTries:3,        // ... so many peoples, the nearest first, are looked at closely in a month
 aimYes:6,            // an ally follows the target proposed to it on 2D6 + goodwill (-2 to +2) of at least this ...
 aimMonths:12,        // ... and thinks again after this long, or when another target is proposed
 blockHexes:2,        // an enemy fortress or army this close to the way stands on the road
 strikeHexes:8        // ... until it is this close to its goal
});
const by=(a,id)=>a.find(x=>x.id===id),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),fmt=n=>Math.round(n).toLocaleString("en-US");
// Reported sizes are bands, so their middle is given in round numbers.
const rough=n=>{const k=n>=1e4?1000:n>=1000?100:10;return Math.round(n/k)*k};
const rel=(s,a,b)=>a===b?"allied":s.relations.find(r=>r.a===a&&r.b===b||r.a===b&&r.b===a)?.kind??"neutral";
const TEAMS="Referee: engines and other hardware move broken down with the army's own draught teams and crews";
const handed=w=>w?.command?.advice?.factions??[];
// Any faction with an army can be handed over, one or several at a time.
// A side with armies that the player has kept: nobody answers a proposal for it.
const answers=(w,f)=>handed(w).length>0&&!handed(w).includes(f)&&offered(w).includes(f);
const offered=w=>w.state.factions.filter(f=>w.state.groups.some(g=>g.owner===f));
function hand(w,faction,on){const fs=[faction].flat(),can=offered(w);if(on)for(const f of fs)if(!can.includes(f))throw Error(f+" has no armies to give orders to");return C.setAdvice(w,a=>{a.factions=a.factions.filter(f=>!fs.includes(f));if(on)a.factions.push(...fs)})}
function skip(w,x){const key=x.faction+"|"+x.key;return C.setAdvice(w,a=>{
 // Whoever skips the march on the target its allies share looks for one of its own.
 if(x.aim){const key=x.faction+"|aim:"+x.aim;a.skipped=a.skipped.filter(k=>k.key!==key);a.skipped.push({key,turn:w.state.turn,until:w.state.turn+POLICY.aimMonths})}
 if(!a.skipped.some(x=>x.key===key))a.skipped.push({key,turn:w.state.turn,...(x.kind==="talk"?{until:w.state.turn+root.EVSEnvoys.POLICY.skipMonths}:{})})})}
const sizeOf=x=>R().sizeOf(x);
// Where the armies of a people march to take a place: with an attack, or by gathering or building a road for one.
const marchesOn=(names,hostile,a)=>a.op?.target.type!=="hex"?null:a.op.kind==="attack"?a.op.target.id:hostile.find(h=>a.op.name===ROAD+"toward "+names.place(h)||a.op.name.startsWith(GATHER+names.place(h)+" at "))??null;
const worthTaking=d=>(d.production??0)>0||d.fort>0||!!d.name;
// Allies in the same war aim for one enemy place after another, so that their front and their roads stay joined. The one
// who called the others in proposes it, else the largest: the place it is already marching on, else what the
// enemy has taken from others, else the one nearest to the front, which is the places of those in the war on their own account and what the others have taken. Only relations, distances and the
// orders of allies count, so it works for any war. Each ally may refuse, more likely the less goodwill there is.
// Worked out once for a position, since every people looks at the plans of the others.
const plans=new WeakMap();
// Whether a realm is a match for another: its land yields at least half as much, or raises at least as many soldiers.
const raised=(s,f)=>sum(s.sites.filter(d=>d.owner===f),d=>raises(s,d));
function dares(s,f,owner){const yields=x=>sum(s.sites.filter(d=>d.owner===x),d=>d.production??0);return yields(f)>=yields(owner)*POLICY.realmShare||raised(s,f)>=raised(s,owner)}
function sharedAim(w,faction,names,refused=()=>false,alone=false){
 let m=plans.get(w);if(!m)plans.set(w,m=new Map());const k=faction+"|"+alone;if(!m.has(k))m.set(k,planAim(w,faction,names,alone));
 const a=m.get(k);return a&&{leader:a.leader,hex:a.hex,off:a.off,follows:a.yes&&!refused(a.hex),common:h=>a.goals.includes(h)};
}
function planAim(w,faction,names,alone){
 const s=w.state,D=E.module("./diplomacy.cjs"),view=D.view(s),near=C.distance,ours=(f,x)=>f!==x&&rel(s,f,x)==="allied";
 const foesOf=f=>s.factions.filter(e=>rel(s,f,e)==="hostile"),common=(a,b)=>foesOf(a).filter(e=>rel(s,b,e)==="hostile"),targets=(f,es=foesOf(f))=>s.sites.filter(d=>es.includes(d.owner)&&worthTaking(d)),
  partners=f=>s.factions.filter(x=>ours(f,x)&&common(f,x).some(e=>targets(f,[e]).length)),yields=f=>sum(s.sites.filter(d=>d.owner===f),d=>d.production??0),troops=f=>sum(forces(w,f),a=>a.ready+a.back),larger=(a,b)=>troops(b)-troops(a)||a.localeCompare(b);
 const caller=f=>view.agreements.filter(x=>x.type==="join-war"&&x.status==="active"&&x.b===f&&ours(f,x.a)&&rel(s,x.a,x.opponent)==="hostile"&&rel(s,f,x.opponent)==="hostile").sort((a,b)=>b.turn-a.turn||a.a.localeCompare(b.a))[0]?.a??null;
 const own=f=>[f,...partners(f)].filter(x=>!caller(x)).sort(larger); // those in this war on their own account
 const met=new Set();let root=faction;while(!met.has(root)){met.add(root);root=caller(root)??own(root)[0]}
 // It proposes nothing it would not dare itself: a realm much larger than its own only for what that enemy has taken from others.
 const first=new Map(s.genesis.sites.map(d=>[d.id,d.owner])),lost=(f,d)=>first.has(d.id)&&first.get(d.id)!==d.owner&&rel(s,f,first.get(d.id))!=="hostile";
 const propose=leader=>{const others=partners(leader);if(leader===faction?!others.length&&!alone:!others.includes(faction))return null;
  const es=leader===faction?foesOf(leader).filter(e=>alone||others.some(x=>rel(s,x,e)==="hostile")):common(leader,faction),goals=targets(leader,es).filter(d=>dares(s,leader,d.owner)||lost(leader,d)).map(d=>d.hex);if(!goals.length)return null;
  const going=new Map();for(const a of forces(w,leader)){const h=marchesOn(names,goals,a);if(h&&goals.includes(h))going.set(h,(going.get(h)??0)+a.ready)}
  const front=s.sites.filter(d=>d.owner===leader||others.includes(d.owner)&&(!caller(d.owner)||first.has(d.id)&&first.get(d.id)!==d.owner)).map(d=>d.hex),off=h=>Math.min(Infinity,...front.map(f=>near(f,h))),held=h=>s.sites.some(d=>d.hex===h&&lost(leader,d));
  const hex=[...going].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0]?.[0]??goals.sort((a,b)=>held(b)-held(a)||off(a)-off(b)||a.localeCompare(b))[0];
  // A strong enemy of its own closer by, whom none of these allies fights, comes before a shared war further away: one
  // whose lands raise at least a quarter as many soldiers as its own.
  if(leader===faction&&!alone&&!going.size&&!held(hex)){const own=h=>Math.min(Infinity,...s.sites.filter(d=>d.owner===leader).map(d=>near(d.hex,h))),far=own(hex);if(targets(leader).some(d=>!es.includes(d.owner)&&dares(s,leader,d.owner)&&own(d.hex)<far&&raised(s,d.owner)>=raised(s,leader)*POLICY.scoutShare))return null}
  return {leader,goals,off,hex}};
 const plan=propose(root);if(!plan)return null;const {leader,hex,off,goals}=plan;
 // The answer belongs to the campaign's own dice, so that it stays the same however often the suggestions are worked out.
 let q=2166136261;for(const c of [s.dice??0,leader,faction,hex,Math.floor(s.turn/POLICY.aimMonths)].join("|"))q=Math.imul(q^c.codePointAt(0),16777619)>>>0;q=Math.imul(q^q>>>15,2246822507)>>>0;q=(q^q>>>13)>>>0;
 const goodwill=view.attitude(faction,leader),yes=leader===faction||(q%6+1)+(Math.floor(q/6)%6+1)+goodwill>=POLICY.aimYes;
 return {leader,hex,off,goals,yes};
}
// Strength, not head count, decides battles: what one soldier adds in Lost Battles when the computer plays both sides,
// with an ordinary foot soldier as 1. WEIGHT is the measured worth of a counter of each kind next to a counter of
// ordinary heavy foot (POLICY says how); a counter stands for fewer men the better they are, and for half as many riders.
const WEIGHT=Object.freeze({VHI:1.2,VPH:1.2,VAR:1.3,VLI:1,VHC:.85,VCA:1.2,VLC:.6,AHI:1,APH:1,AAR:1.1,ALI:.72,AHC:.52,ACA:1.07,ALC:.41,LHI:.55,LPH:.55,LAR:.55,LLI:.34,LHC:.3,LCA:.55,LLC:.25});
// A troll fights as a fiftieth of a counter of foot; wolves, mûmakil and chariots likewise by the size of their counters.
const CREATURE=Object.freeze({giant:{worth:10,one:"troll",many:"trolls"},beast:{worth:.8,one:"wolf",many:"wolves"},mumak:{worth:47,one:"mûmak",many:"mûmakil"},chariot:{worth:2,one:"chariot",many:"chariots"}});
// Said only where quality makes a real difference.
function manForMan(st,f,start=", because "){const k=(f.men/f.people)/(st.men/st.ready);if(!(k>0)||!Number.isFinite(k)||k<1.5&&k>2/3)return "";
 const more=k>1?k:1/k,times=more>=9.5?"ten or more":more>=5.25?String(Math.round(more)):["one and a half","two","two and a half","three","three and a half","four","four and a half","five"][Math.max(0,Math.round(more*2)-3)];
 return start+(k>1?"one of the enemy's soldiers is worth about "+times+" of these":"one of these soldiers is worth about "+times+" of the enemy's")}
const unitWorth=new Map();function worth(code){if(!code)return 0;let v=unitWorth.get(code);if(v===undefined){v=0;if(WEIGHT[code])v=WEIGHT[code]*500/E.module("./campaign_commitment.cjs").nominal(code,1);unitWorth.set(code,v)}return v}
const fights=c=>c?.domain==="personnel"&&c.kind==="ordinary"&&!c.roleStockId?worth(c.code):0;
// Generals by the ledger: what each adds to the force it leads. Several are worth no more than the best of them.
const generalsOf=new WeakMap();function leads(stockId){const ledger=E.context().ledger;let generals=generalsOf.get(ledger);if(!generals){generalsOf.set(ledger,generals=new Map());for(const r of E.module("./evs_tactical_manifest.cjs").catalog(ledger))if(r.generalCode)generals.set(r.id,{bonus:POLICY.lead[r.generalCode[0]]??0,profile:r.profile??null,name:r.label.replace(/ \(.*/,"")})}return generals.get(stockId)??null}
const soldiers=xs=>({men:sum(xs,a=>a.men),ready:sum(xs,a=>a.ready)});
// The strength of armies that fight together: their soldiers and creatures, and their best general.
const power=xs=>sum(xs,a=>a.might)*(1+Math.max(0,...xs.map(a=>a.lead?.bonus??0)));
// What the odds count besides the soldiers, in words: the general, the creatures, and the ground where the enemy waits.
function besides(xs,up=null){
 const best=xs.reduce((m,a)=>(a.lead?.bonus??0)>(m?.bonus??0)?a.lead:m,null),n={};for(const a of xs)for(const [k,q] of Object.entries(a.beasts??{}))n[k]=(n[k]??0)+q;
 const own=[...(best?[best.name+" in command"]:[]),...Object.entries(n).map(([k,q])=>q.toLocaleString("en-US")+" "+(q===1?CREATURE[k].one:CREATURE[k].many))];
 return (own.length?" That counts "+(own.length>1?own.slice(0,-1).join(", ")+" and ":"")+own.at(-1)+".":"")+(up?.text?" The enemy can wait for them "+up.text+", and that is counted too.":"")}
// The ground helps whoever stands and waits there.
function ground(w,hex){const g=root.EVSPlay?.ground?.(w,hex);if(!g)return {k:1,text:""};if(g.terrain==="mountain")return {k:POLICY.pass,text:"in a mountain pass"};const hills=g.terrain==="hills",river=g.water==="river";
 return {k:(hills?POLICY.hills:1)*(river?POLICY.river:1),text:hills&&river?"on hills behind a river":hills?"on hills":river?"behind a river":""}}
// What everyone knows of a people: how much its soldiers are worth, man for man, over its whole establishment.
const repute=new WeakMap();
function establishment(s,people){let m=repute.get(s.genesis);if(!m){m=new Map();for(const c of s.roster.cohorts){const x=m.get(c.faction)??{n:0,v:0,beasts:0,led:0,best:0};if(c.domain==="personnel"){x.n+=c.quantity;x.v+=c.quantity*fights(c)}x.beasts+=c.quantity*(CREATURE[c.kind]?.worth??0);const g=c.kind==="hero"&&leads(c.stockId);if(g){x.led++;x.best=Math.max(x.best,g.bonus)}m.set(c.faction,x)}repute.set(s.genesis,m)}return m.get(people)??null}
function reputation(s,people){const x=establishment(s,people);return x?.v?x.v/x.n:1}
// The strength of so many of them, nobody knowing which: their share of the people's creatures, and its best general as
// far as one is likely to be with a force of that size.
function likely(s,people,n){const x=establishment(s,people);if(!x?.v)return n;return n*(x.v+x.beasts)/x.n*(1+x.best*Math.min(1,x.led*Math.max(n,POLICY.ledMen)/x.n))}
// A counted enemy has its troop types listed too.
const counted=x=>sum(x.roster??[],l=>l.quantity*worth(/ ([VAL][A-Z]{2})$/.exec(l.name)?.[1])),beasts=x=>sum(x.roster??[],l=>l.quantity*(CREATURE[/ (\w+)$/.exec(l.name)?.[1]]?.worth??0));
const ledBy=x=>{leads(null);return Math.max(0,...[...generalsOf.get(E.context().ledger).values()].filter(g=>g.profile&&(x.roster??[]).some(l=>l.name.endsWith(g.profile+" hero"))).map(g=>g.bonus))};
const cap=t=>t[0].toUpperCase()+t.slice(1);
const odds=r=>r>=2?"The odds are strongly in its favour":r>=1.25?"The odds are in its favour":r>=.8?"The odds are about even":r>=.5?"The odds are against it":"The odds are strongly against it";
// Enemies as the faction knows them, one entry per owner and reported place. A size band already covers every
// formation of that owner in the hex, so bands are not added up; exact counts are.
// A garrison shut in by them has not driven them off, so besiegers stay on the list.
// lost: also those last seen where its own or allied troops stand now. They are gone from there, but not far.
// The people of a besieged ally tell their allies who stands outside their walls, and whoever took the place was there.
const outside=new WeakMap();
function besiegers(w){
 const s=w.state;let out=outside.get(s);if(out)return out;outside.set(s,out=[]);
 for(const z of s.sieges){if(!z.groups||!["active","captured"].includes(z.status))continue;const d=by(s.sites,z.site),fell=z.status==="captured",end=fell?s.events.findLast(e=>e.kind==="capture-site"&&e.site===z.site)?.turn??0:s.turn,age=(s.turn-end)*s.rules.monthDays;
  if(fell&&(d.owner!==z.attacker||age>POLICY.memoryDays))continue;const gs=z.groups.map(id=>by(s.groups,id)).filter(g=>g?.owner===z.attacker),there=besiegedAt(w,gs);if(!there.length)continue;
  const people=sum(there,a=>a.ready),men=sum(there,a=>a.men),told=fell?[firstOwner(s,d.hex)]:s.groups.filter(g=>g.hex===d.hex&&rel(s,g.owner,z.attacker)==="hostile").map(g=>g.owner);
  out.push({told,owner:z.attacker,hex:d.hex,exact:true,ids:there.map(a=>a.id),first:there[0].id,age,band:0,counted:people,people,men,might:power(there),beasts:0,lead:0})}
 return out}
function enemies(w,faction,days=POLICY.reportDays,lost=false){
 const s=w.state,out=new Map(),walls=new Set(s.sieges.filter(z=>z.status==="active").map(z=>by(s.sites,z.site).hex)),stand=new Set(s.groups.filter(g=>!walls.has(g.hex)&&rel(s,faction,g.owner)==="allied"&&S().present(s,g)).map(g=>g.hex));
 const heard=besiegers(w).filter(x=>x.age<=days&&rel(s,faction,x.owner)==="hostile"&&x.told.some(f=>f&&(f===faction||rel(s,faction,f)==="allied")));
 for(const x of R().reports(w,faction)){if(rel(s,faction,x.owner)!=="hostile"||x.ageDays>days||!by(s.groups,x.id))continue; // merged or destroyed since

  if(heard.some(y=>y.ids.includes(x.id)&&x.ageDays>=y.age))continue;const hex=x.where.hex??x.where.estimate??x.where.near,k=x.owner+"|"+hex;if(stand.has(hex)!==lost)continue; // its own or allied troops stand there now, so the report is out of date
  const e=out.get(k)??{owner:x.owner,hex,exact:!!x.where.hex,ids:[],age:Infinity,band:0,counted:0,men:0,beasts:0,lead:0};
  e.ids.push(x.id);if(x.ageDays<e.age){e.age=x.ageDays;e.first=x.id}if(Number.isSafeInteger(x.people)){e.counted+=x.people;e.men+=counted(x);e.beasts+=beasts(x);e.lead=Math.max(e.lead,ledBy(x))}else e.band=Math.max(e.band,sizeOf(x));out.set(k,e)}
 // Where scouts and the besieged tell of the same place, the fresher and fuller account counts.
 const all=[...out.values()].map(e=>{const known=e.counted>=e.band&&e.men>0,people=Math.max(e.band,e.counted);return {...e,people,men:known?e.men:people*reputation(s,e.owner),might:known?(e.men+e.beasts)*(1+e.lead):likely(s,e.owner,people)}});
 if(!lost)for(const {told,...x} of heard){if(stand.has(x.hex))continue;const i=all.findIndex(e=>e.owner===x.owner&&e.hex===x.hex);if(i<0)all.push(x);else if(all[i].people<x.people)all[i]=x}
 return all.sort((a,b)=>b.people-a.people||a.hex.localeCompare(b.hex));
}
// Enemies reported within a few hexes of each other act together, so each is weighed with those beside it.
const hosts=(s,foes)=>foes.map(f=>{const near=foes.filter(x=>x===f||C.distance(x.hex,f.hex)<=POLICY.campHexes);return near.length>1?{...f,...together(s,near)}:f});
// Several reports together. Size bands are wide and an army on the move is reported in more than one place, so a people is
// never taken for more than its lands could raise when the war began, which everyone knows.
const levies=new WeakMap();
function levy(s,owner){let m=levies.get(s.genesis);if(!m){levies.set(s.genesis,m=new Map());for(const d of s.genesis.sites??[])m.set(d.owner,(m.get(d.owner)??0)+raises(s,d))}return m.get(owner)||Infinity}
// The soldiers a settlement's land raises. An opening whose soldiers all stand in armies already gives its settlements
// next to none; there a people's soldiers are shared over its lands by what they yield.
const musters=new WeakMap();
function raises(s,d){let m=musters.get(s.genesis);
 if(!m){musters.set(s.genesis,m=new Map());const sites=s.genesis.sites??[],of=new Map(s.roster.cohorts.filter(c=>c.domain==="personnel").map(c=>[c.id,c.faction])),men=new Map(),land=new Map(),add=(t,k,n)=>t.set(k,(t.get(k)??0)+n);
  for(const l of s.roster.lots)if(of.has(l.cohortId))add(men,of.get(l.cohortId),l.quantity);for(const x of sites)add(land,x.owner,x.production??0);
  if(sum(sites,x=>x.recruitCap??0)*2<sum([...land.keys()],f=>men.get(f)??0))for(const x of sites)m.set(x.id,land.get(x.owner)?(men.get(x.owner)??0)*(x.production??0)/land.get(x.owner):0)}
 return m.get(d.id)??d.recruitCap??0}
function together(s,list){const n={people:0,men:0,might:0};
 for(const owner of new Set(list.map(f=>f.owner))){const xs=list.filter(f=>f.owner===owner),people=sum(xs,f=>f.people),k=Math.min(1,levy(s,owner)/Math.max(1,people));n.people+=people*k;n.men+=sum(xs,f=>f.men)*k;n.might+=sum(xs,f=>f.might)*k}
 return n}
// Whose people a battle record counts. Ordinary troops are listed as [people, ..., counter type]; War of the Ring and the
// Strategy Battle Game also field crews and heroes, listed as "crew:Mordor:831"; beasts, horses and engines are nobody.
function troops(stockId){if(stockId.startsWith("[")){const [owner,,code]=JSON.parse(stockId);return {owner,code}}const [kind,owner]=stockId.split(":");return ["crew","hero","personnel"].includes(kind)?{owner,code:null}:null}
// The enemies it or an ally met in the last battle about a place. Whoever fought there knows who stood on the other
// side, and most of the wounded and scattered will be back. A skirmish counts only the soldiers who took part.
function met(s,faction,hex){
 const day=s.turn*s.rules.monthDays;
 for(let i=s.events.length-1;i>=0;i--){const v=s.events[i].kind==="battle"&&s.events[i].request?.reservation;if(!v||!v.location||day-v.day>POLICY.battleDays||C.distance(v.location,hex)>POLICY.aboutHexes)continue;
  const rows=v.commitments.flatMap(c=>{const t=troops(c.stockId);return t?[{owner:t.owner,side:c.side,n:c.quantity,men:c.quantity*worth(t.code),lead:leads(c.stockId)?.bonus??0}]:[]}),ours=rows.find(r=>rel(s,faction,r.owner)==="allied");if(!ours)continue;
  const foes=rows.filter(r=>r.side!==ours.side&&rel(s,faction,r.owner)==="hostile"),people=sum(foes,r=>r.n);const men=sum(foes,r=>r.men);if(people)return {people,men:men||sum(foes,r=>r.n*reputation(s,r.owner)),might:men?men*(1+Math.max(...foes.map(r=>r.lead))):sum(foes,r=>likely(s,r.owner,r.n)),age:Math.max(0,day-v.day)}}
 return null}
// Straight after a battle both sides know how the other fared: a beaten army's scattered and wounded men are no threat
// until they rejoin, whatever size it was reported at before.
function afterBattle(s,faction,foes){
 const day=s.turn*s.rules.monthDays,left=new Map();
 for(let i=s.events.length-1;i>=0;i--){const b=s.events[i].kind==="settle"&&s.events[i].settlement;if(!b)continue;if(day-b.day>POLICY.reportDays)break;
  const rows=b.stocks.filter(x=>x.domain==="personnel").flatMap(x=>{const t=troops(x.stockId);return t?[{owner:t.owner,side:x.side,n:x.counts.ready,men:x.counts.ready*worth(t.code)}]:[]}),ours=rows.find(x=>rel(s,faction,x.owner)==="allied");if(!ours)continue;
  for(const x of rows)if(x.side!==ours.side){const k=x.owner+"|"+b.location;if(!left.has(k))left.set(k,{owner:x.owner,at:b.location,id:b.battleId,n:0,men:0});const y=left.get(k);if(y.id===b.battleId){y.n+=x.n;y.men+=x.men}}}
 const grown=new Set();
 // Nor is the winner taken for smaller than it showed itself there, whatever a scout reports of one of its armies.
 return left.size?foes.map(f=>{const y=[...left.values()].find(y=>y.owner===f.owner&&C.distance(y.at,f.hex)<=POLICY.battleHexes);if(!y)return f;if(y.men<f.men)return {...f,people:Math.min(f.people,y.n),men:y.men,might:y.men};if(grown.has(y))return f;grown.add(y);return {...f,people:Math.max(f.people,y.n),men:y.men,might:Math.max(f.might,y.men)}}):foes}
// Who held a hex when the war began.
const lands=new WeakMap();
function firstOwner(s,hex){let m=lands.get(s.genesis);if(!m)lands.set(s.genesis,m=new Map(s.genesis.hexes.map(h=>[h.id,h.owner])));return m.get(hex)??null}
const WAVE="Follow the offensive to ",RELIEVE="March to the relief of ",RALLY="Gather to relieve ",GATHER="Gather for ",ROAD="Supply road ",MUSTER="Move up toward ",MARCH="March on ",REGROUP="Regroup for ";
// What every army has: its fit soldiers, leaders, beasts and engines. The same for whoever asks, and the roster of a
// campaign is frozen, so its lots are gone through once.
const headcounts=new WeakMap();
function headcount(roster){
 const known=headcounts.get(roster);if(known)return known;
 const cohorts=new Map(roster.cohorts.map(c=>[c.id,c])),ready=new Map(),men=new Map(),beasts=new Map(),lead=new Map(),hard=new Set(),back=new Map();
 for(const l of roster.lots){if(!l.place?.startsWith("group:"))continue;const id=l.place.slice(6),c=cohorts.get(l.cohortId);
  if(c?.domain==="personnel"&&l.status==="ready"){ready.set(id,(ready.get(id)??0)+l.quantity);men.set(id,(men.get(id)??0)+l.quantity*fights(c));const g=c.kind==="hero"&&leads(c.stockId);if(g&&g.bonus>(lead.get(id)?.bonus??0))lead.set(id,g)}
  if(c?.domain==="personnel"&&l.status==="regrouping")back.set(id,(back.get(id)??0)+l.quantity*fights(c)); // scattered, soon back
  if(CREATURE[c?.kind]&&l.status==="ready"){const b=beasts.get(id)??{};b[c.kind]=(b[c.kind]??0)+l.quantity;beasts.set(id,b)}
  if(c?.domain==="hardware"&&!["inactive","dead","destroyed","missing","unassessed"].includes(l.status))hard.add(id)}
 const got={ready,men,beasts,lead,hard,back};if(S().trustedImmutable(roster))headcounts.set(roster,got);return got}
// besieged: also the armies in a contact, for those who have to decide at the walls of a fortress.
function forces(w,faction,besieged=false){
 const s=w.state,{ready,men,beasts,lead,hard,back}=headcount(s.roster);
 const ops=new Map();for(const o of C.data(w).operations)if(!o.paused&&o.kind!=="mobilize")for(const m of o.members)ops.set(m.id,o);
 // A contact or a reserved battle is the battle desk's business.
 const held=new Set(besieged?[]:[...S().contacts(s).flatMap(c=>c.groups),...s.engagements.filter(e=>e.status==="reserved").flatMap(e=>e.groups)]);
 return s.groups.filter(g=>(g.command??g.owner)===faction&&!held.has(g.id)&&S().demand(s,g)>0&&(ready.get(g.id)??0)>0).map(g=>({id:g.id,hex:g.hex,g,ready:ready.get(g.id),men:men.get(g.id),beasts:beasts.get(g.id)??null,lead:lead.get(g.id)??null,might:men.get(g.id)+sum(Object.entries(beasts.get(g.id)??{}),([k,n])=>n*CREATURE[k].worth),hard:hard.has(g.id),back:back.get(g.id)??0,op:ops.get(g.id)??null}));
}
// An attack that has stopped moving, for lack of food on the way or because the enemy can't be caught: its armies may
// be given another goal.
function stuck(s,a){return a.op?.kind==="attack"&&s.turn-a.op.createdTurn>=POLICY.stallMonths&&!lately(s,a)}
// Has this army marched in the last few months?
function lately(s,a,months=POLICY.stallMonths){
 for(let i=s.events.length-1;i>=0&&s.events[i].turn>=s.turn-months;i--)if(s.events[i].kind==="march"&&s.events[i].group===a.id&&s.events[i].traversed?.length)return true;return false}
// When the supply road last got on: its builders were sent, are still on the way or at work, or finished a depot.
function lastStep(s,builders){
 let t=Math.max(-1,...builders.map(a=>a.op.createdTurn));const sites=new Set(s.sites.map(d=>d.hex)),at=new Set(builders.map(a=>a.op.target.id));
 if(builders.some(a=>!sites.has(a.op.target.id)&&lately(s,a)))return s.turn;
 for(const e of s.events)if(e.kind==="depot"&&e.turn>t){const d=s.sites.find(d=>d.id===e.site);if(d&&at.has(d.hex))t=e.turn}
 return t}
const stacks=list=>{const m=new Map();for(const a of list){const x=m.get(a.hex)??{hex:a.hex,armies:[],ready:0,men:0,might:0};x.armies.push(a);x.ready+=a.ready;x.men+=a.men;x.might=power(x.armies);m.set(a.hex,x)}return [...m.values()].sort((a,b)=>b.ready-a.ready||a.hex.localeCompare(b.hex))};
// Armies of one force that stand within a few hexes of each other in the field act together, whichever hex each is in.
function campsOf(list){const out=[];for(const st of stacks(list)){const x=out.find(x=>C.distance(x.hex,st.hex)<=POLICY.campHexes);if(x){x.armies.push(...st.armies);x.ready+=st.ready;x.men+=st.men;x.might=power(x.armies)}else out.push({...st,armies:st.armies.slice()})}return out.sort((a,b)=>b.ready-a.ready||a.hex.localeCompare(b.hex))}
// Rights a march there would need, and the state with them granted (never committed).
function way(s,faction,from,to){
 const open=S().route(s,faction,from,to);if(open?.edges)return {passage:[],route:open};
 const passage=O.passageOwners(s,faction,from,to),granted={...s,permissions:[...s.permissions.filter(p=>!(p.actor===faction&&passage.includes(p.owner))),...passage.map(o=>({...s.permissions.find(p=>p.actor===faction&&p.owner===o),actor:faction,owner:o,transit:true,supply:true}))]};
 const r=S().route(granted,faction,from,to);return r?.edges?{passage,route:r}:null;
}
function draft(w,x){
 if(x.kind==="claim")return draft(E.order(w,x.order),x.then); // the war and the first march in it
 if(x.kind==="walls")return root.EVSPlay[x.act](w,x.to,...(x.act==="leaveSiege"?[x.ids]:[])).next;
 let cur=w;for(const owner of x.passage??[]){const prior=cur.state.permissions.find(p=>p.actor===x.faction&&p.owner===owner);
  cur=E.order(cur,{kind:"permission",reason:"Suggested orders: passage",actor:x.faction,owner,transit:true,supply:true,...(prior?.construction?{construction:true}:{}),evidence:"Referee approved "+x.faction+"'s suggested march to "+x.to+" (ruling, not a negotiated agreement)"})}
 if(x.kind==="take"){cur=E.order(cur,x.order);return x.order.kind==="capture-site"?man(cur,x.faction,x.order.site)?.next??cur:cur}
 if(x.into){for(const [group,into] of x.into)cur=E.order(cur,{kind:"merge",group,into,reason:"Suggested orders: back from the raid"});return cur}
 if(x.kind==="garrison"){const m=man(cur,x.faction,x.site);if(!m)throw Error("nobody there can be spared as a garrison");return m.next}
 if(x.band){const part=detach(cur.state,by(cur.state.groups,x.ids[0]),x.band,x.kind,"Suggested orders: "+({raid:"a band goes raiding",post:"a few men guard a depot",hunt:"some go after raiders",scout:"a few men go scouting"})[x.kind]);if(!part||part.size<x.band)throw Error("too few foot soldiers there to send that many");
  cur=E.order(cur,part.order);return C.add(cur,{name:x.title,kind:x.kind==="hunt"?"attack":"reinforce",ids:[part.order.newGroup],target:{type:"hex",id:x.to},radius:0,autoLoad:true,suggested:true,anywhere:false,hungry:false,finiteMarch:x.kind!=="hunt"})}
 if(x.kind==="withdraw"&&x.order)cur=E.order(cur,x.order);
 const freed=C.release(cur,x.ids);cur=freed.next;for(const n of L.data(cur).networks??[])if(freed.changed.includes(n.operation))cur=L.cancelNetwork(cur,n.id);
 if(x.kind==="halt")return cur;
 const attack=["attack","offensive","wave","cut","hunt"].includes(x.kind),rest=x.ids.filter(id=>!x.base?.ids.includes(id)&&!x.bases?.some(b=>b.id===id));
 if(rest.length)cur=C.add(cur,{name:x.name,kind:attack?"attack":x.kind==="withdraw"?"withdraw":"reinforce",ids:rest,target:x.target?{type:"group",id:x.target}:{type:"hex",id:x.to},radius:0,autoLoad:true,suggested:true,anywhere:!!x.target,hungry:["withdraw","food","regroup"].includes(x.kind),finiteMarch:!attack&&x.kind!=="withdraw",transportEvidence:x.hard?TEAMS:undefined});
 for(const b of x.bases??[])cur=L.sendBuilder(cur,{id:b.id,hex:b.hex,suggested:true,name:x.name,transportEvidence:x.hard?TEAMS:undefined,evidence:"Referee approved "+x.faction+"'s suggested supply road (ruling, not a negotiated agreement)"});
 // One army builds the depot that keeps the others fed. The logistics planner starts the work when it gets there.
 if(x.base)cur=L.sendBuilder(cur,{ids:x.base.ids,hex:x.base.hex,suggested:true,name:"Supply depot for "+x.name.replace(/^March on /,""),transportEvidence:x.hard?TEAMS:undefined,evidence:"Referee approved "+x.faction+"'s suggested supply depot (ruling, not a negotiated agreement)"});
 return L.configure(cur,{enabled:true,build:true,infrastructureFirst:true,holdDeficit:true,fairRations:true,stagger:true});
}
// The world a march is tried out in: nobody has other orders except those who build its supply road, and the main force
// where a second wave follows it. Peoples at peace whose land and depots the march does not use are left out, since their armies neither help nor hinder it and would take most of the time.
function trialWorld(w,x){
 const own=new Set(w.state.groups.filter(g=>g.owner===x.faction).map(g=>g.id)),cur=C.release(w,C.data(w).operations.filter(o=>!(o.members.every(m=>own.has(m.id))&&(o.base||x.kind==="wave"&&o.kind==="attack")&&!o.paused)).flatMap(o=>o.members.map(m=>m.id))).next,s=cur.state,rights=new Set([...x.passage??[],...s.permissions.filter(p=>p.actor===x.faction&&(p.transit||p.supply)).map(p=>p.owner)]),away=new Set(s.groups.filter(g=>g.owner!==x.faction&&!rights.has(g.owner)&&rel(s,x.faction,g.owner)==="neutral"&&!s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id))).map(g=>g.id));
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
  // A sighting elsewhere stops the month without saying anything about this march: the trial goes on from there.
  for(let m=0,stops=0;m<POLICY.probeMonths&&stops<20;stops++){const turn=cur.state.turn,r=P.run(cur,{maxMonths:1,allowShort:true,others:f=>f!==x.faction}),at=by(r.next.state.groups,lead.id)?.hex;cur=r.next;
   if(r.event.kind==="contact"||r.event.kind==="spotted"&&r.event.text.includes(lead.id)||at&&C.distance(at,x.to)<=POLICY.strikeHexes){good=true;break}
   if(cur.state.turn===turn&&r.event.kind==="spotted")continue;if(at===last)break;last=at;m++}
 })}catch{good=false}
 memo.set(k,{ok:good,turn:w.state.turn});return good;
}
// Builders who stood still on the way to their depot: nobody is sent there from the same place again for a while.
const halts=w=>{const memo=probes.get(w.state.genesis)??new Map();probes.set(w.state.genesis,memo);return memo};
const halt=(w,faction,from,to)=>{const k="build|"+faction+"|"+from+"|"+to;if(!halting(w,faction,from,to))halts(w).set(k,w.state.turn)};
const halting=(w,faction,from,to)=>{const was=halts(w).get("build|"+faction+"|"+from+"|"+to);return was!==undefined&&w.state.turn>=was&&w.state.turn-was<POLICY.trialMonths};
// The same with the whole force: the armies that get there, all of them if most do. Food that carries one army there may not carry eight: they then turn back one by one,
// and whoever is left meets the enemy alone. Most of the force has to be up with the leaders, and fed, near the goal.
function arrivesTogether(w,x,force,budget){
 const memo=probes.get(w.state.genesis)??new Map();probes.set(w.state.genesis,memo);
 const k="all|"+x.faction+"|"+force[0].hex+"|"+x.to+"|"+force.length+"|"+(x.base?.hex??"")+"|"+(x.road??""),was=memo.get(k);if(was&&w.state.turn-was.turn<POLICY.trialMonths&&w.state.turn>=was.turn)return was.ids;
 if(!budget.left)return [];budget.left--;
 let ids=[];try{S().lightly(()=>{
  let cur=draft(trialWorld(w,x),x),last="",still=0;const going=force.filter(a=>!x.base?.ids.includes(a.id));
  for(let m=0;m<POLICY.probeMonths;m++){
   const q=P.run(cur,{maxMonths:1,allowShort:true});cur=q.next;const hungry=new Set(L.projectedRisk(cur,going.map(a=>a.id)).filter(r=>r.gap>0).map(r=>r.id)),at=going.map(a=>({a,hex:by(cur.state.groups,a.id)?.hex})).filter(y=>y.hex),front=Math.min(...at.map(y=>C.distance(y.hex,x.to)));
   const up=at.filter(y=>!hungry.has(y.a.id)&&C.distance(y.hex,x.to)<=front+POLICY.strikeHexes).map(y=>y.a),now=force.map(a=>by(cur.state.groups,a.id)?.hex).join()+"|"+cur.state.sites.length;
   if(front<=POLICY.strikeHexes||["contact","spotted"].includes(q.event.kind)){ids=(sum(up,a=>a.ready)>=sum(going,a=>a.ready)*POLICY.together?force:up).map(a=>a.id);break}
   if(now!==last)still=0;else if(++still>(x.base?1:0))break;last=now} // a new depot takes a month to fill
 })}catch{ids=[]}
 memo.set(k,{ids,turn:w.state.turn});return ids;
}
// Part of an army as a new one that stays where it stands: that many of its ready foot, evenly from every kind it has.
const FOOT=["HI","LI","AR","PH","LE"];
function detach(s,g,size,label="garrison",reason="Suggested orders: a garrison stays behind"){
 const cohorts=new Map(s.roster.cohorts.map(c=>[c.id,c])),lots=s.roster.lots.filter(l=>{const c=cohorts.get(l.cohortId);return l.place==="group:"+g.id&&l.status==="ready"&&!l.package&&c?.domain==="personnel"&&c.kind==="ordinary"&&!c.roleStockId&&FOOT.includes(c.code?.slice(1))}),foot=sum(lots,l=>l.quantity),take=Math.min(size,foot);if(!(take>0))return null;
 const q=E.module("./evs_opening_v55a.cjs").split(take,lots.map(l=>l.quantity)),moves=lots.map((l,k)=>({lotId:l.id,quantity:q[k]})).filter(m=>m.quantity),part=take/S().demand(s,g);if(!(part<1))return null;
 const capacity=Math.min(Math.floor(g.capacity*part),PACKS.has(label)?take*POLICY.bandFood:Infinity),stock=Math.min(capacity,Math.max(g.stock-(g.capacity-capacity),Math.floor(g.stock*part)));let n=1;const name=g.id.replace(BAND,"")+"-"+label+"-";while(by(s.groups,name+n)||s.events.some(e=>e.newGroup===name+n))n++;
 return {size:take,order:{kind:"split",group:g.id,newGroup:name+n,capacity,stock,moves,...(PACKS.has(label)?{light:true}:{}),reason}}}
// A small band sent out to raid or to guard a depot.
const PACKS=new Set(["raid","scout"]),PARTIES=new Set(["raid","post","hunt","scout","rejoin"]),BAND=/-(raid|post|hunt|scout)-\d+$/,SCOUT="Scout toward ",RAID="Raid the supply road at ",POST="Guard the depot at ",HUNT="Hunt the raiders at ";
const ancient=(s,faction,d)=>!!d&&(s.genesis.sites??[]).some(x=>x.id===d.id&&rel(s,faction,x.owner)==="allied");
// Its own fortresses that are never left empty: the chief one, whose land yields most, and all with an enemy town or a
// known enemy force near enough to have to be guarded against.
function postsOf(w,faction){
 const s=w.state,own=s.sites.filter(d=>d.owner===faction&&d.fort>0&&ancient(s,faction,d)).sort((a,b)=>(b.production??0)-(a.production??0)||a.id.localeCompare(b.id));if(!own.length)return [];
 const foes=[...s.sites.filter(d=>((d.production??0)>0||d.fort>0)&&rel(s,faction,d.owner)==="hostile"),...enemies(w,faction)].map(x=>x.hex);if(!foes.length)return [];
 return own.filter((d,i)=>!i||foes.some(h=>C.distance(h,d.hex)<=POLICY.raidHexes)).map(d=>d.hex)}
// A town taken in the war keeps as many as it can feed by itself: the strongest army small enough, or else part of the
// largest one there. Returns what that takes, or null where somebody stays already or the town feeds too few.
// So does a fortress of its own near the enemy (owner 2026-12-28, every faction), but no more than its share of the troops
// and than the food in store lasts a year for, so that it holds out until help comes. The rest of the army is free to go.
function man(w,faction,site){
 const s=w.state,d=by(s.sites,site),own=ancient(s,faction,d),lands=Math.floor((d?.production??0)/s.rules.monthDays),posts=own?postsOf(w,faction):null;if(!d||d.owner!==faction||own&&!posts.includes(d.hex))return null;
 const most=own?Math.floor(sum(forces(w,faction),a=>a.ready)*POLICY.postShare/posts.length):Infinity,feeds=own?Math.min(most,Math.floor(d.stock/POLICY.postDays)):lands,keeps=own?Math.min(most*POLICY.odds,Math.max(lands,feeds)):feeds;if(keeps<POLICY.garrisonLeast)return null;
 const here=forces(w,faction).filter(a=>a.hex===d.hex),bound=a=>!!a.op&&!(a.op.target?.type==="hex"&&a.op.target.id===d.hex),fits=here.filter(a=>S().demand(s,a.g)<=keeps&&a.ready>=POLICY.garrisonLeast).sort((a,b)=>bound(a)-bound(b)||(own?Math.abs(a.ready-feeds)-Math.abs(b.ready-feeds):b.might-a.might)||a.id.localeCompare(b.id))[0];
 if(fits)return {next:bound(fits)?C.release(w,[fits.id]).next:w,army:fits,size:fits.ready,whole:true,settled:!bound(fits)};
 const from=here.sort((a,b)=>b.ready-a.ready||a.id.localeCompare(b.id))[0],part=from&&detach(s,from.g,Math.min(feeds,Math.floor(from.ready*POLICY.garrisonMost)));if(!part||part.size<POLICY.garrisonLeast)return null;
 try{return {next:E.order(w,part.order),army:from,size:part.size,whole:false,settled:false}}catch{return null}}
const lasts=o=>o.months>=L.OUTLOOK_MONTHS?"for as long as it stays":"for about "+o.months+(o.months===1?" month":" months");
const IMPOSSIBLE=/No permitted route|Military passage|explicit hostile relationship|no longer exists|Objective is a hostile contact/i;
const cache=new WeakMap();
// At the walls of a fortress. Defenders who would be outmatched outside shut the gates, by the test that makes an army in
// the field fall back. A garrison comes out when it is as much stronger as an army has to be to attack in the field, or, with
// food for less than a month, when the odds are at least even. Besiegers take the surrender of a starved garrison, and give up a siege they go hungry at.
function shutter(w,hex){
 const x=root.EVSPlay.gates(w,hex);if(!x||root.EVSPlay.sallying(w,hex))return null;const s=w.state,stay=root.EVSPlay.holders(s,x.site,x.inside),here=(gs,f)=>[...new Set(gs.map(g=>g.owner))].flatMap(o=>forces(w,o,true)).filter(f),ids=new Set([...x.attackers,...x.inside].map(g=>g.id)),faction=x.inside.some(g=>g.owner===x.site.owner)?x.site.owner:x.inside[0].owner,
  foe=here(x.attackers,a=>a.hex===hex&&ids.has(a.id)),inside=here(x.inside,a=>a.hex===hex&&ids.has(a.id)),near=s.factions.filter(f=>rel(s,faction,f)==="allied").flatMap(f=>forces(w,f)).filter(a=>a.hex!==hex&&C.distance(a.hex,hex)<=2),
  daily=sum(stay,g=>S().demand(s,g)),days=Math.floor((x.site.stock+sum(stay,g=>g.stock))/Math.max(1,daily));
 return foe.length&&days>=POLICY.foodDays&&power(foe)>=(power(inside)+power(near))*ground(w,hex).k*POLICY.odds?{...x,faction,foe,ready:inside,days,leave:x.inside.length-stay.length}:null}
// The armies at the walls as fighting forces, and who speaks for a garrison.
const besiegedAt=(w,gs)=>{const ids=new Set(gs.map(g=>g.id));return [...new Set(gs.map(g=>g.command??g.owner))].flatMap(o=>forces(w,o,true)).filter(a=>ids.has(a.id))};
const sallier=z=>z.inside.some(g=>g.owner===z.site.owner)?z.site.owner:z.inside[0]?.owner;
function atWalls(w,faction,names){
 const s=w.state,out=[],add=(act,hex,gs,against,title,why)=>out.push({kind:"walls",act,key:act+":"+hex,ids:gs.map(g=>g.id),to:hex,against,title,why}),P=root.EVSPlay;
 for(const c of S().contacts(s)){
  const x=shutter(w,c.hex),z=P.siegeStatus(w,c.hex);
  if(x?.faction===faction)add("closeGates",c.hex,x.inside,x.attackers[0].owner,"Shut the gates of "+names.place(c.hex),fmt(sum(x.ready,a=>a.ready))+" ready would be outmatched by "+x.attackers[0].owner+", "+"about "+fmt(rough(sum(x.foe,a=>a.ready)))+" men, outside the walls. There is food inside for about "+x.days+" days"+(x.leave?", if "+(x.leave===1?"one army falls":x.leave+" armies fall")+" back first":"")+".");
  if(z&&sallier(z)===faction&&!z.starving&&P.canSally(w,c.hex)){
   const ours=besiegedAt(w,z.inside),foe=besiegedAt(w,z.attackers),r=power(ours)/(power(foe)*ground(w,c.hex).k||1),last=z.days<s.rules.monthDays;
   if(ours.length&&r>=(last?1:POLICY.odds))add("sally",c.hex,z.inside,z.siege.attacker,"Come out of "+names.place(c.hex)+" and fight",fmt(sum(ours,a=>a.ready))+" ready against about "+fmt(rough(sum(foe,a=>a.ready)))+" besiegers. "+odds(r)+"."+(last?" The food inside lasts about "+z.days+" more days.":"")+" If the garrison loses, it goes back inside.")}
  if(z?.siege.attacker!==faction||!z.quiet)continue;
  if(z.starving)add("acceptSurrender",c.hex,z.attackers,z.site.owner,"Accept the surrender of "+names.place(c.hex),"The defenders have gone a whole month without food.");
  else{const x=hungrySiege(w,faction,z),at=names.place(c.hex),go=spareBesiegers(w,z,x),rescue=breaksSiege(w,z);
   if(rescue){add("liftSiege",c.hex,z.attackers,z.site.owner,"Lift the siege of "+at,rescue.owner+"'s force near "+names.place(rescue.hex)+", about "+fmt(rough(rescue.people))+" men, and the garrison would together outmatch the besiegers. Fall back before they are caught between the two.");continue}
   if(go.armies.length)add("leaveSiege",c.hex,go.armies,z.site.owner,"Send "+(go.armies.length>1?go.armies.length+" armies":names.army(go.armies[0].id))+" away from the siege of "+at,(x?x.why+" ":"")+fmt(sum(go.stay,a=>a.ready))+" ready stay and keep the siege, enough against the garrison of "+fmt(rough(sum(go.inside,a=>a.ready)))+(go.near?" and "+go.near.owner+"'s force near "+names.place(go.near.hex):"")+". "+fmt(sum(go.armies,a=>a.ready))+" ready are free for something else"+(x?", and fewer mouths have to be fed outside the walls":"")+".");
   if(go.armies.length||!x)continue;
   if(x.hold)out.push({kind:"hold",hungry:true,key:"hold:"+c.hex,ids:z.attackers.map(g=>g.id),to:c.hex,against:z.site.owner,title:"Hold on at "+at,why:x.why+" Hold on: "+(x.loss>=.005?"until then about "+Math.max(1,Math.round(x.loss*100))+"% of the besiegers drop out from hunger and come back once they are fed":"hardly anyone drops out from hunger until then")+". Falling back would give the siege up."+(x.over?" But beware: "+x.over.owner+"'s force near "+names.place(x.over.hex)+", about "+fmt(rough(x.over.people))+" men, is strong enough to break the siege.":"")});
   else add("liftSiege",c.hex,z.attackers,z.site.owner,"Lift the siege of "+at,x.why+" "+"By then about "+Math.round(x.loss*100)+"% of the besiegers would have dropped out from hunger."+" Fall back now"+(x.carried>0?", while they still carry food for about "+x.carried+" days.":"."))}}
 return out}
// Which of the besiegers can leave: those who stay must beat the garrison if it comes out, also together with the strongest
// enemy force reported close by. Worked out for all besiegers at once, so that two allies do not both count on the other.
function spareBesiegers(w,z,hungry){ // hungry: what hungrySiege says of them all
 const s=w.state,faction=z.siege.attacker,none={armies:[]},at=besiegedAt(w,z.attackers),inside=besiegedAt(w,z.inside),k=ground(w,z.site.hex).k;if(at.length<2||!hungry&&z.days<s.rules.monthDays)return none;
 const near=hosts(w.state,enemies(w,faction).filter(f=>f.hex!==z.site.hex&&C.distance(f.hex,z.site.hex)<=POLICY.reliefHexes)).sort((a,b)=>b.might-a.might||a.hex.localeCompare(b.hex))[0],need=Math.max(power(inside)*POLICY.siegeOdds,near?(near.might+power(inside))*POLICY.odds:0)/k;
 let stay=at.slice();const armies=[];for(const a of at.slice().sort((a,b)=>b.might-a.might||a.id.localeCompare(b.id))){const rest=stay.filter(x=>x!==a);if(power(rest)>=need&&rest.some(x=>x.g.owner===faction)){stay=rest;armies.push(a)}}
 // Where food is short, some leave only if that lets the others see the siege through. Otherwise a few men more or less
 // are not worth an order.
 const left=hungry&&armies.length?hungrySiege(w,faction,{...z,attackers:stay.map(a=>a.g)}):null;
 return armies.length&&(hungry?!!left&&left.loss<=POLICY.siegeLoss&&hungry.loss-left.loss>=.02:sum(armies,a=>a.ready)>=sum(at,a=>a.ready)*POLICY.joinShare)?{armies,stay,inside,near}:none}
// An enemy force close by that would, together with the garrison, outmatch the besiegers and everyone near enough to help
// them, by as much as makes an army in the field fall back.
function breaksSiege(w,z){
 const s=w.state,faction=z.siege.attacker,hex=z.site.hex,ids=new Set(z.attackers.map(g=>g.id)),near=hosts(s,enemies(w,faction).filter(f=>f.hex!==hex&&C.distance(f.hex,hex)<=POLICY.reliefHexes)).sort((a,b)=>b.might-a.might||a.hex.localeCompare(b.hex))[0];if(!near)return null;
 const help=s.factions.filter(f=>rel(s,faction,f)==="allied").flatMap(f=>forces(w,f)).filter(a=>!ids.has(a.id)&&(C.distance(a.hex,hex)<=2||a.op?.target?.id===hex&&C.distance(a.hex,hex)<=POLICY.reliefHexes));
 return near.might+power(besiegedAt(w,z.inside))>=power([...besiegedAt(w,z.attackers),...help])*POLICY.odds?near:null}
// Besiegers who run short of food this month: does the fortress give in soon enough to go hungry for it? Defenders give in
// after one whole month without food. Each hungry month puts a small share of the besiegers out of action until they are fed.
function hungrySiege(w,faction,z){
 const s=w.state,ids=z.attackers.map(g=>g.id),md=s.rules.monthDays;if(!(sum(L.projectedRisk(w,ids),r=>r.gap)>0))return null;
 const need=sum(z.attackers,g=>S().demand(s,g))*md,stock=sum(z.attackers,g=>g.stock),stay=L.outlook(w,ids,z.site.hex),months=Math.ceil(z.days/md)+1;if(!need)return null;
 // Months of hunger until then, after what they carry, what lies in the depots in reach and what keeps coming in.
 const hungry=Math.max(0,months-(stock+(stay?.stock??0)+(stay?.monthly??0)*months)/need),loss=1-(1-s.rules.attritionPermille/1000)**hungry;
 // The strongest enemy force reported close by could come to the fortress's help. That is told, not decided on here.
 const near=hosts(w.state,enemies(w,faction).filter(f=>f.hex!==z.site.hex&&C.distance(f.hex,z.site.hex)<=POLICY.reliefHexes)).sort((a,b)=>b.might-a.might||a.hex.localeCompare(b.hex))[0],inside=besiegedAt(w,z.inside),over=!!near&&near.might+power(inside)>=power(besiegedAt(w,z.attackers))*(1-loss)*POLICY.odds;
 const carried=Math.floor(stock/(need/md));
 return {hold:loss<=POLICY.siegeLoss,loss,carried,over:over?near:null,
  why:(z.attackers.length>1?z.attackers.length+" armies are":"One army is")+" running out of food outside. The defenders "+(z.days>0?"have food for about "+z.days+" more days":"have none left")+" and give in after a whole month without any, "+(months>1?"in about "+months+" months":"at the end of this month")+"."}}
// All suggestions for one faction, most pressing first. names: {army(id), place(hex)} for the wording.
// planning: a state tried out to see what would be suggested in it, without looking for further wars.
function build(w,faction,names,planning=false){
 const s=w.state,all=forces(w,faction),each=afterBattle(s,faction,enemies(w,faction)),foes=hosts(w.state,each),out=[],used=new Set(),md=s.rules.monthDays;
 // An order no longer possible (a peace closed the way, or its target is gone) binds nobody.
 const dead=new Map();for(const a of all)if(a.op){const p=C.plan(s,a.g,a.op);if(p.problem&&IMPOSSIBLE.test(p.problem)){dead.set(a.id,a.op);a.op=null}}
 // A pursuit ends when the enemy has got away or has not been heard of for a month.
 for(const a of all)if(a.op?.kind==="attack"&&a.op.target.type==="group"&&!foes.some(f=>f.ids.includes(a.op.target.id)&&C.distance(f.hex,a.hex)<=POLICY.threatHexes))a.op=null;
 // An order carried out leaves its army free: it has fallen back, or the place it marched on is taken. An army that
 // built a depot guards it while an offensive is under way or the force it feeds is still abroad.
 const ours=new Set(s.sites.filter(d=>rel(s,faction,d.owner)==="allied").map(d=>d.hex)),pressing=all.some(a=>a.op?.kind==="attack"&&!(a.op.target.id===a.hex&&ours.has(a.hex))),held=new Set((s.genesis.sites??[]).filter(d=>rel(s,faction,d.owner)==="allied").map(d=>d.hex)),afield=all.some(a=>!a.op?.base&&!held.has(a.hex)),newest=lastStep(s,all.filter(a=>a.op?.base)),waits=a=>a.op.base&&(pressing||afield||s.turn-newest<POLICY.roadMonths);
 for(const a of all)if(a.op?.target.type==="hex"&&a.op.target.id===a.hex&&(a.op.base?!waits(a):a.op.kind!=="attack"||a.op.name.startsWith(HUNT)||ours.has(a.hex)))a.op=null;
 // One that has not come any nearer to a gathering, or to the place where it was to build a depot, for two months, perhaps
 // because the food on the way does not reach so far, holds up nobody else: the others would wait for it for ever.
 for(const a of all)if(a.op&&(a.op.base&&a.op.suggested?a.op.target.id!==a.hex:[GATHER,REGROUP].some(k=>a.op.name.startsWith(k)))&&s.turn-a.op.createdTurn>=POLICY.stallMonths&&!lately(s,a)){if(a.op.base)halt(w,faction,a.hex,a.op.target.id);a.op=null}
 // A march to a besieged ally ends when there is no siege left to break.
 const besieged=root.EVSPlay.sieges(w).filter(z=>z.quiet&&rel(s,faction,z.siege.attacker)==="hostile"&&z.inside.length&&z.inside.every(g=>rel(s,faction,g.owner)==="allied"));
 for(const a of all)if(a.op?.name.startsWith(RELIEVE)&&!besieged.some(z=>z.site.hex===a.op.target.id))a.op=null;
 // Once a depot stands, one army is guard enough for it and for the others close by: the smallest. The rest are free to go with the main force.
 const guards=[];for(const a of all.filter(a=>a.op?.base&&a.op.target.id===a.hex&&s.sites.some(d=>d.hex===a.hex)).sort((a,b)=>a.ready-b.ready||a.id.localeCompare(b.id)))if(guards.some(b=>C.distance(a.hex,b.hex)<=POLICY.guardHexes))a.op=null;else guards.push(a);
 // A second wave does not go on alone once the main force has been beaten or called back.
 const alone=new Map();if(!all.some(a=>a.op?.kind==="attack"&&!a.op.name.startsWith(WAVE)))for(const a of all)if(a.op?.name.startsWith(WAVE)){alone.set(a.id,a.op);a.op=null}
 // A garrison its own side has shut in threatens nobody outside and can't be got at. The siege deals with it.
 const shut=new Set(root.EVSPlay.sieges(w).filter(z=>z.quiet&&rel(s,faction,z.siege.attacker)==="allied").map(z=>z.site.hex));if(shut.size)foes.splice(0,foes.length,...hosts(w.state,each.filter(f=>!shut.has(f.hex))));
 const near=(a,b)=>C.distance(a,b),free=()=>all.filter(a=>!used.has(a.id)),halted=new Set(all.filter(a=>stuck(s,a)).map(a=>a.id)),idle=()=>free().filter(a=>!a.op||halted.has(a.id));
 // A few armies chasing a small enemy do not hold back the main force.
 const everyone=sum(all,a=>a.ready),chasing=new Set();for(const o of new Set(all.map(a=>a.op).filter(o=>o?.kind==="attack"&&o.target.type==="group"))){const xs=all.filter(a=>a.op===o);if(sum(xs,a=>a.ready)<=everyone*POLICY.chaseShare)for(const a of xs)chasing.add(a.id)}
 const small=x=>x.kind==="attack"&&sum(all.filter(a=>x.ids.includes(a.id)),a=>a.ready)<=everyone*POLICY.chaseShare;
 const push=x=>{x.faction=faction;x.passage??=[];x.ids??=[];x.hard=all.some(a=>a.hard&&x.ids.includes(a.id));x.name??=x.title;for(const id of x.ids)used.add(id);out.push(x)};
 // Other ready troops of its own and of allies close to a stack: an army is not outnumbered while they are beside it.
 // So do those besieging a fortress there, as far as they are stronger than the garrison they shut in.
 const friends=s.factions.filter(f=>f!==faction&&rel(s,faction,f)==="allied").flatMap(f=>forces(w,f)),outside=root.EVSPlay.sieges(w).filter(z=>z.quiet&&rel(s,faction,z.siege.attacker)==="allied").map(z=>({hex:z.site.hex,might:Math.max(0,power(besiegedAt(w,z.attackers))-power(besiegedAt(w,z.inside)))}));
 const beside=hex=>power([...all,...friends].filter(a=>a.hex!==hex&&near(a.hex,hex)<=2))+power(friends.filter(a=>a.hex===hex))+sum(outside.filter(z=>z.hex!==hex&&near(z.hex,hex)<=2),z=>z.might);
 // A relief that its allies have left alone, or that has shrunk too far, does not go on to meet the besiegers by itself.
 for(const z of besieged){const hex=z.site.hex,to=a=>a.op?.kind==="attack"&&a.op.target.id===hex,go=all.filter(a=>to(a)&&a.op.name.startsWith(RELIEVE)),f=go.length&&each.find(f=>f.hex===hex&&f.owner===z.siege.attacker);if(!f)continue;
  const still=a=>to(a)||!a.op&&go.some(b=>near(a.hex,b.hex)<=2); // allies beside them may get their orders later this month
  if(power([...go,...friends.filter(still),...besiegedAt(w,z.inside)])<f.might*ground(w,hex).k*POLICY.goOnOdds)for(const a of go){alone.set(a.id,a.op);a.op=null}}
 const who=a=>a.length===1?names.army(a[0].id):a.length+" armies",people=n=>"about "+fmt(rough(n))+" men",troops=a=>fmt(sum(a,x=>x.ready))+" ready";
 const homes=s.sites.filter(d=>rel(s,faction,d.owner)==="allied"),inside=new Set(s.groups.filter(g=>rel(s,faction,g.owner)==="hostile").map(g=>g.hex)),safe=hex=>!inside.has(hex)&&!foes.some(f=>near(f.hex,hex)<=2); // asked only of its own side's places, which know who stands in them: besiegers, or a people at war with it but not with its ally
 // Armies only moving up for a war not yet declared can be called on when an enemy threatens a town of their own.
 const moving=all.some(a=>a.op?.name.startsWith(MUSTER));if(moving&&foes.some(f=>homes.some(d=>d.owner===faction&&held.has(d.hex)&&near(d.hex,f.hex)<=POLICY.threatHexes)))for(const a of all)if(a.op?.name.startsWith(MUSTER))a.op=null;
 const refuge=(st,ok)=>{let best=null;const need=sum(st.armies,a=>S().demand(s,a.g))*md;
  for(const d of homes.filter(d=>d.hex!==st.hex&&safe(d.hex)&&S().spareFood(s,d)+(d.production??0)>=need&&ok(d)).sort((a,b)=>near(a.hex,st.hex)-near(b.hex,st.hex)).slice(0,4)){const r=S().route(s,faction,st.hex,d.hex);if(r?.edges&&(!best||r.cost<best.cost))best={d,cost:r.cost}}return best};
 const raise=ds=>sum(ds,d=>raises(s,d)*reputation(s,d.owner)); // the strength some lands can raise
 for(const x of atWalls(w,faction,names))push(x);
 // Diplomacy first: at most one proposal, and no new offensive while the faction asks for peace.
 const talk=root.EVSEnvoys?.build(w,faction,{foes:each,names,rough,guard:hex=>power([...all,...friends].filter(a=>near(a.hex,hex)<=2)),
  // The nearest enemy place of a people at war that it is too weak to take with the troops its lands, and those of its
  // allies in that war (and of a helper), can raise. Everyone knows this much.
  tooHard:(f,helper=null)=>{const lands=s.sites.filter(d=>d.owner===f&&(d.production??0)>0),far=d=>Math.min(...lands.map(h=>near(h.hex,d.hex)));if(!lands.length)return null;
   const goal=s.sites.filter(d=>rel(s,f,d.owner)==="hostile"&&((d.production??0)>0||d.fort>0)).map(d=>({d,far:far(d)})).sort((a,b)=>a.far-b.far||a.d.id.localeCompare(b.d.id))[0]?.d;if(!goal)return null;
   const side=s.factions.filter(x=>x===f||x===helper||rel(s,f,x)==="allied"&&rel(s,x,goal.owner)==="hostile"),there=s.sites.filter(d=>rel(s,f,d.owner)==="hostile"&&near(d.hex,goal.hex)<=POLICY.reliefHexes);
   return raise(s.sites.filter(d=>side.includes(d.owner)))<raise(there)*POLICY.odds?goal:null},
  // The nearest enemy place of a people whose enemies' lands together raise more than it and its allies in that war can
  // easily beat.
  outweighed:f=>{const lands=s.sites.filter(d=>d.owner===f&&(d.production??0)>0),foes=s.sites.filter(d=>rel(s,f,d.owner)==="hostile");if(!lands.length||!foes.length)return null;
   const far=d=>Math.min(...lands.map(h=>near(h.hex,d.hex))),goal=foes.map(d=>({d,far:far(d)})).sort((a,b)=>a.far-b.far||a.d.id.localeCompare(b.d.id))[0].d,side=s.factions.filter(x=>x===f||rel(s,f,x)==="allied"&&rel(s,x,goal.owner)==="hostile");
   return raise(foes)*POLICY.jointOdds>raise(s.sites.filter(d=>side.includes(d.owner)))?goal:null},
  // Whether a people is at war with nobody it could not easily beat.
  // The enemy place a people and its allies aim for, and who holds it.
  aim:f=>{const a=sharedAim(w,f,names,()=>false,true);return a&&{leader:a.leader,hex:a.hex,owner:s.sites.find(d=>d.hex===a.hex&&rel(s,f,d.owner)==="hostile").owner}},
  soldiers:f=>sum(s.sites.filter(d=>d.owner===f),d=>raises(s,d)),
  unhurried:f=>raise(s.sites.filter(d=>rel(s,f,d.owner)==="hostile"))*POLICY.jointOdds<=raise(s.sites.filter(d=>d.owner===f))})??[];for(const x of talk)push(x);
 if(!all.length)return out;
 const take=st=>{for(const d of s.sites.filter(d=>d.hex===st.hex&&rel(s,faction,d.owner)==="hostile")){
  const siege=d.fort>0&&!s.sieges.some(z=>z.site===d.id&&z.status==="active"),a=st.armies[0],order=siege?{kind:"siege",group:a.id,site:d.id,siege:"siege-"+(s.events.length+1)+"-"+d.id,reason:"Suggested orders: siege"}:{kind:"capture-site",group:a.id,site:d.id,evidence:"Referee approved "+faction+"'s suggestion: no enemy force holds "+(d.name??d.id),reason:"Suggested orders: capture"};
  try{E.order(w,order)}catch{continue}
  push({kind:"take",key:(siege?"siege:":"capture:")+d.id,ids:st.armies.map(a=>a.id),to:d.hex,order,against:d.owner,title:(siege?"Besiege ":"Take ")+names.place(d.hex),why:who(st.armies)+" ("+troops(st.armies)+") "+(siege?"stand before its walls.":"hold the ground and nobody defends it."+((d.production??0)>0?" As many as the town can feed stay as its garrison.":""))+(S().freedFor(s,faction,d)?" Once taken, it goes back to "+S().freedFor(s,faction,d)+", who held it when the war began.":"")});return true}
  return false};
 // The enemy place an army's order leads toward: an attack, the road there, or the gathering before it.
 const hostileTo=s.sites.filter(d=>rel(s,faction,d.owner)==="hostile").map(d=>d.hex),toward=a=>marchesOn(names,hostileTo,a);
 // An ally on its way to join this force before a common attack is waited for, a few months at most.
 const awaited=(hex,goal=null)=>friends.some(b=>b.op?.name.startsWith(GATHER)&&b.op.target.id!==b.hex&&near(b.op.target.id,hex)<=2&&s.turn-b.op.createdTurn<=POLICY.stallMonths&&lately(s,b)&&(h=>h&&(!goal||h===goal))(toward(b)));
 // 0. Towns taken in the war keep a garrison, unless it could not hold against an enemy close by, and so do its own
 // fortresses near the enemy.
 const garrison=new Set(),manned=new Set();
 // A small band stays at the depot it guards, and raiders where they lie in wait, while they have food and no enemy near is
 // too strong for them. Raiders who have stopped nothing for a month go home.
 // How near a stronger enemy may come before an army falls back: raiders and scouts keep closer to him, but a day's march off.
 const scare=xs=>xs.every(a=>a.g.light)?S().RAID_REACH:4;
 // Scouts wait for the look at who is watched below (5d).
 const scouts=free().filter(a=>/-scout-/.test(a.id)&&!a.op);for(const a of scouts)used.add(a.id);
 // Raiders, hunters and guards on their way get no other task, unless an enemy near them is too strong or they do not get on.
 for(const a of free().filter(a=>BAND.test(a.id)&&a.op&&!a.op.paused&&a.op.target.id!==a.hex&&s.turn-a.op.createdTurn<POLICY.stallMonths&&[RAID,HUNT,POST,SCOUT].some(k=>a.op.name.startsWith(k))))if(!foes.some(f=>near(f.hex,a.hex)<=scare([a])&&f.might>=a.might*POLICY.odds))used.add(a.id);
 for(const a of free().filter(a=>BAND.test(a.id)&&!a.op&&(homes.some(d=>d.hex===a.hex)?/-post-/.test(a.id):/-raid-/.test(a.id)&&(lately(s,a,1)||[...s.raids?.last??[],...s.raids?.now??[]].some(x=>x.band===a.id)))))if(!foes.some(f=>near(f.hex,a.hex)<=scare([a])&&f.might>=a.might*POLICY.odds)&&(S().livesOff(s,a.g)!==null||a.g.stock>=S().demand(s,a.g)*POLICY.foodDays||S().trainSources(s,a.g).length)){garrison.add(a.id);used.add(a.id)}
 for(const d of s.sites.filter(d=>d.owner===faction&&(d.production??0)>0)){
  const here=free().filter(a=>a.hex===d.hex);if(!here.length||!(d.fort>0)&&foes.some(f=>near(f.hex,d.hex)<=4&&f.might>=(power(here)+beside(d.hex))*POLICY.odds))continue;
  const m=man(w,faction,d.id);if(!m)continue;manned.add(d.hex);if(m.settled){garrison.add(m.army.id);used.add(m.army.id);continue}
  push({kind:"garrison",key:"garrison:"+d.id,ids:[m.army.id],to:d.hex,site:d.id,title:"Leave a garrison at "+names.place(d.hex),why:(m.whole?names.army(m.army.id)+" ("+fmt(m.size)+" ready) stays":fmt(m.size)+" soldiers of "+names.army(m.army.id)+" stay as an army of their own")+". "+(held.has(d.hex)?"Behind its walls so few can hold out for months, and the rest of the army is free to go.":"The town can feed that many for as long as they stay.")});
  // The rest of a divided army can get another order in the same month.
  if(!m.whole){const a=by(all,m.army.id);used.delete(a.id);for(const k of ["might","men"])a[k]*=1-m.size/a.ready;a.ready-=m.size}}
 // A besieged garrison on its side joins in when a relief army comes, so it counts with whoever marches there.
 const shutIn=new Map(root.EVSPlay.sieges(w).filter(z=>z.inside.length&&z.inside.every(g=>rel(s,faction,g.owner)==="allied")).map(z=>[z.site.hex,besiegedAt(w,z.inside)])),within=hex=>shutIn.get(hex)??[];
 const fell=new Set();for(let i=s.events.length-1;i>=0&&s.events[i].turn===s.turn;i--)if(s.events[i].kind==="retreat")fell.add(s.events[i].group);
 // Who is known to defend a place. Everyone known to be about it or close enough to come to its help counts, and so does a beaten
 // enemy who has got away and may have gone there; so does the army met in the last battle there, if that was stronger.
 const known=enemies(w,faction,POLICY.memoryDays),fled=enemies(w,faction,POLICY.fledDays,true);
 const defence=(hex,now=false)=>{const about=[...(now?afterBattle(s,faction,known):known).filter(f=>near(f.hex,hex)<=(f.age<=POLICY.fledDays?POLICY.reliefHexes:POLICY.aboutHexes)),...fled.filter(f=>near(f.hex,hex)<=POLICY.fledHexes)],seen=about.length?{...together(s,about),age:Math.min(...about.map(f=>f.age))}:null,last=now?(m=>m&&m.age>POLICY.reportDays?m:null)(met(s,faction,hex)):met(s,faction,hex),battle=!!last&&last.might>(seen?.might??0),foe=battle?last:seen;
  return {battle,foe:foe&&{...foe,might:foe.might*ground(w,hex).k}}};
 // 0a. A large force that has lost part of its strength goes on while it is at least as strong as the defenders. If not, the
 // armies still in the field come together at the place nearest the front that can feed them, out of the enemy's reach, and
 // wait there for a better chance. A small force with no hope even together, or any with no food there, goes home.
 const nearFront=(camps,goal,mass)=>{const ids=camps.flatMap(st=>st.armies.map(a=>a.id));
  return [...new Set([...camps.map(st=>st.hex),...s.sites.filter(d=>(homes.includes(d)||s.permissions.some(p=>p.actor===faction&&p.owner===d.owner&&p.transit&&p.supply))&&near(d.hex,camps[0].hex)<=POLICY.supportHexes).map(d=>d.hex)])]
   .filter(h=>!inside.has(h)&&!foes.some(f=>near(f.hex,h)<=POLICY.threatHexes&&f.might*POLICY.odds>=mass)&&(L.outlook(w,ids,h)?.months??0)>=POLICY.gatherMonths)
   .map(hex=>({hex,days:Math.max(...camps.map(st=>st.hex===hex?0:(r=>r?.edges?r.cost:Infinity)(S().route(s,faction,st.hex,hex))))})).filter(x=>x.days<=POLICY.roadDays).sort((a,b)=>near(a.hex,goal)-near(b.hex,goal)||a.days-b.days||a.hex.localeCompare(b.hex))};
 for(const goal of new Set(all.filter(a=>a.op?.kind==="attack"&&a.op.target.type==="hex"&&a.op.name.startsWith(MARCH)).map(a=>a.op.target.id))){
  const name=names.place(goal),of=a=>a.op?.kind==="attack"&&a.op.target.id===goal||a.op?.base&&a.op.target.id!==a.hex&&(a.op.name==="Supply depot for "+name),force=free().filter(of),{foe}=defence(goal,true); // an enemy just beaten needs a month to gather again
  if(!foe||force.length<2||force.some(a=>near(a.hex,goal)===0))continue;
  const beside=[...friends.filter(a=>near(a.hex,goal)<=POLICY.reliefHexes||a.op?.target.id===goal),...within(goal)];
  // Nobody who has lost nothing yet turns aside for less than would make an army fall back.
  const hurt=force.some(a=>a.back>0)||s.events.some(e=>e.turn>=s.turn-POLICY.stallMonths&&e.kind==="retreat"&&all.some(a=>a.id===e.group&&near(a.hex,goal)<=POLICY.raidHexes));
  if(power([...force,...beside])*(hurt?1:POLICY.odds)>=foe.might*POLICY.goOnOdds)continue;
  const camps=stacks([...force,...free().filter(a=>!of(a)&&!a.op&&!homes.some(d=>d.hex===a.hex)&&force.some(b=>near(a.hex,b.hex)<=POLICY.supportHexes))]),go=camps.flatMap(st=>st.armies),ids=go.map(a=>a.id),mass=power(go)+sum(go,a=>a.back),shared=(power([...go,...beside])+sum(go,a=>a.back))*POLICY.odds>=foe.might||sum(go,a=>a.ready+a.back)>=everyone*POLICY.chaseShare; // a large part of all its troops stays near the front
  const spots=shared?nearFront(camps,goal,mass):[];
  const tell=cap(people(foe.people))+" of the enemy are known to defend "+name+", too many for the "+troops(force)+" on the way there. ";
  if(spots.length){const at=spots[0],wait=stay=>who(go)+" ("+troops(go)+") come together at "+names.place(at.hex)+stay+", where they can be fed, and go on when the odds are better.";
   push({kind:"regroup",key:"regroup:"+goal+":"+at.hex,ids,to:at.hex,title:REGROUP+name+" at "+names.place(at.hex),why:tell+wait(at.days?", at most "+at.days+" days' march away":"")});continue}
  // Where no one place can feed them all, as many as possible come together at one and the others at the next, each part
  // out of reach of an enemy too strong for it.
  const parts=new Map(),rest=shared?camps.slice():[],reach=new Map(rest.map(st=>[st,nearFront([st],goal,power(st.armies)+sum(st.armies,a=>a.back))]));
  while(rest.length){let best=null;
   for(const hex of new Set(rest.flatMap(st=>reach.get(st).map(x=>x.hex)))){if(parts.has(hex))continue;const from=rest.map(st=>({st,days:reach.get(st).find(x=>x.hex===hex)?.days})).filter(x=>x.days!==undefined).sort((a,b)=>a.days-b.days||a.st.hex.localeCompare(b.st.hex)),p={hex,camps:[],ids:[],n:0,days:0};
    for(const {st,days} of from){const ids=[...p.ids,...st.armies.map(a=>a.id)];if(p.ids.length&&!((L.outlook(w,ids,hex)?.months??0)>=POLICY.gatherMonths))continue;p.camps.push(st);p.ids=ids;p.n+=sum(st.armies,a=>a.ready+a.back);p.days=Math.max(p.days,days)}
    if(!best||p.n>best.n||p.n===best.n&&(p.days-best.days||near(hex,goal)-near(best.hex,goal)||hex.localeCompare(best.hex))<0)best=p}
   if(!best)break;parts.set(best.hex,best);for(const st of best.camps)rest.splice(rest.indexOf(st),1)}
  for(const [hex,p] of parts){const part=go.filter(a=>p.ids.includes(a.id));push({kind:"regroup",key:"regroup:"+goal+":"+hex,ids:p.ids,to:hex,title:REGROUP+name+" at "+names.place(hex),why:tell+"No one place near the front can feed them all. "+who(part)+" ("+troops(part)+") "+(part.length>1?"wait":"waits")+" at "+names.place(hex)+(p.days?", at most "+p.days+" days' march away":"")+", where "+(part.length>1?"they":"it")+" can be fed, until the odds are better."})}
  for(const st of shared?rest:camps){const back=refuge(st,d=>!foes.some(f=>near(f.hex,d.hex)<near(f.hex,st.hex)&&near(f.hex,d.hex)<=POLICY.threatHexes));if(back)push({kind:"withdraw",key:"giveup:"+goal+":"+st.hex,ids:st.armies.map(a=>a.id),to:back.d.hex,title:"Fall back to "+names.place(back.d.hex),why:tell+(shared?"No place near the front can feed them all while they wait. ":"Even with everyone near, the odds would be poor. ")+back.cost+" days' march."+HUNGRY})}
 }
 // An enemy force is not gone after where his armies close enough to help it are together stronger than its own side's there.
 const lured=hex=>{if(!hex)return false; // nothing is known of him now, or he is shut in
  const his=each.filter(f=>!shut.has(f.hex)&&near(f.hex,hex)<=POLICY.reliefHexes);return his.length>1&&power([...all,...friends].filter(a=>near(a.hex,hex)<=POLICY.reliefHexes))<together(s,his).might*POLICY.goOnOdds};
 // While its force comes together, no part of it near the meeting place goes off by itself after an enemy who is on enemy
 // land, or far from the towns and depots of its side.
 const landOf=new Map(s.hexes.map(h=>[h.id,h.owner]));
 const meeting=[...new Set(all.filter(a=>a.op?.name.startsWith(GATHER)&&a.op.target.id!==a.hex&&s.turn-a.op.createdTurn<=POLICY.stallMonths&&(a.op.createdTurn===s.turn||lately(s,a))).map(a=>a.op.target.id))];
 const staysPut=(from,hex)=>meeting.some(h=>near(h,from)<=POLICY.supportHexes)&&(rel(s,faction,landOf.get(hex)??faction)==="hostile"||!homes.some(d=>near(d.hex,hex)<=POLICY.campHexes));
 for(const a of all)if(a.op?.kind==="attack"&&a.op.target.type==="group"&&(hex=>lured(hex)||!!hex&&staysPut(a.hex,hex))(foes.find(f=>f.ids.includes(a.op.target.id))?.hex)){alone.set(a.id,a.op);a.op=null}
 // A town a reported enemy threatens, and who can defend it: those there or on their way, and as many more as it takes. Whoever
 // falls back this month counts where it goes to, not where it was.
 const heads=(a,d)=>{const x=out.find(x=>x.kind==="withdraw"&&x.ids.includes(a.id));return x?near(x.to,d.hex)<=2:near(a.hex,d.hex)<=2||a.op?.target?.id===d.hex};
 const threatened=f=>homes.filter(d=>d.owner===faction&&!besieged.some(z=>z.site.hex===d.hex)&&near(d.hex,f.hex)<=POLICY.threatHexes).sort((a,b)=>near(a.hex,f.hex)-near(b.hex,f.hex)||(b.production??0)-(a.production??0))[0];
 // Depots and towns gained in the war are not each defended by a part of the force, which would march from one to the next:
 // everyone makes a stand together at the one where most of its strength close by already is, if that place feeds it. One that is safe with those it has stays as it is.
 const by2=d=>all.filter(a=>heads(a,d)),mass=d=>power(by2(d))+sum(outside.filter(z=>near(z.hex,d.hex)<=2),z=>z.might);
 const menaced=f=>{const d=threatened(f);if(!d||held.has(d.hex)||mass(d)*ground(w,d.hex).k>=f.might)return d;
  return homes.filter(x=>x.owner===faction&&!held.has(x.hex)&&!besieged.some(z=>z.site.hex===x.hex)&&near(x.hex,d.hex)<=POLICY.reliefHexes).map(x=>({x,n:mass(x)})).sort((a,b)=>b.n-a.n||near(a.x.hex,d.hex)-near(b.x.hex,d.hex)||a.x.hex.localeCompare(b.x.hex)).find((c,i,cs)=>i===cs.length-1||c.n>0&&(L.outlook(w,by2(c.x).map(a=>a.id),c.x.hex)?.months??0)>=1).x};
 const defenders=(d,f,days)=>{const there=[...all,...friends].filter(a=>heads(a,d)),up=ground(w,d.hex).k,guard=(power(there)+sum(outside.filter(z=>near(z.hex,d.hex)<=2),z=>z.might))*up,pick=[];let gap=f.might-guard;
  const fed=xs=>held.has(d.hex)||(L.outlook(w,[...there.filter(a=>all.includes(a)),...xs].map(a=>a.id),d.hex)?.months??0)>=1;
  if(gap>0)for(const st of stacks(idle().filter(a=>near(a.hex,d.hex)>2)).sort((a,b)=>near(a.hex,d.hex)-near(b.hex,d.hex))){const r=S().route(s,faction,st.hex,d.hex);if(!r?.edges||r.cost>days)continue;for(const a of st.armies)if(gap>0&&fed([...pick,a])){pick.push(a);gap-=a.might*up}if(gap<=0)break}
  const stand=(guard+power([...within(d.hex),...pick])*up)/f.might;
  return {there,guard,pick,stand,holds:stand>=(held.has(d.hex)?.5:.8)}}; // too few to make a stand, or not worth one at a place taken in the war
 // 1. Reported enemies close to an army: attack, or fall back. An undefended enemy settlement it stands in comes first.
 for(const st of stacks(free())){
  const f=foes.find(f=>near(f.hex,st.hex)<=POLICY.threatHexes&&f.people>0);if(!f)continue;
  const up=ground(w,f.hex),seen=f.owner+" "+(f.exact?"at ":"near ")+names.place(f.hex)+", "+people(f.people);
  const engaged=st.armies.some(a=>a.op?.kind==="attack"&&(!halted.has(a.id)||f.ids.includes(a.op.target.id))); // an offensive is not broken up to chase someone, nor a chase that got nowhere begun again
  if(f.might<(st.might+beside(st.hex))*POLICY.odds&&take(st))continue;
  if(f.might<st.might*POLICY.odds&&awaited(st.hex))continue;
  const road=way(s,faction,st.hex,f.hex),fed=!!road&&!st.armies.some(a=>dead.get(a.id)?.target.id===f.first)&&st.armies.every(a=>a.g.stock>=S().demand(s,a.g)*road.route.cost);
  if(fed&&power([...st.armies,...within(f.hex)])>=f.might*up.k*POLICY.odds&&f.age<=R().POLICY.refreshDays&&!lured(f.hex)){if(engaged||staysPut(st.hex,f.hex))continue;
   // An army that has fallen back this month, beaten or because no battle was played, does not turn straight round.
   if(near(f.hex,st.hex)<=2&&st.armies.some(a=>fell.has(a.id)))continue;
   // As many as it takes to win clearly; the others stay with the main force.
   // Armies from several places go against one enemy as one order; once those chosen are enough, no more are sent.
   const same=out.find(x=>x.kind==="attack"&&x.target===f.first),before=same?all.filter(a=>same.ids.includes(a.id)):[];
   const go=before.slice();for(const a of st.armies.slice().sort((a,b)=>a.ready-b.ready||a.id.localeCompare(b.id))){if(power([...go,...within(f.hex)])>=f.might*up.k*POLICY.chaseOdds)break;go.push(a)}
   if(!go.length)continue; // nobody there is fit to fight, so there is nobody to beat either
   if(same&&go.length===before.length)continue;if(same){out.splice(out.indexOf(same),1);road.passage=[...new Set([...same.passage,...road.passage])]}
   push({kind:"attack",key:same?.key??"attack:"+f.first+":"+st.hex,ids:go.map(a=>a.id),to:f.hex,target:f.first,against:f.owner,passage:road.passage,title:"Attack the enemy "+(f.exact?"at ":"near ")+names.place(f.hex),why:who(go)+" ("+troops(go)+") against "+seen+". "+(within(f.hex).length?"The besieged garrison, "+fmt(sum(within(f.hex),a=>a.ready))+" ready, joins in. ":"")+odds(power([...go,...within(f.hex)])/(f.might*up.k))+manForMan(soldiers(go),f)+"."+besides(go,up)});continue}
  // Whether a relief is strong enough was weighed above with everyone in it, so its first armies do not turn back by themselves.
  if(st.armies.some(a=>a.op?.name.startsWith(RELIEVE)&&near(f.hex,a.op.target.id)<=2))continue;
  // Armies already on their way to where their force comes together keep going.
  if(st.armies.every(a=>a.op?.name.startsWith(REGROUP)&&a.op.target.id!==a.hex&&near(a.op.target.id,f.hex)>near(a.hex,f.hex)))continue;
  if(f.might>=(st.might+beside(st.hex))*ground(w,st.hex).k*POLICY.odds&&near(f.hex,st.hex)<=scare(st.armies)&&!st.armies.every(a=>a.op?.kind==="withdraw")&&!homes.some(d=>d.hex===st.hex&&d.fort>0)){
   // It stays by a town of its own when enough others reach it before the enemy can to make a stand together: they are sent below.
   const town=menaced(f),march=town&&near(town.hex,st.hex)<=2&&S().route(s,f.owner,f.hex,town.hex);
   if(march?.edges&&(x=>x.pick.length>0&&x.holds)(defenders(town,f,march.cost)))continue;
   // A part of a larger force falls back on the rest of it, if together they can stand and be fed there.
   const main=stacks(all.filter(a=>!st.armies.includes(a)&&near(a.hex,st.hex)<=POLICY.supportHexes)).find(m=>near(m.hex,st.hex)>2&&near(m.hex,f.hex)>near(st.hex,f.hex)&&!homes.some(d=>d.hex===m.hex&&held.has(d.hex))&&(power([...m.armies,...st.armies])+beside(m.hex))*POLICY.odds>f.might&&(L.outlook(w,[...m.armies,...st.armies].map(a=>a.id),m.hex)?.months??0)>=1),join=main&&S().route(s,faction,st.hex,main.hex);
   // A large part of all its troops does not go home either while a place near the front can feed it.
   const mates=main?[]:[st,...stacks(all.filter(a=>!st.armies.includes(a)&&near(a.hex,st.hex)<=POLICY.supportHexes&&!homes.some(d=>d.hex===a.hex)))],scattered=sum(mates.flatMap(x=>x.armies),a=>a.back),spot=sum(mates,x=>x.ready)+scattered>=everyone*POLICY.chaseShare&&nearFront(mates,st.hex,power(mates.flatMap(x=>x.armies))+scattered).find(x=>x.hex!==st.hex);
   const back=join?.edges?{d:{hex:main.hex},cost:join.cost,main}:spot?{d:{hex:spot.hex},cost:spot.days}:refuge(st,d=>near(d.hex,f.hex)>near(st.hex,f.hex));const d=s.forwardDepots&&s.sites.find(d=>d.hex===st.hex&&rel(s,faction,d.owner)==="hostile"),order=d&&{kind:"burn-depot",group:st.armies[0].id,site:d.id,evidence:"Referee approved "+faction+"'s suggestion to burn the stores",reason:"Suggested orders: burn the stores"};let burn=null;if(order&&d.stock>0)try{E.order(w,order);burn=order}catch{}
   if(back)push({kind:"withdraw",...(burn?{order:burn}:{}),key:"withdraw:"+f.first+":"+st.hex,ids:st.armies.map(a=>a.id),to:back.d.hex,title:"Fall back to "+(back.main?"the main force at ":"")+names.place(back.d.hex),why:who(st.armies)+" ("+troops(st.armies)+") would be outmatched by "+seen+manForMan(st,f)+(burn?". It burns the enemy's stores here first":"")+". "+back.cost+" days' march."+HUNGRY})}
 }
 // Land that was theirs or an ally's when the war began: they defend it before anything else, and always want it back.
 // An outpost taken since, too far gone to save, does not keep everyone else at home.
 const ancestral=new Set((s.genesis.sites??[]).filter(d=>rel(s,faction,d.owner)==="allied").map(d=>d.id));
 // Food a month that trains can bring to a place, less what they eat on the way. Counts fields, never the enemy's stores
 // or the whereabouts of its armies.
 const T=s.trains,feeds=(o,hex,skip)=>{const sites=skip?s.sites.filter(d=>d.id!==skip):s.sites,view={...s,groups:[],sites},from=S().trainSources(view,{owner:o,hex});let n=0;for(const x of from){const d=by(sites,x.site);n+=(d.production??0)*Math.max(0,1e8-T.lossPermillePer100km*x.hexes*T.metresPerHex)/1e8}return {n,from}};
 // Places it can know of: named or yielding ones, those on land that was its own or an ally's, whose people see them, and
 // those close to a reported enemy or to its own side.
 const heard=d=>(d.production??0)>0||d.fort>0||d.name||rel(s,faction,firstOwner(s,d.hex))==="allied"||known.some(f=>C.distance(f.hex,d.hex)<=2)||[...all,...friends].some(a=>C.distance(a.hex,d.hex)<=POLICY.threatHexes);
 // An army too strong to meet is beaten through its food: take the depot or town whose loss would leave it hungry.
 const cutRoad=(edge,lost)=>{
  const allied=s.sites.filter(d=>rel(s,faction,d.owner)==="allied"),wanted=[...homes.filter(d=>ancestral.has(d.id)),...allied],free2=idle().filter(a=>!homes.some(d=>d.hex===a.hex&&d.fort>0)||lost);if(!free2.length||!s.trains?.rangeKm)return false;
  // Its own armies near the enemy count, and those of allies only where they stand close enough to fight beside them.
  const meets=f=>power([...all.filter(a=>C.distance(a.hex,f.hex)<=POLICY.supportHexes),...friends.filter(a=>C.distance(a.hex,f.hex)<=POLICY.threatHexes)]);
  const threats=hosts(w.state,known.filter(f=>f.age<=POLICY.fledDays)).filter(f=>f.might>0&&f.might*edge>meets(f)&&wanted.some(d=>C.distance(d.hex,f.hex)<=POLICY.raidHexes)).sort((a,b)=>b.might-a.might||a.hex.localeCompare(b.hex));
  // Whoever has lost a town knows who holds it, though not how many they are.
  if(lost)for(const d of s.sites)if(ancestral.has(d.id)&&rel(s,faction,d.owner)==="hostile"&&!known.some(f=>C.distance(f.hex,d.hex)<=POLICY.threatHexes))threats.push({owner:d.owner,hex:d.hex,people:0,might:0,unseen:true});
  const camps=stacks(free2);
  for(const threat of threats.slice(0,4)){const full=feeds(threat.owner,threat.hex);if(!full.n)continue;const need=threat.people*md;let best=null;
   for(const x of full.from){const d=by(s.sites,x.site);if(rel(s,faction,d.owner)!=="hostile"||d.fort>0||C.distance(d.hex,threat.hex)<=2||!heard(d)||camps.some(st=>st.hex===d.hex))continue;
    const left=feeds(threat.owner,threat.hex,d.id).n;if(left>full.n*(1-POLICY.cutShare)&&!(full.n>=need&&left<need))continue;
    const guard=sum(known.filter(f=>C.distance(f.hex,d.hex)<=2),f=>f.might);
    for(const st of camps){const r=way(s,faction,st.hex,d.hex),score=r&&left/full.n+r.route.cost/POLICY.cutDays/2;if(!r||r.route.cost>POLICY.cutDays||best&&score>=best.score||r.route.path?.some(h=>!threat.unseen&&C.distance(h,threat.hex)<=2))continue;
     const pick=[];let m=0,n=0;const enough=()=>m>=guard*POLICY.odds&&n>=everyone*POLICY.scoutShare;for(const a of st.armies.slice().sort((a,b)=>a.ready-b.ready||a.id.localeCompare(b.id))){if(enough())break;pick.push(a);m+=a.might;n+=a.ready}if(!enough())continue;
     const eats=sum(pick,a=>S().demand(s,a.g)),stay=L.outlook(w,pick.map(a=>a.id),d.hex,{rights:r.passage,site:d.hex}),fields=(d.production??0)*(s.military?.captured?.permille??0)/1000;
     if(!stay?.months&&r.route.cost>md&&!(r.route.cost<=POLICY.roadDays&&fields>=eats*md))continue;best={d,pick,r,score,cost:r.route.cost,guard,left:left/full.n}}}
   if(!best)continue;
   push({kind:"cut",key:"cut:"+best.d.hex,ids:best.pick.map(a=>a.id),to:best.d.hex,passage:best.r.passage,against:best.d.owner,title:"Cut the enemy's supply road at "+names.place(best.d.hex),why:who(best.pick)+" ("+troops(best.pick)+"). "+(threat.unseen?threat.owner+" has taken "+names.place(threat.hex)+" with an army nobody has counted":threat.owner+"'s force near "+names.place(threat.hex)+", "+people(threat.people)+", is too strong to meet head on")+". Without this place it would lose about "+Math.round((1-best.left)*100)+"% of the food that can reach it. "+(best.guard?"Its guard is weaker than this force":"Nobody is known to guard it")+". "+best.cost+" days' march."});return true}
  return false};
 // Outmatched even with everyone near: the road is cut rather than a stand made that will probably be lost.
 cutRoad(1,false);
 // 2. Settlements a reported enemy threatens and nobody near is strong enough to hold.
 // A town already shut in by besiegers is the relief's business, further down.
 const sent=new Set();for(const f of [...foes].sort((a,b)=>b.might-a.might||a.hex.localeCompare(b.hex))){
  const d=menaced(f);if(!d)continue;
  if(sent.has(d.hex))continue;const {there:near2,guard,pick,stand,holds}=defenders(d,f,held.has(d.hex)?POLICY.defendDays:POLICY.reliefDays);if(guard>=f.might||!holds)continue;
  sent.add(d.hex);
  if(pick.length)push({kind:"defend",key:"defend:"+d.id,ids:pick.map(a=>a.id),to:d.hex,title:"Defend "+names.place(d.hex),why:f.owner+" reported "+(f.exact?"at ":"near ")+names.place(f.hex)+", "+people(f.people)+". "+(near2.length?fmt(sum(near2,a=>a.ready))+" ready there now":"No army is there now")+"; send "+who(pick)+" ("+troops(pick)+"). "+odds(stand).replace("The odds","With them there, the odds").replace("its favour","their favour").replace("against it","against them")+manForMan(soldiers(pick),f)+"."+besides([...near2,...pick])});
 }
 // 3. Enemy settlements an army is standing in: besiege a fortress, take an open one.
 for(const st of stacks(free()))take(st);
 // 4. Hungry armies get a depot built behind them, or go back to food. Raiders and scouts on their way knew what they carried.
 const granted=o=>s.permissions.some(p=>p.actor===faction&&p.owner===o&&p.transit&&p.supply),reach=s.trains?.haulage?Math.floor(s.trains.rangeKm*1000/s.trains.metresPerHex):0;
 const gaps=new Map(L.projectedRisk(w,all.map(a=>a.id)).map(r=>[r.id,r.gap]));
 for(const st of stacks(free().filter(a=>!(a.g.light&&a.op&&a.op.kind!=="withdraw"&&a.op.target.id!==a.hex)).filter(a=>gaps.get(a.id)>0||!a.op&&a.g.stock<S().demand(s,a.g)*POLICY.foodDays&&!homes.some(d=>d.hex===a.hex)&&!S().trainSources(s,a.g).length))){
  // A depot already being built close by will feed them; otherwise one army of several can step back and build it.
  // Its builder has to be getting there: one that has not marched for some time is hungry itself and builds nothing.
  if(reach&&all.some(a=>a.op?.base&&(s.turn-a.op.createdTurn<POLICY.stallMonths||lately(s,a))&&near(a.op.target.id,st.hex)<=reach&&!s.sites.some(d=>d.hex===a.op.target.id))){
   if(st.armies.some(a=>gaps.get(a.id)>0))out.push({kind:"hold",hungry:true,key:"wait:"+st.hex,faction,ids:[],passage:[],to:st.hex,title:"Wait for the depot near "+names.place(st.hex),why:who(st.armies)+" ("+troops(st.armies)+") will run out of food this month, but a depot that can feed "+(st.armies.length>1?"them":"it")+" is on its way or being built. A month of hunger puts about "+Math.round(s.rules.attritionPermille/10)+"% of the soldiers out of action until they are fed again."});continue}
  const spare=st.armies.length>1&&st.armies.every(a=>!a.op||a.op.target?.id===st.hex)?st.armies.slice().sort((a,b)=>a.ready-b.ready||a.id.localeCompare(b.id))[0]:null,plan=spare?L.supplyBase(w,st.armies.map(a=>a.id),st.hex,{avoid:foes.map(f=>f.hex)}):null;
  if(plan){push({kind:"base",key:"base:"+st.hex,ids:[spare.id],to:plan.hex,passage:plan.rights.filter(o=>!granted(o)),base:{hex:plan.hex,owner:plan.owner,ids:[spare.id]},title:"Build a supply depot at "+names.place(plan.hex),name:names.place(st.hex),why:who([spare])+" steps back to build it. Supply trains can then feed the force at "+names.place(st.hex)+" "+lasts(plan.outlook)+". It goes hungry until the depot is ready, about a month."});for(const a of st.armies)used.add(a.id);continue}
  // Better a place whose food is not already eaten by others, or it would be sent on again next month.
  const spares=d=>(L.outlook(w,st.armies.map(a=>a.id),d.hex)?.months??0)>=POLICY.gatherMonths,home=refuge(st,spares)??refuge(st,()=>true),
   // Nor all the way home where a people that feeds its armies has enough for them on nearer ground.
   guest=nearFront([st],st.hex,st.might).filter(x=>x.hex!==st.hex&&!(x.days>=home?.cost)).sort((a,b)=>a.days-b.days||a.hex.localeCompare(b.hex))[0],back=guest?{d:{hex:guest.hex},cost:guest.days}:home;
  if(!back||st.armies.every(a=>a.op?.target?.id===back.d.hex&&(a.op.hungry||a.op.kind==="withdraw")))continue;
  // Those on their way to where their force comes together find food there, and sooner than at home.
  if(st.armies.every(a=>a.op?.name.startsWith(REGROUP)&&a.op.target.id!==a.hex&&a.op.target.id===st.armies[0].op.target.id)&&((r=>r?.edges?r.cost:Infinity)(S().route(s,faction,st.hex,st.armies[0].op.target.id)))<=back.cost)continue;
  push({kind:"food",key:"food:"+st.hex,ids:st.armies.map(a=>a.id),to:back.d.hex,title:"Fall back to food at "+names.place(back.d.hex),why:who(st.armies)+" will run out of food where "+(st.armies.length>1?"they stand":"it stands")+". "+back.cost+" days' march."+HUNGRY})}
 // An army left on the land of a side that has made peace goes home. It needs that side's leave to cross its land.
 for(const st of stacks(free().filter(a=>!a.op||a.op.kind==="attack"))){
  const owner=landOf.get(st.hex);if(!owner||!s.factions.includes(owner)||rel(s,faction,owner)!=="neutral"||s.permissions.some(p=>p.actor===faction&&p.owner===owner&&p.transit))continue;
  const back=homes.filter(d=>d.owner===faction&&safe(d.hex)).sort((a,b)=>near(a.hex,st.hex)-near(b.hex,st.hex)||a.id.localeCompare(b.id)).slice(0,3).map(d=>({d,way:way(s,faction,st.hex,d.hex)})).find(x=>x.way);if(!back)continue;
  push({kind:"return",key:"leave:"+st.hex,ids:st.armies.map(a=>a.id),to:back.d.hex,passage:back.way.passage,title:"Go home to "+names.place(back.d.hex),why:who(st.armies)+(st.armies.length>1?" stand":" stands")+" on "+owner+"'s land, and the two are not at war. "+back.way.route.cost+" days' march."})}
 // A distant goal in a war that an ally stands much closer to: this people only joins in.
 const gapTo=(f,hex)=>Math.min(Infinity,...s.sites.filter(d=>d.owner===f&&(d.production??0)>0).map(d=>near(d.hex,hex))),jointFor=(f,hex)=>{const owner=s.sites.find(d=>d.hex===hex&&rel(s,f,d.owner)==="hostile")?.owner;
  return owner?s.factions.filter(x=>x!==f&&rel(s,f,x)==="allied"&&rel(s,x,owner)==="hostile"&&gapTo(x,hex)+POLICY.supportHexes<=gapTo(f,hex)).sort((a,b)=>gapTo(a,hex)-gapTo(b,hex)||a.localeCompare(b))[0]??null:null},joint=(hex,days)=>days>POLICY.jointDays?jointFor(faction,hex):null;
 let joining=all.some(a=>{const h=toward(a);return h&&!!joint(h,Infinity)});
 // 5. One offensive at a time against the nearest enemy settlement, from the strongest idle stack, leaving a home guard.
 const builders=all.filter(a=>a.op?.base),planned=[...new Set(builders.map(a=>a.op.target.id))].filter(h=>!s.sites.some(d=>d.hex===h));
 // Who stays: enough to face every enemy known to be able to reach a town of its own, except the one it marches
 // against, and at least a small share, which builds and guards the supply road where there is one.
 // A request for peace comes before new attacks, unless it was skipped.
 const putOff=x=>(w.command?.advice?.skipped??[]).some(k=>k.key===faction+"|"+x.key&&(k.turn===s.turn||k.until>s.turn));
 const towns=homes.filter(d=>d.owner===faction&&ancestral.has(d.id)&&((d.production??0)>0||d.fort>0));
 const athome=a=>towns.some(d=>near(d.hex,a.hex)<=POLICY.raidHexes);
 const staying=goal=>{const keep=new Set(garrison),spare=new Set();
  for(const f of [...known].sort((a,b)=>b.might-a.might||a.hex.localeCompare(b.hex))){if(near(f.hex,goal)<=POLICY.reliefHexes)continue;const d=towns.filter(d=>near(d.hex,f.hex)<=POLICY.raidHexes).sort((a,b)=>near(a.hex,f.hex)-near(b.hex,f.hex)||a.id.localeCompare(b.id))[0];if(!d)continue;
   let gap=f.might/POLICY.odds-power(friends.filter(a=>near(a.hex,d.hex)<=2))-power(all.filter(a=>keep.has(a.id)&&near(a.hex,d.hex)<=POLICY.raidHexes));
   for(const a of all.filter(a=>!a.op&&!keep.has(a.id)).sort((a,b)=>near(a.hex,d.hex)-near(b.hex,d.hex)||a.ready-b.ready||a.id.localeCompare(b.id))){if(gap<=0)break;keep.add(a.id);gap-=a.might}}
  // A place of its own that is held against an enemy close by stays held, or the same troops would be called back to
  // defend it next month and never get anywhere. What nobody could hold anyway keeps no one, and an enemy who is
  // himself the goal, or stands close to it, is met by going there.
  for(const f of [...foes].sort((a,b)=>b.might-a.might||a.hex.localeCompare(b.hex))){const d=near(f.hex,goal)>POLICY.reliefHexes&&menaced(f);if(!d)continue;
   const up=ground(w,d.hex).k,by2=all.filter(a=>near(a.hex,d.hex)<=2&&(!a.op||a.op.target?.id===d.hex)),fixed=[...friends.filter(a=>near(a.hex,d.hex)<=2),...by2.filter(a=>a.op||keep.has(a.id))];if(power([...fixed,...by2.filter(a=>!fixed.includes(a))])*up<f.might)continue;
   for(const a of by2.filter(a=>!fixed.includes(a)).sort((a,b)=>b.might-a.might||a.id.localeCompare(b.id))){if(power(fixed)*up>=f.might)break;keep.add(a.id);spare.delete(a.id);fixed.push(a)}}
  // An army still far away on its way back guards nothing yet; one that stands near a town of its own is chosen first.
  const away=a=>(a.op.kind==="withdraw"||a.op.hungry||a.op.name.startsWith(REGROUP))&&!athome(a);
  let held=sum(all.filter(a=>keep.has(a.id)||a.op&&a.op.kind!=="attack"&&!a.op.name.startsWith(GATHER)&&!away(a)),a=>a.ready);
  for(const a of all.filter(a=>!a.op&&!keep.has(a.id)).sort((a,b)=>athome(b)-athome(a)||a.ready-b.ready||a.id.localeCompare(b.id))){if(held>=everyone*POLICY.guardShare)break;keep.add(a.id);spare.add(a.id);held+=a.ready}
  return {keep,spare}};
 // A large force without orders that can be fed where it stands, nearer to the enemy than to a town of its own, waits there:
 // the next offensive gathers around it. It stays close enough to home to be called back, and those needed as guards go.
 const front=st=>{const close=xs=>xs.slice().sort((a,b)=>near(a,st.hex)-near(b,st.hex)||a.localeCompare(b))[0],goal=close(hostileTo),home=close(towns.map(d=>d.hex));
  if(!goal||!home||st.ready<everyone*POLICY.frontShare||near(goal,st.hex)>=near(home,st.hex)||foes.some(f=>near(f.hex,st.hex)<=2)||!(way(s,faction,st.hex,home)?.route.cost<=POLICY.defendDays))return [];
  const {keep}=staying(goal),stay=st.armies.filter(a=>!keep.has(a.id));
  return sum(stay,a=>a.ready)>=everyone*POLICY.frontShare&&(L.outlook(w,stay.map(a=>a.id),st.hex)?.months??0)>=POLICY.gatherMonths?stay:[]};
 // 5a. An ally's force has come from far away for a goal close by: whoever can be spared goes with it, first to the place
 // where it gathers and then on to the goal.
 if(!out.some(x=>["attack","withdraw","regroup","defend","take"].includes(x.kind)&&!small(x))&&!all.some(a=>a.op?.kind==="attack"&&!halted.has(a.id)&&!chasing.has(a.id))){
  const camp=friends.map(a=>({a,h:toward(a)})).filter(x=>x.h&&near(x.a.hex,x.h)<=POLICY.supportHexes*2),there=friends.filter(a=>!a.op);
  for(const h of hostileTo){
   // The builders of its road count once its last depot stands and none of them is further from its place than this people is from there.
   const crews=camp.filter(x=>x.h===h&&x.a.op.base),last=crews.map(y=>y.a.op.target.id).sort((a,b)=>near(a,h)-near(b,h)||a.localeCompare(b))[0],mineTo=last?Math.min(...all.map(a=>near(a.hex,last))):0,going=camp.filter(x=>x.h===h&&(!x.a.op.base||s.sites.some(d=>d.hex===last)&&crews.every(y=>near(y.a.hex,y.a.op.target.id)<=mineTo))).sort((x,y)=>!!x.a.op.base-!!y.a.op.base||near(x.a.op.target.id,h)-near(y.a.op.target.id,h)||x.a.id.localeCompare(y.a.id)),gathering=going.some(x=>x.a.op.kind==="attack")?[]:going,partner=(going[0]?.a??null)?.g.owner??null;
   const beside=!partner&&all.filter(a=>!a.op&&!used.has(a.id)&&near(a.hex,h)<=POLICY.supportHexes&&!homes.some(d=>d.owner===faction&&d.hex===a.hex)&&there.some(b=>near(a.hex,b.hex)<=2&&jointFor(b.g.owner,h)));
   if(!partner&&!beside.length)continue;
   if(beside.length){push({kind:"offensive",key:"offensive:"+h,ids:beside.map(a=>a.id),to:h,against:s.sites.find(d=>d.hex===h&&rel(s,faction,d.owner)==="hostile").owner,passage:way(s,faction,beside[0].hex,h)?.passage??[],days:way(s,faction,beside[0].hex,h)?.route.cost??0,title:"March on "+names.place(h),why:who(beside)+" ("+troops(beside)+") go"+(beside.length>1?"":"es")+" with the allies gathered at "+names.place(beside[0].hex)+"."});break}
   if(!jointFor(partner,h))continue;
   const to=gathering[0]?.a.op.target.id??h,{keep,spare}=staying(h),mine=[];
   for(const a of free().filter(a=>gathering.length&&!a.op&&near(a.hex,to)<=2))used.add(a.id); // waits for the others
   // Nobody turns his back on a goal close by to meet an ally who is still far behind.
   for(const a of free().filter(a=>!a.op&&near(to,h)<=near(a.hex,h)+POLICY.threatHexes&&(!keep.has(a.id)||spare.has(a.id))).sort((a,b)=>near(a.hex,to)-near(b.hex,to)||b.might-a.might||a.id.localeCompare(b.id))){const r=near(a.hex,to)<=2?null:way(s,faction,a.hex,to);if(!r||r.route.cost>POLICY.defendDays)continue;
    if((L.outlook(w,[...mine,a].map(a=>a.id),to,{rights:r.passage})?.months??0)>=1)mine.push({...a,r})}
   if(!mine.length)continue;const passage=[...new Set(mine.flatMap(a=>a.r.passage))];
   if(gathering.length)push({kind:"gather",key:"gather:"+h+":"+to,ids:mine.map(a=>a.id),to,passage,title:GATHER+names.place(h)+" at "+names.place(to),why:who(mine)+" ("+troops(mine)+") join"+(mine.length>1?"":"s")+" "+partner+"'s force there, so that both march on "+names.place(h)+" together."});
   else push({kind:"offensive",key:"offensive:"+h,ids:mine.map(a=>a.id),to:h,against:s.sites.find(d=>d.hex===h&&rel(s,faction,d.owner)==="hostile").owner,passage,days:Math.max(...mine.map(a=>a.r.route.cost)),title:"March on "+names.place(h),why:who(mine)+" ("+troops(mine)+") join"+(mine.length>1?"":"s")+" "+partner+"'s attack on "+names.place(h)+"."});
   break}}
 // A besieged fortress of its own side: break the siege with everyone who can be spared. Where that takes several allies
 // they first come together at the nearest town of theirs, so that nobody meets the besiegers alone.
 for(const z of besieged){
  const hex=z.site.hex,f=enemies(w,faction).find(f=>f.hex===hex&&f.owner===z.siege.attacker);if(!f||out.some(x=>x.kind==="attack"&&x.to===hex))continue;
  const need=f.might*ground(w,hex).k,going=a=>a.op?.kind==="attack"&&a.op.target.id===hex,{keep}=staying(hex),can=[];if(all.some(going))continue;
  for(const st of stacks(idle().filter(a=>!keep.has(a.id)&&a.might>0))){const r=way(s,faction,st.hex,hex);if(r&&r.route.cost<=POLICY.reliefDays)can.push({st,r})}
  if(!can.length){if(z.site.owner===faction)out.push({kind:"hold",key:"besieged:"+hex,faction,ids:[],passage:[],to:hex,title:names.place(hex)+" can't be relieved now",why:cap(people(f.people))+" of "+f.owner+" besiege "+names.place(hex)+", which has food for about "+z.days+" days. None of your armies that could be spared is within "+POLICY.reliefDays+" days' march."});continue}
  const own=can.flatMap(x=>x.st.armies),garrison=within(hex),name=RALLY+names.place(hex),allies=friends.filter(a=>a.might>0&&rel(s,a.g.owner,z.siege.attacker)==="hostile"),coming=allies.filter(going),gathering=allies.filter(a=>a.op?.name.startsWith(name)),lone=a=>homes.some(d=>d.hex===a.hex&&d.owner===a.g.owner)&&!friends.some(b=>b!==a&&b.hex===a.hex&&b.g.owner===a.g.owner),spare=allies.filter(a=>!a.op&&!lone(a)&&near(a.hex,hex)<=POLICY.raidHexes); // the only army in a town of its own stays there
  const whose=xs=>[...new Set(xs.map(a=>a.g.owner))].join(" and "),sure=power([...own,...coming,...garrison]),together=sure+power([...gathering,...spare])*(1-POLICY.guardShare),them=t=>odds(t).replace("its favour","their favour").replace("against it","against them");
  const rally=homes.filter(d=>d.hex!==hex&&held.has(d.hex)&&near(d.hex,hex)>2&&near(d.hex,hex)<=POLICY.raidHexes&&safe(d.hex)).sort((a,b)=>near(a.hex,hex)-near(b.hex,hex)||a.id.localeCompare(b.id))[0],at=a=>!!rally&&near(a.hex,rally.hex)<=2;
  const here=own.filter(at),with2=[...coming,...allies.filter(a=>at(a)&&!a.op)],now=power([...here,...with2,...garrison]),tell=cap(people(f.people))+" of "+f.owner+" besiege "+names.place(hex)+", which has food for about "+z.days+" days. ";
  const march=(go,r,rest)=>{const x={kind:"offensive",faction,relief:true,key:"relief:"+hex,ids:go.map(a=>a.id),to:hex,against:f.owner,passage:[...new Set(can.filter(x=>x.st.armies.some(a=>go.includes(a))).flatMap(x=>x.r.passage))],title:RELIEVE+names.place(hex)};x.name=x.title;x.days=Math.max(...can.filter(x=>x.st.armies.some(a=>go.includes(a))).map(x=>x.r.route.cost));
   if(!keepsMoving(w,x,go[0]))return false;x.why=tell+who(go)+" ("+troops(go)+") can be there after about "+x.days+" days' march"+(rest.length?", beside "+whose(rest)+(go.length?"'s "+fmt(sum(rest,a=>a.ready)):""):"")+", and the garrison joins in. "+(rest.length?them(r):odds(r))+".";push(x);return true};
  if(sure>=need*POLICY.odds&&!coming.length){if(march(own,sure/need,[]))continue}
  else if(here.length&&now>=need*POLICY.odds&&!gathering.some(a=>!at(a))){if(march(here,now/need,with2))continue}
  else if(rally&&together>=need*POLICY.odds){
   const away=own.filter(a=>!at(a)),ways=away.length&&can.filter(x=>!at(x.st)).map(x=>way(s,faction,x.st.hex,rally.hex));
   if(away.length&&ways.every(Boolean)&&(L.outlook(w,own.map(a=>a.id),rally.hex,{rights:ways.flatMap(r=>r.passage)})?.months??0)>=1){
    push({kind:"gather",relief:true,key:"rally:"+hex+":"+rally.hex,ids:away.map(a=>a.id),to:rally.hex,passage:[...new Set(ways.flatMap(r=>r.passage))],title:name+" at "+names.place(rally.hex),why:tell+who(away)+" ("+troops(away)+") would come together there with "+whose([...gathering,...spare])+" and then march as one. Together, "+them(together/need).replace("The","the")+"."});continue}
   if(!away.length){out.push({kind:"hold",key:"besieged:"+hex,faction,ids:[],passage:[],to:hex,title:"Wait for your allies at "+names.place(rally.hex),why:tell+"The relief sets out once "+whose([...gathering,...spare].filter(a=>!at(a)))+" "+(whose([...gathering,...spare].filter(a=>!at(a))).includes(" and ")?"have":"has")+" joined you here."});continue}}
  out.push({kind:"hold",key:"besieged:"+hex,faction,ids:[],passage:[],to:hex,title:names.place(hex)+" can't be relieved now",why:tell+(together>=need*POLICY.odds?"Your side is strong enough, but its armies can't be fed on the way there.":"With the garrison"+(spare.length+gathering.length+coming.length?" and "+whose([...coming,...gathering,...spare]):"")+" the armies close enough have no clear advantage. "+them(together/need)+".")})}
 if(!out.some(x=>x.relief)&&!all.some(a=>a.op?.kind==="attack"&&!halted.has(a.id)&&!chasing.has(a.id))&&!out.some(x=>["attack","withdraw","regroup","defend","take"].includes(x.kind)&&!small(x)||x.request==="truce"&&!putOff(x))&&!foes.some(f=>homes.some(d=>d.owner===faction&&ancestral.has(d.id)&&near(d.hex,f.hex)<=POLICY.threatHexes&&power([...all,...friends].filter(a=>near(a.hex,d.hex)<=2))<f.might))){
  // A fortress its own side besieges already needs no second army.
  const invested=new Set(s.sieges.filter(z=>z.status==="active"&&rel(s,faction,z.attacker)==="allied"&&S().contacts(s).some(c=>c.hex===by(s.sites,z.site).hex)).map(z=>z.site));
  const aim=sharedAim(w,faction,names,h=>putOff({key:"aim:"+h}));
  const total=sum(all,a=>a.ready),yields=f=>sum(s.sites.filter(d=>d.owner===f),d=>d.production??0),match=new Set(s.factions.filter(f=>rel(s,faction,f)==="hostile"&&dares(s,faction,f))),places=[...new Set(s.sites.filter(d=>rel(s,faction,d.owner)==="hostile"&&!invested.has(d.id)&&(match.has(d.owner)||ancestral.has(d.id)||aim?.follows&&d.hex===aim.hex)&&((d.production??0)>0||d.fort>0||d.name)).map(d=>d.hex))];let tried=0;
  // Each stack gets its own few tries, so a large force far away does not use them all up.
  const sets=campsOf(free().filter(a=>halted.size?halted.has(a.id):!a.op)),largest=sets[0],budget={left:POLICY.trials,lone:POLICY.loneTrials};
  // A supply road goes up step by step: each depot is built by an army that can get there on the food it carries,
  // the next ones once there is a depot to set out from.
  const build=(road,crew)=>{
   // Depots it has built on a neighbour's land count too, or the road would never get past the first of them.
   const begun=new Set((s.genesis.sites??[]).map(d=>d.id)),from=[...homes,...s.sites.filter(d=>!begun.has(d.id)&&!homes.includes(d)&&granted(d.owner))].map(d=>d.hex),steps=[];
   for(const d of road.depots.slice().reverse()){const a=crew.filter(a=>!steps.some(x=>x.id===a.id)).map(a=>({a,r:from.some(h=>near(h,a.hex)<=2)&&!halting(w,faction,a.hex,d.hex)&&way(s,faction,a.hex,d.hex)})).filter(x=>x.r).sort((x,y)=>x.r.route.cost-y.r.route.cost||x.a.ready-y.a.ready||x.a.id.localeCompare(y.a.id))[0];if(!a)continue;
    const last=Math.min(...from.map(h=>near(h,d.hex))),days=a.r.route.cost*last/Math.max(1,near(a.a.hex,d.hex));if(Math.min(days,a.r.route.cost)<=POLICY.roadDays)steps.push({...d,id:a.a.id,a:a.a,pass:a.r.passage})}
   // Too far for all of them: a depot on the way there comes first, half as far off where a builder has already been stuck.
   if(!steps.length){const d=road.depots.at(-1),x=crew.map(a=>({a,r:from.some(h=>near(h,a.hex)<=2)&&way(s,faction,a.hex,d.hex)})).filter(x=>x.r&&x.r.route.path).sort((x,y)=>x.r.route.cost-y.r.route.cost||x.a.ready-y.a.ready||x.a.id.localeCompare(y.a.id))[0];if(!x)return false;
    const path=x.r.route.path,reach=halting(w,faction,x.a.hex,d.hex)?POLICY.roadDays/2:POLICY.roadDays,each=x.r.route.cost/Math.max(1,path.length-1),taken=new Set(s.sites.map(d=>d.hex)),hex=path.filter(h=>!taken.has(h)&&landOf.get(h)&&s.rules.terrainCost[s.hexes.find(c=>c.id===h).terrain]!=null&&(rel(s,faction,landOf.get(h))!=="hostile"||s.forwardDepots)&&!shun.some(f=>near(f,h)<=2)&&Math.min(...from.map(f=>near(f,h)))*each<=reach).at(-1);
    if(!hex||Math.min(...from.map(f=>near(f,hex)))<4||halting(w,faction,x.a.hex,hex))return false;steps.push({hex,owner:rel(s,faction,landOf.get(hex))==="hostile"?faction:landOf.get(hex),id:x.a.id,a:x.a,pass:x.r.passage});road={...road,depots:[...road.depots,{hex}]}}
   const hands=steps.map(x=>x.a),rest=road.depots.length-steps.length;
   push({kind:"road",goal:goalNow,key:"road:"+steps.map(d=>d.hex).join("+"),ids:hands.map(a=>a.id),to:steps.at(-1).hex,bases:steps.map(({a,pass,...d})=>d),passage:[...new Set([...road.rights,...steps.flatMap(d=>[d.owner,...d.pass])])].filter(o=>o!==faction&&!granted(o)),name:ROAD+"toward "+names.place(goalNow),title:"Build a supply road toward "+names.place(goalNow),why:who(hands)+" ("+troops(hands)+(hands.length>1?") go":") goes")+" ahead to build and guard "+(steps.length>1?"depots":"a depot")+" at "+steps.map(d=>names.place(d.hex)).join(", ")+(rest?". "+(rest===1?"One more follows":rest+" more follow")+" further on":"")+". Without the road the main force would go hungry on the way or once it is there. With it, it can be fed there "+lasts(road.outlook)+"."});return true};
  // Whether troops can march from one place to another in a few months, so that they count as one force.
  const roads=new Map(),joins=(a,b)=>{if(a===b)return true;const k=a+"|"+b;if(!roads.has(k)){const r=S().route(s,faction,a,b);roads.set(k,!!r?.edges&&r.cost<=POLICY.defendDays)}return roads.get(k)};
  // In an ally's distant war a whole army would starve on the way. As many go as should win and as can be fed: they build
  // the road themselves, depot by depot, come together at the last one and then march on the goal as one force.
  const joinWar=(st,goal,force,foe)=>{const partner=joint(goal.hex,goal.way.route.cost),name=names.place(goal.hex),close=a=>near(a.hex,goal.hex)<=POLICY.supportHexes,eats=a=>S().demand(s,a.g);
   if(all.some(a=>(used.has(a.id)&&!garrison.has(a.id)||a.op?.kind==="attack")&&close(a)))return true; // the force already there is busy
   const sent=all.filter(a=>!used.has(a.id)&&a.might>0&&(a.op?.base?a.op.name===ROAD+"toward "+name:!a.op&&close(a)&&!st.armies.includes(a)));
   const levy=sum(s.sites.filter(d=>near(d.hex,goal.hex)<=POLICY.reliefHexes&&rel(s,faction,d.owner)==="hostile"),d=>likely(s,d.owner,raises(s,d))),raise=Math.max(foe?.might??0,levy),might=xs=>power(xs);
   const pick=sent.slice(),lay=()=>L.supplyRoad(w,pick.map(a=>a.id),goal.hex,{avoid:shun,way:goal.way.route,rights:goal.way.passage,from:st.hex,planned}),fed=r=>!!r&&r.short<=.05&&r.outlook.months>=POLICY.supportMonths;
   // Once its first army is near the goal, a force that is clearly stronger does not wait half a year for one more.
   const enough=raise*(sent.some(close)?POLICY.jointLate:POLICY.jointOdds);
   for(const a of force.filter(a=>a.might>0&&!sent.includes(a)).sort((a,b)=>eats(a)/a.might-eats(b)/b.might||b.might-a.might||a.id.localeCompare(b.id))){if(might(pick)>=enough&&pick.length>1)break;pick.push(a)}
   if(!pick.length)return false; // nobody is fit to go
   let road=lay();while(pick.length>Math.max(1,sent.length)&&!fed(road)&&might(pick)-pick.at(-1).might>=raise*POLICY.odds){pick.pop();road=lay()}
   if(might(pick)<raise*POLICY.odds||!sent.length&&!fed(road))return false;
   const strength=()=>"To help "+partner+" against "+s.sites.find(d=>d.hex===goal.hex&&rel(s,faction,d.owner)==="hostile").owner+": "+troops(pick)+", "+(foe?people(foe.people)+(foe.age>POLICY.reportDays?" last seen about there. ":" reported about there. ")+odds(might(pick)/foe.might)+".":"enough for the troops its lands can raise. Nothing is known of its garrison.");
   const idleOnes=pick.filter(a=>!a.op);
   if(road?.depots.length&&idleOnes.length&&build(road,idleOnes)){out.at(-1).why=strength()+" "+out.at(-1).why;return true}
   if(planned.length)return true; // the road is still being built
   const posts=new Set(sent.filter(a=>a.op).map(a=>a.op.target.id)),rally=s.sites.filter(d=>(posts.has(d.hex)||homes.includes(d))&&d.hex!==goal.hex&&near(d.hex,goal.hex)<=POLICY.supportHexes&&safe(d.hex)).sort((a,b)=>near(a.hex,goal.hex)-near(b.hex,goal.hex)||a.hex.localeCompare(b.hex)).find(d=>(L.outlook(w,pick.map(a=>a.id),d.hex)?.months??0)>=1);
   const away=rally?pick.filter(a=>near(a.hex,rally.hex)>2):[];
   if(away.length){push({kind:"gather",key:"gather:"+goal.hex+":"+rally.hex,ids:away.map(a=>a.id),to:rally.hex,passage:goal.way.passage,title:GATHER+name+" at "+names.place(rally.hex),why:strength()+" "+who(away)+" come"+(away.length>1?"":"s")+" up to the last depot, so that the whole force marches as one."});return true}
   if(!rally)return sent.length>0;if(awaited(rally.hex,goal.hex))return true;
   push({kind:"offensive",key:"offensive:"+goal.hex,ids:pick.map(a=>a.id),to:goal.hex,passage:goal.way.passage,days:way(s,faction,rally.hex,goal.hex)?.route.cost??0,against:s.sites.find(d=>d.hex===goal.hex&&rel(s,faction,d.owner)==="hostile").owner,title:"March on "+name,why:strength()+" "+who(pick)+" march from "+names.place(rally.hex)+"."});return true};
  let goalNow=null;const shun=known.filter(f=>f.age<=POLICY.fledDays).map(f=>f.hex); // no depot beside a known enemy army
  // While forces are gathering, nobody sets out. The road is laid meanwhile, also when only the gathering was approved.
  const coming=all.filter(a=>a.op?.name?.startsWith(GATHER)),target=coming.length&&!builders.length&&!planned.length?toward(coming[0]):null;
  if(target&&places.includes(target)){
   const rally=coming[0].op.target.id,from=way(s,faction,rally,target);
   if(from&&!joint(target,from.route.cost)){
    const orders=coming.map(a=>a.op);for(const a of coming)a.op=null;const {keep,spare}=staying(target);coming.forEach((a,i)=>{a.op=orders[i]});goalNow=target;
    const r=L.supplyRoad(w,[...coming,...all.filter(a=>!a.op&&a.hex===rally&&!keep.has(a.id))].map(a=>a.id),target,{avoid:shun,way:from.route,rights:from.passage,from:rally,planned});
    if(r?.legs>1&&r.depots.length&&r.outlook.months>=POLICY.gatherMonths)build(r,free().filter(a=>!a.op&&keep.has(a.id)&&spare.has(a.id)))}}
  // Allies share a target. First come enemy places from which an army threatens a town of its own; then that target; then
  // the others by their distance from the shared front, for whoever can't be fed or is not needed at the first; then the rest.
  const menace=h=>known.some(f=>f.age<=POLICY.fledDays&&near(f.hex,h)<=POLICY.aboutHexes&&f.might>=everyone*POLICY.scoutShare&&s.sites.some(d=>d.hex===h&&d.owner===f.owner)&&towns.some(d=>near(d.hex,f.hex)<=POLICY.raidHexes)),
   order=h=>!aim?.follows?3:h===aim.hex?1:menace(h)?0:aim.common(h)?2:3,shared=h=>!!aim?.follows&&order(h)<2,before=out.length;
  if(!all.some(a=>a.op?.name?.startsWith(GATHER)||a.op?.name?.startsWith(REGROUP)))search:for(const st of sets){tried=0;
   // A captured settlement keeps its smallest army as a garrison.
   const here=st.armies.slice().sort((a,b)=>b.ready-a.ready||a.id.localeCompare(b.id));if(here.length>1&&!manned.has(st.hex)&&homes.some(d=>d.hex===st.hex)&&!homes.some(d=>d.hex===st.hex&&ancestral.has(d.id)))here.pop();
   // Places too strong for all the troops at hand are passed over, unless it joins an ally there: the next one may not be.
   const hand=power(free().filter(a=>!a.op||halted.has(a.id))),hard=h=>{const {foe}=defence(h);return !!foe&&foe.might*POLICY.odds>hand&&!jointFor(faction,h)};
   const goals=places.filter(h=>h!==st.hex).sort((a,b)=>order(a)-order(b)||(order(a)===2?aim.off(a)-aim.off(b):0)||near(a,st.hex)-near(b,st.hex)||a.localeCompare(b)).filter(h=>!hard(h)).slice(0,3).map(hex=>({hex,way:way(s,faction,st.hex,hex)})).filter(x=>x.way).sort((a,b)=>order(a.hex)-order(b.hex)||(order(a.hex)===2?aim.off(a.hex)-aim.off(b.hex):0)||a.way.route.cost-b.way.route.cost);
   // An enemy fortress or army on the road there comes before the target itself, or no supply train gets past it.
   const main=goals.findIndex(g=>g.hex===aim?.hex&&aim.follows);if(main>=0){const path=goals[main].way.route.path,at=h=>path.findIndex(p=>near(p,h)<=POLICY.blockHexes),
    block=places.filter(h=>h!==aim.hex&&h!==st.hex&&near(h,aim.hex)>POLICY.blockHexes&&at(h)>=0&&!goals.slice(0,main).some(g=>g.hex===h)&&(s.sites.some(d=>d.hex===h&&d.fort>0)||known.some(f=>f.age<=POLICY.fledDays&&near(f.hex,h)<=POLICY.blockHexes))&&!hard(h)).sort((a,b)=>at(a)-at(b)||a.localeCompare(b))[0],r=block&&way(s,faction,st.hex,block);
    if(r){const was=goals.findIndex(g=>g.hex===block);if(was>=0)goals.splice(was,1);goals.splice(main,0,{hex:block,way:r})}}
   // Where the food at hand would not last at the goal, a town close by that yields much of what the force eats comes first.
   if(goals.length&&here.length>1){const g=goals[0],ids=here.map(a=>a.id),need=sum(here,a=>S().demand(s,a.g))*md,fed=L.outlook(w,ids,g.hex,{rights:g.way.passage,sites:planned}),own=hex=>sum(s.sites.filter(d=>d.hex===hex&&rel(s,faction,d.owner)==="hostile"),d=>d.production??0)*(s.military?.captured?.permille??0)/1000;
    if(fed&&fed.months<L.OUTLOOK_MONTHS&&own(g.hex)<need*POLICY.breadShare){const town=places.filter(h=>h!==g.hex&&h!==st.hex&&near(h,g.hex)<=s.rules.freightRange&&own(h)>=need*POLICY.breadShare&&sum(known.filter(f=>near(f.hex,h)<=2),f=>f.might)*POLICY.odds<=power(here)).sort((a,b)=>own(b)-own(a)||a.localeCompare(b))[0],r=town&&way(s,faction,st.hex,town);
     if(r)goals.splice(0,goals.length,{hex:town,way:r,bread:g.hex},...goals.filter(x=>x.hex!==town))}}
   const laying=planned;
   let roadTo=false;
   for(const goal of goals){goalNow=goal.hex;
    // Only depots still to be built on the way there matter: one meant for another road or another force holds up nobody here.
    const planned=laying.filter(h=>goal.way.route.path.some(p=>near(p,h)<=POLICY.roadHexes));
    // While the road to the shared target is being built, nobody sets out for another.
    if(shared(goal.hex))roadTo||=planned.length>0;else if(roadTo)break;
    const {battle,foe}=defence(goal.hex),up=ground(w,goal.hex);
    const {keep,spare}=staying(goal.hex),force=here.filter(a=>!keep.has(a.id)),short=()=>!!foe&&foe.might*POLICY.odds>power(force);if(!force.length)continue;let n=sum(force,a=>a.ready),road=null,few=false;
    const lay=(ids,from,route)=>{const r=L.supplyRoad(w,ids,goal.hex,{avoid:shun,way:route.route,rights:route.passage,from,planned});return r?.depots.length&&r.outlook.months>=POLICY.gatherMonths?r:null};
    if(joint(goal.hex,goal.way.route.cost)){if(joinWar(st,goal,force,foe)){joining=true;break search}continue}
    // Bring everyone who can be spared together first, at the settlement nearest the goal that can feed them all.
    if(st===largest&&!halted.size){
     const pool=stacks(free().filter(a=>!a.op&&!keep.has(a.id))),all2=pool.flatMap(x=>x.armies),might=power(all2);
     for(const rally of pool.filter(x=>front(x).length||homes.some(d=>d.hex===x.hex)&&(st.ready<sum(all2,a=>a.ready)/2||x.hex===st.hex)).sort((a,b)=>near(a.hex,goal.hex)-near(b.hex,goal.hex)||a.hex.localeCompare(b.hex))){
      let come=pool.filter(x=>x!==rally).filter(x=>joins(x.hex,rally.hex)).flatMap(x=>x.armies),both=[...rally.armies,...come];if(!both.some(a=>a.hex===st.hex))continue;
      if(sum(come,a=>a.ready)<total*POLICY.joinShare){if(rally===st)break;continue}if(sum(both,a=>a.ready)<n)continue;
      if(foe&&foe.might*POLICY.odds>power(both))continue;const fed=xs=>(L.outlook(w,xs.map(a=>a.id),rally.hex)?.months??L.OUTLOOK_MONTHS)>=POLICY.gatherMonths;
      // Where the place can't feed them all, the nearest come, as many as it can feed, if that is enough against the known defenders.
      if(!fed(both)){if(!foe)continue;come.sort((a,b)=>near(a.hex,rally.hex)-near(b.hex,rally.hex)||b.might-a.might||a.id.localeCompare(b.id));
       let low=0,k=come.length;while(k-low>1){const mid=low+k>>1;if(fed([...rally.armies,...come.slice(0,mid)]))low=mid;else k=mid}
       come=come.slice(0,low);both=[...rally.armies,...come];if(!low||foe.might*POLICY.odds>power(both))continue}
      push({kind:"gather",goal:goal.hex,key:"gather:"+goal.hex+":"+rally.hex,ids:come.map(a=>a.id),to:rally.hex,title:GATHER+names.place(goal.hex)+" at "+names.place(rally.hex),why:who(come)+" ("+troops(come)+") join the "+fmt(sum(rally.armies,a=>a.ready))+" ready there, so that the whole force marches as one. "+(foe?cap(people(foe.people))+(battle?" fought the last battle there":" were last seen about there")+". Together, "+odds(power(both)/foe.might).replace("The odds","the odds").replace("its favour","their favour").replace("against it","against them")+".":"")});
      // The road is laid meanwhile.
      const from=way(s,faction,rally.hex,goal.hex),r=from&&lay(both.map(a=>a.id),rally.hex,from);if(r?.legs>1&&r.depots.length&&!planned.length)build(r,all.filter(a=>keep.has(a.id)&&!used.has(a.id)&&spare.has(a.id)));
      break search}}
    if(short())continue;
    // Small forces do not set out by themselves while most of the troops stand elsewhere.
    if(n<sum(all.filter(a=>!a.op?.base&&!keep.has(a.id)&&joins(a.hex,st.hex)),a=>a.ready)*POLICY.mainShare)continue;
    // Nor does a small part of them go on a long march by itself, however far away the others are.
    if(goal.way.route.cost>POLICY.defendDays&&n<sum(all.filter(a=>!a.op?.base&&!keep.has(a.id)),a=>a.ready+a.back)*POLICY.scoutShare)continue;
    // Straight after a battle that scattered most of them they first gather their men again, which takes a month.
    if(sum(force,a=>a.back)>n)continue;
    // What is left of a force in the field does not go on alone against an enemy nobody has seen.
    if(!foe&&(halted.size||!homes.some(d=>d.hex===st.hex))&&n<total*POLICY.scoutShare)continue;
    if(tried++>=3)break;
    const x={kind:"offensive",key:"offensive:"+goal.hex,faction,ids:force.map(a=>a.id),to:goal.hex,passage:goal.way.passage,days:goal.way.route.cost,name:"Suggested offensive",hard:force.some(a=>a.hard)};
    // Can the force be fed on the way and once it is there? If it takes one depot, the smallest army stops a few hexes
    // short and builds it, with a few others to guard it. If it takes more, the first armies build a supply road and the others follow.
    // An open town with no known defender, close enough for the food carried, is itself the next depot once it is taken.
    const open=!foe&&goal.way.route.cost<=POLICY.roadDays&&s.sites.filter(d=>d.hex===goal.hex).every(d=>!(d.fort>0)),there=sites=>L.outlook(w,x.ids,goal.hex,{rights:x.passage,sites:[...sites,...(open?[goal.hex]:[])]});
    let stay=there([]),plan=null;
    // How many of the force something can be done with, at most, short of all of them, and whether so many are strong enough.
    const most=can=>{let low=0,k=force.length;while(k-low>1){const mid=low+k>>1;if(can(mid))low=mid;else k=mid}return low},enough=part=>part.length>0&&(foe?foe.might*POLICY.odds<=power(part):sum(part,a=>a.ready)>=total*POLICY.fedShare);
    const crew=part=>[...all.filter(a=>spare.has(a.id)&&!used.has(a.id)),...part.slice().reverse()];
    // Where nothing could feed them all, as many go as can be fed, if they are enough by themselves.
    if(force.length>1&&stay&&!stay.months&&!planned.length&&!lay(x.ids,st.hex,goal.way)){
     const base=k=>L.supplyBase(w,x.ids.slice(0,k),goal.hex,{avoid:shun,path:goal.way.route.path,rights:x.passage,from:st.hex,minMonths:POLICY.gatherMonths});
     if(!base(force.length)){const part=force.slice(0,most(base));if(enough(part)){force.splice(0,force.length,...part);n=sum(force,a=>a.ready);x.ids=part.map(a=>a.id);x.hard=force.some(a=>a.hard);stay=there([]);few=true}}}
    if(force.length>1){road=lay(x.ids,st.hex,goal.way);
     if(road?.legs>1&&road.depots.length){const hands=crew(force);if(planned.length||hands.length>road.depots.length+1&&build(road,hands))break search}
     if(stay&&stay.months<L.OUTLOOK_MONTHS){if(planned.length)stay=there(planned);
      if(stay.months<L.OUTLOOK_MONTHS)plan=L.supplyBase(w,x.ids,goal.hex,{avoid:shun,path:goal.way.route.path,rights:x.passage,from:st.hex,minMonths:Math.max(3,stay.months+1)})}
     if(plan){x.passage=[...new Set([...x.passage,...plan.rights])].filter(o=>!granted(o));const far=near(st.hex,plan.hex)/Math.max(1,near(st.hex,goal.hex))*goal.way.route.cost+10,full=a=>a.g.stock>=S().demand(s,a.g)*far,van=[],row=[...force.filter(full).reverse(),...force.filter(a=>!full(a)).reverse()];for(const a of row){if(van.length&&(sum(van,a=>a.ready)>=n*POLICY.vanShare||van.length>=force.length-1))break;van.push(a)}
      x.base={hex:plan.hex,owner:plan.owner,ids:van.map(a=>a.id)}}
     x.road=builders.map(a=>a.hex).join()}
    if(!plan&&s.trains?.enemyLand&&stay&&!stay.months)continue; // nothing could ever feed it there
    if(!x.base&&!keepsMoving(w,x,force[0],budget))continue; // with a depot on the way, one army alone says little
    if(force.length>1){
     // If the food carries only some of them, only those go, provided they are enough by themselves.
     const fed=arrivesTogether(w,x,force,budget);
     // Not even with a depot near the goal: then a road is built for as many as it can feed.
     if(!fed.length){const part=planned.length||st!==largest?[]:force.slice(0,most(k=>!!lay(x.ids.slice(0,k),st.hex,goal.way))),way2=enough(part)&&lay(part.map(a=>a.id),st.hex,goal.way),hands=crew(part);
      if(way2?.legs>1&&hands.length>way2.depots.length+1&&build(way2,hands))break search;continue}
     if(fed.length<force.length){force.splice(0,force.length,...force.filter(a=>fed.includes(a.id)));n=sum(force,a=>a.ready);x.ids=fed;x.hard=force.some(a=>a.hard);if(short()||!foe&&n<total*(few?POLICY.fedShare:POLICY.scoutShare))continue;
      if(x.base){plan=null;x.base=undefined;x.passage=goal.way.passage;stay=there([]);if(!stay?.months)continue}}}
    const owner=s.sites.find(d=>d.hex===goal.hex&&rel(s,faction,d.owner)==="hostile").owner;
    x.against=owner;x.title=x.name="March on "+names.place(goal.hex);x.why=who(force)+" ("+troops(force)+") from "+names.place(st.hex)+" against "+owner+". About "+fmt(x.days)+" days' march. "+fmt(total-n)+" troops stay behind. "+(foe?(battle?"In the last battle there, "+Math.round(foe.age/30)+(Math.round(foe.age/30)===1?" month ago: ":" months ago: "):foe.age>POLICY.reportDays?"Last seen about there, "+Math.round(foe.age/30)+(Math.round(foe.age/30)===1?" month ago: ":" months ago: "):"Reported about there: ")+people(foe.people)+". "+odds(power(force)/foe.might)+manForMan(soldiers(force),foe)+"."+besides(force,up):"Nothing is known of its garrison"+manForMan(soldiers(force),{men:reputation(s,owner),people:1},", but ")+".");
    if(plan)x.why+=" "+who(all.filter(a=>x.base.ids.includes(a.id)))+(x.base.ids.length>1?" stop at ":" stops at ")+names.place(plan.hex)+" to build and guard a supply depot. Once that is ready, about a month later, the force can be fed "+lasts(plan.outlook)+".";
    else if(stay&&stay.months<L.OUTLOOK_MONTHS)x.why+=stay.months?" The force can be fed there "+lasts(stay)+".":" Warning: nothing can feed the force once it is there. It has only the food it carries, a few weeks at most.";
    if(goal.bread)x.why+=" Its fields can feed much of the force for the attack on "+names.place(goal.bread)+" afterwards.";
    if(halted.size)x.why="The present attack can't get any further. "+x.why;
    push(x);break search}
  }
  if(aim&&goalNow)for(const x of out.slice(before))if(["offensive","road","gather"].includes(x.kind)){const name=names.place(aim.hex);
   if(aim.follows&&goalNow===aim.hex){x.aim=aim.hex;x.why+=aim.leader===faction?" Your allies are asked to march there too.":" "+aim.leader+" proposes this target to its allies."}
   else if(aim.leader!==faction)x.why+=aim.follows?" "+aim.leader+" proposes "+name+", but this comes first or is the nearest that can be reached and fed.":" It does not follow "+aim.leader+"'s proposal to march on "+name+"."}
  // Nowhere to go forward: bring the stuck armies home rather than leave them standing there.
  if(halted.size&&!out.some(x=>x.kind!=="talk"))for(const st of stacks(free().filter(a=>halted.has(a.id)&&a.op?.target.type==="hex"))){const back=refuge(st,()=>true);if(back)push({kind:"return",key:"return:"+st.hex,ids:st.armies.map(a=>a.id),to:back.d.hex,title:"Bring the offensive home to "+names.place(back.d.hex),why:who(st.armies)+" can't be fed any further forward. "+back.cost+" days' march."})}}
 // 5b. Those who could not march with the main force follow it, once there is food for both.
 const lead=all.filter(a=>a.op?.kind==="attack"&&!halted.has(a.id)&&a.op.target.type==="hex"&&!a.op.name.startsWith(WAVE));
 if(lead.length&&!out.some(x=>["attack","withdraw","regroup","defend"].includes(x.kind)&&!small(x))&&!all.some(a=>a.op?.name.startsWith(GATHER)||a.op?.name.startsWith(WAVE))){
  const to=lead[0].op.target.id,total=sum(all,a=>a.ready),{keep}=staying(to),st=stacks(free().filter(a=>!a.op&&!keep.has(a.id)))[0],r=st&&!joint(to,Infinity)&&(st.ready>=total*POLICY.joinShare||lead.some(a=>near(a.hex,st.hex)<=POLICY.threatHexes))&&st.hex!==to&&way(s,faction,st.hex,to);
  if(r){const ids=st.armies.map(a=>a.id),both=[...lead.map(a=>a.id),...ids],stay=L.outlook(w,both,to,{rights:r.passage,sites:planned}),x={kind:"wave",key:"wave:"+to,faction,ids,to,passage:r.passage,days:r.route.cost,hard:st.armies.some(a=>a.hard),road:"wave"+lead.length,name:WAVE+names.place(to)};
   if(stay&&stay.months>=POLICY.gatherMonths&&arrivesTogether(w,x,st.armies,{left:1}).length===ids.length){x.title=x.name;x.why=who(st.armies)+" ("+troops(st.armies)+") from "+names.place(st.hex)+". The road can now feed them as well as the "+fmt(sum(lead,a=>a.ready))+" already on the way. About "+fmt(x.days)+" days' march. All of them together can be fed there "+lasts(stay)+".";push(x)}}}
 // 5c. Not strong enough to win for certain, or a town of its own has fallen to an army nobody has seen: the road again.
 if(!lead.length&&!out.some(x=>["attack","offensive","road","gather","regroup","cut"].includes(x.kind)&&!small(x)))cutRoad(POLICY.odds,true);
 // 5d. Raids on the roads that feed enemy armies, and guards against the enemy's raids. One reckoning for every size: food
 // that does not arrive costs an army so many soldiers (the hunger rule in force), and a raid costs its senders a tenth
 // of the raiders. It goes where that is worth most for the time it takes, with as many men as it takes to stop what passes
 // there and to beat the guards known about it, as far as an army nearby can spare them from what it has to do itself.
 if(s.raids&&s.trains?.rangeKm){
  const raid=s.raids,hungry=(s.hunger?.permille??s.rules.attritionPermille)/1000/md,least=Math.ceil(raid.floor/(1-POLICY.raidRisk));
  const at=a=>a.op?.target.id??a.hex,watched=hex=>all.some(a=>at(a)===hex||a.hex===hex)||out.some(x=>x.to===hex);
  const goalOf=a=>out.find(x=>!x.band&&x.ids.includes(a.id)&&x.to)?.to??(a.op?.target.type==="hex"?a.op.target.id:null);
  // The men an army can do without: what it and those with it have above the strength that beats the enemies near it and
  // near the place it is on its way to, or else above the strength that holds against them. An army too weak for either
  // does more harm on the enemy's roads. A garrison stays whole.
  const spare=a=>{if(garrison.has(a.id)||BAND.test(a.id)||!(a.ready>0))return 0;const goal=goalOf(a),with_=all.filter(b=>b===a||!BAND.test(b.id)&&(near(b.hex,a.hex)<=2||goal&&goalOf(b)===goal)),
    foe=Math.max(0,...foes.filter(f=>near(f.hex,a.hex)<=POLICY.threatHexes).map(f=>f.might),goal&&homes.every(d=>d.hex!==goal)?defence(goal).foe?.might??0:0),mine=power(with_),keep=[foe*POLICY.odds,foe/POLICY.odds].find(n=>mine>=n)??0;
   return Math.max(0,Math.min(a.ready,Math.floor((mine-keep)/(a.might/a.ready))))};
  const ways=new Map(),days=(from,to)=>{const k=from+"|"+to;if(!ways.has(k)){const r=S().lightly(()=>S().route(s,faction,from,to));ways.set(k,r?.edges?r.cost:Infinity)}return ways.get(k)};
  // Who goes, a band of that kind with nothing to do or part of an army, and what it is worth: soldiers saved or cost the enemy, less
  // the men risked, for every day they are away, all in fighting strength. pays: what so many men are worth there.
  // Raiders set out with the food they carry. They may use all of it on the way where they can count on more: on land whose people they
  // may rob (an enemy's; anyone's for Sauron's side), or where trains from their own side's depots come. Elsewhere they keep half for the way back.
  const fed=new Map(),finds=hex=>{if(!fed.has(hex)){const o=landOf.get(hex);fed.set(hex,!!o&&(rel(s,faction,o)==="hostile"||rel(s,faction,o)!=="allied"&&D().camp(faction)==="evil")||S().trainSources(s,{owner:faction,hex}).length>0)}return fed.get(hex)};
  const pick=(kind,hex,want,low,pays)=>{let best=null;const back=kind==="raid"&&!finds(hex)?2:1;
   for(const a of all.slice().sort((a,b)=>near(a.hex,hex)-near(b.hex,hex)||a.id.localeCompare(b.id))){const old=BAND.test(a.id);if(a.hex===hex||old&&(!a.id.includes("-"+kind+"-")||a.op||used.has(a.id)))continue;
    const food=Math.min(kind==="raid"?POLICY.bandFood:Infinity,a.g.stock/Math.max(1,S().demand(s,a.g))),far=near(a.hex,hex);if(far*back>food)continue;
    const size=old?a.ready:Math.min(want,spare(a));if(size<low||size<(old?raid.floor:least))continue;
    // Not from or to a place where they would turn back at once before a stronger enemy.
    if([[a.hex,kind==="raid"?S().RAID_REACH:4],...(kind==="raid"?[]:[[hex,4]])].some(([h,n])=>foes.some(f=>near(f.hex,h)<=n&&f.might>=size*a.might/a.ready*POLICY.odds)))continue;
    const worth=c=>(pays(size,a.might/a.ready)-size*POLICY.raidRisk*a.might/a.ready)/(md+2*c);if(!(worth(far)>(best?.worth??0)))continue; // a march takes at least a day a hex
    const cost=days(a.hex,hex);if(cost*back>food||!(worth(cost)>(best?.worth??0))||!old&&detach(s,a.g,size,kind)?.size!==size)continue;best={a,size,old,cost,worth:worth(cost)}}return best};
  const send=(kind,hex,b,title,why,more={})=>{const had=used.has(b.a.id);push({kind,key:kind+":"+hex,ids:[b.a.id],...(b.old?{}:{band:b.size}),to:hex,...more,title:title+names.place(hex),why:(b.old?names.army(b.a.id)+" ("+fmt(b.size)+" ready)":fmt(b.size)+" soldiers of "+names.army(b.a.id))+why+" "+b.cost+" days' march."});
   if(b.old)return;if(!had)used.delete(b.a.id);const a=b.a,left=1-b.size/a.ready;a.might*=left;a.men*=left;a.ready-=b.size};
  // A people that has lost food to raiders knows where it happened, and from what is missing how many they were at the least.
  // The hunters go there, wherever the raiders are by now.
  for(const id of new Set(raid.last.filter(x=>by(s.groups,x.from)?.owner===faction).map(x=>x.band))){const g=by(s.groups,id),hex=raid.last.find(x=>x.band===id).hex;if(!g||!hex||rel(s,faction,g.owner)!=="hostile"||watched(hex))continue;
   const taken=sum(raid.last.filter(y=>y.band===g.id),y=>y.quantity),men=Math.max(least,Math.ceil(taken/raid.perMan*POLICY.odds)),b=pick("hunt",hex,men,men,(n,each)=>taken*hungry*each);if(b)send("hunt",hex,b,HUNT," go after the "+g.owner+" band that robs the supply trains there.",{against:g.owner})}
  // The map without any army on it: the road does not give away where unreported ones stand.
  let bare=null;const view=()=>bare??={...s,groups:[],engagements:[],sieges:[],roster:S().freeze({...s.roster,lots:s.roster.lots.filter(l=>!l.place?.startsWith("group:"))})};
  const roadTo=(f,from)=>S().lightly(()=>S().route(view(),f.owner,from,f.hex,{freight:true,trains:true}))?.path??[],reach=S().RAID_REACH,all2=[...all,...friends];
  // Known enemies, the largest force first. Of each road that feeds one: the point nearest to its own armies, and points as far
  // apart as raiders reach, back from the last before the enemy; out of reach of guards where there are such points.
  const guards=h=>sum(known.filter(k=>near(k.hex,h)<=reach),k=>k.might),prey=[];for(const f of hosts(s,known.filter(f=>f.age<=POLICY.fledDays&&f.might>0)).sort((a,b)=>b.might-a.might||a.hex.localeCompare(b.hex))){
   const need=f.people*md;if(need<least*raid.perMan||prey.some(p=>p.f.owner===f.owner&&near(p.f.hex,f.hex)<=POLICY.campHexes))continue;
   const who={owner:f.owner,hex:f.hex},spots=new Set(),roads=new Set();let gap=need;
   for(const x of S().trainSources(view(),who)){if(gap<=0)break;const n=by(s.sites,x.site).production??0;if(!n)continue;gap-=n;if(x.hexes<=POLICY.bandHexes)continue;const road=roadTo(f,by(s.sites,x.site).hex);road.forEach(h=>roads.add(h));
    let h=road.filter(h=>near(h,f.hex)>=POLICY.bandHexes&&!s.sites.some(d=>d.hex===h)).map(h=>({h,far:Math.min(...all.map(a=>near(a.hex,h)))})).filter(y=>y.far*(finds(y.h)?1:2)<=POLICY.bandFood),free=h.filter(y=>!guards(y.h));if(free.length)h=free;
    h.forEach((y,i)=>{if((h.length-1-i)%(2*reach)===0)spots.add(y.h)});if(h.length)spots.add(h.sort((a,b)=>a.far-b.far||a.h.localeCompare(b.h))[0].h)}
   const marks=[...spots].map(h=>({h,past:S().passing(view(),who,h,need).past,guards:guards(h)})).filter(m=>m.past>=least*raid.perMan);
   if(marks.length)prey.push({f,need,marks,roads:[...roads],done:sum(all2.filter(a=>/-raid-/.test(a.id)&&[...roads].some(h=>near(h,at(a))<=reach)),a=>a.ready*raid.perMan)})}
  // One raid after another, the best first, until none is worth its men. What others stop already is not counted again.
  for(;;){let best=null;for(const p of prey)for(const m of p.marks){const left=m.past-p.done;if(left<least*raid.perMan||watched(m.h))continue;
    const low=Math.ceil(m.guards*POLICY.odds),b=pick("raid",m.h,Math.max(least,low,Math.ceil(left/raid.perMan)),low,n=>Math.min(n*raid.perMan,left)*hungry*p.f.might/p.f.people);if(b&&(!best||b.worth>best.b.worth))best={p,m,b,left}}
   if(!best)break;const {p,m,b,left}=best,stops=Math.min(left,b.size*raid.perMan);
   send("raid",m.h,b,RAID," lie in wait on the road that brings food to "+p.f.owner+"'s force near "+names.place(p.f.hex)+", "+people(p.f.people)+". They can stop food for about "+fmt(rough(stops/md))+" men, "+Math.round(stops/p.need*100)+"% of what it needs.",{against:p.f.owner});
   for(const q of prey)if(q.roads.some(h=>near(h,m.h)<=reach))q.done+=stops}
  // The same reckoning from the other side: where an enemy known about could raid a depot on the road that feeds an army, as many guards go there
  // as the raiders he would send, which is as many as it takes to stop that food, or all he has.
  const plain=d=>!d.fort&&!(d.production>0)&&!(d.recruitCap>0);
  for(const st of stacks(all.filter(a=>!BAND.test(a.id)&&!homes.some(d=>d.hex===a.hex&&(d.production??0)>0)))){const full=feeds(faction,st.hex);if(!full.n)continue;let best=null;const eats=sum(st.armies,a=>S().demand(s,a.g))*md;
   for(const x of full.from){const d=by(s.sites,x.site);if(!plain(d)||d.owner!==faction||watched(d.hex)||friends.some(a=>a.hex===d.hex))continue;const foe=Math.max(0,...known.filter(f=>f.age<=POLICY.fledDays&&near(f.hex,d.hex)<=POLICY.bandFood).map(f=>f.men));if(foe<raid.floor)continue;
    const lost=1-feeds(faction,st.hex,d.id).n/full.n,food=Math.min(lost*eats,foe*raid.perMan);if(food>=least*raid.perMan&&(!best||food>best.food))best={d,lost,food}}
   if(!best)continue;const men=Math.ceil(best.food/raid.perMan),b=pick("post",best.d.hex,men,least,(n,each)=>Math.min(n*raid.perMan,best.food)*hungry*each);
   if(b)send("post",best.d.hex,b,POST," go there, so that raiders can't take it. "+who(st.armies)+" near "+names.place(st.hex)+" "+(st.armies.length>1?"get":"gets")+" about "+Math.round(best.lost*100)+"% of the food through it.")}
  // Scouts, where knowing more would change an order: near the places its armies march on, where an enemy force was last seen more than a
  // month ago within reach of its towns and armies, and near the closest enemy place to each of its towns. Nobody goes where someone is close
  // enough already to see a force of more than a few hundred. They keep out of the enemy's own sight, a day or two's march short of it.
  const sight=R().rangeFor(R().POLICY.small+1),own=homes.filter(d=>d.owner===faction&&(d.production??0)>0),ask=new Map(),want=(h,why)=>{if(h&&!ask.has(h))ask.set(h,why)};
  for(const a of all){const h=goalOf(a);if(h&&!BAND.test(a.id)&&!homes.some(d=>d.hex===h))want(h,"an army is on its way there")}
  for(const f of known)if(f.age>md&&(own.some(d=>near(d.hex,f.hex)<=POLICY.raidHexes)||all.some(a=>near(a.hex,f.hex)<=POLICY.raidHexes)))want(f.hex,f.owner+"'s force there, "+people(f.people)+", was last seen "+f.age+" days ago");
  const theirs=s.sites.filter(d=>rel(s,faction,d.owner)==="hostile"&&((d.production??0)>0||d.fort>0));
  for(const d of own){const x=theirs.map(e=>({e,far:near(e.hex,d.hex)})).filter(x=>x.far<=POLICY.raidHexes).sort((a,b)=>a.far-b.far||a.e.id.localeCompare(b.e.id))[0];if(x&&![...ask.keys(),...all.filter(a=>/-scout-/.test(a.id)).map(at)].some(h=>near(h,x.e.hex)<=2*sight))want(x.e.hex,"the enemy could come from there against "+names.place(d.hex))}
  const eyes=[...all.filter(a=>!scouts.includes(a)).flatMap(a=>/-scout-/.test(a.id)&&a.op?[at(a)]:[a.hex])],open=[...ask].filter(([h])=>!eyes.some(e=>near(e,h)<=sight));
  for(const a of scouts){const i=open.findIndex(([h])=>near(a.hex,h)<=sight);if(i<0)used.delete(a.id);else{used.add(a.id);garrison.add(a.id);const h=a.hex;for(let k=open.length-1;k>=0;k--)if(near(h,open[k][0])<=sight)open.splice(k,1)}}
  const spy=h=>{let best=null;for(const a of all.slice().sort((a,b)=>near(a.hex,h)-near(b.hex,h)||a.id.localeCompare(b.id))){const old=/-scout-/.test(a.id);if(old?!scouts.includes(a)||used.has(a.id):BAND.test(a.id)||a.ready<POLICY.scoutMen*10)continue;
    if(near(a.hex,h)-sight>POLICY.bandFood||best&&near(a.hex,h)-sight>=best.cost)break;const r=S().lightly(()=>S().route(s,faction,a.hex,h)),to=r?.path?.findLast(x=>near(x,h)>=3&&near(x,h)<=sight&&!s.sites.some(d=>d.hex===x)&&!known.some(k=>near(k.hex,x)<=2));if(!to||to===a.hex)continue;
    const cost=days(a.hex,to);if(cost>Math.min(POLICY.bandFood,a.g.stock/Math.max(1,S().demand(s,a.g)))||best&&cost>=best.cost||!old&&detach(s,a.g,POLICY.scoutMen,"scout")?.size!==POLICY.scoutMen)continue;best={a,to,size:old?a.ready:POLICY.scoutMen,old,cost}}return best};
  while(open.length){const [h,why]=open.shift(),b=spy(h);if(!b)continue;send("scout",b.to,b,SCOUT," go there to see who is near "+names.place(h)+": "+why+".",{looks:h});for(let k=open.length-1;k>=0;k--)if(near(b.to,open[k][0])<=sight)open.splice(k,1)}
  // Those left without a task go back into the army they stand with, or join each other, or are on their way to the nearest army or place of
  // their own.
  const rest=free().filter(a=>BAND.test(a.id)&&!a.op&&!garrison.has(a.id)),main=all.filter(a=>!BAND.test(a.id)),into=rest.map((a,i)=>[a.id,(main.find(m=>m.hex===a.hex)??rest.find((b,k)=>k<i&&b.hex===a.hex&&!b.g.light===!a.g.light))?.id]).filter(x=>x[1]).reverse(),home=new Map();
  if(into.length)push({kind:"rejoin",key:"rejoin",ids:into.map(x=>x[0]),into,to:rest.find(a=>a.id===into[0][0]).hex,title:"Raiders and scouts rejoin their armies",why:"They have nothing left to do where they are."});
  for(const a of rest)if(!used.has(a.id)&&!homes.some(d=>d.hex===a.hex)){const to=[...new Set([...main.map(at),...homes.map(d=>d.hex)])].sort((x,y)=>near(x,a.hex)-near(y,a.hex)||x.localeCompare(y)).slice(0,3).find(h=>days(a.hex,h)<=POLICY.bandFood);if(to)home.set(to,[...(home.get(to)??[]),a.id])}
  for(const [to,ids] of home)push({kind:"rejoin",key:"rejoin:"+to,ids,to,title:"Raiders and scouts go back to "+names.place(to),why:"They have nothing left to do where they are."})}
 // Troops who have come far and can be fed near an enemy place wait there for a while: the odds may improve.
 const sentHere=a=>C.data(w).operations.some(o=>o.suggested&&o.name.startsWith(REGROUP)&&near(o.target.id,a.hex)<=POLICY.campHexes&&o.members.some(m=>m.id===a.id)); // to wait for better odds
 const patient=a=>(sentHere(a)||hostileTo.some(h=>near(h,a.hex)<=POLICY.supportHexes))&&(L.outlook(w,[a.id],a.hex)?.months??0)>=1;
 // Armies left standing in open country with nothing to do go back to a settlement, unless they wait there for others of
 // their force or stand with allies who do.
 if(!out.some(x=>["attack","offensive","return"].includes(x.kind))&&!pressing)for(const st of stacks(idle().filter(a=>!a.op&&!homes.some(d=>d.hex===a.hex)&&landOf.get(a.hex)!==faction&&!lately(s,a,patient(a)?POLICY.waitMonths:POLICY.stallMonths)&&![...all,...friends].some(b=>[GATHER,REGROUP].some(k=>b.op?.name.startsWith(k))&&near(b.op.target.id,a.hex)<=2&&b.op.target.id!==b.hex&&(s.turn-b.op.createdTurn<POLICY.stallMonths||lately(s,b)))))){
  const wait=front(stacks(all.filter(a=>a.hex===st.hex&&!a.op))[0]).map(a=>a.id);if(st.armies.every(a=>wait.includes(a.id)))continue;st.armies=st.armies.filter(a=>!wait.includes(a.id));
  const back=refuge(st,()=>true);if(back)push({kind:"return",key:"return:"+st.hex,ids:st.armies.map(a=>a.id),to:back.d.hex,title:"Return to "+names.place(back.d.hex),why:who(st.armies)+(st.armies.length>1?" have":" has")+(wait.length?" to guard the towns at home. The others wait near the front for the next offensive. ":" nothing left to do there. ")+back.cost+" days' march."})}
 // 6. Help for an ally who stands much closer to a common enemy: as many as can be fed there.
 const enemiesOf=f=>s.factions.filter(e=>rel(s,f,e)==="hostile"),mineAtWar=enemiesOf(faction);
 joining||=out.some(x=>x.kind==="take"&&jointFor(faction,x.to));
 if(mineAtWar.length&&!joining&&!out.some(x=>["attack","withdraw","regroup","defend","offensive"].includes(x.kind))){
  const lands=f=>s.sites.filter(d=>d.owner===f&&((d.production??0)>0||d.fort>0)),gap=(f,es)=>{const a=lands(f),b=es.flatMap(lands);let m=Infinity;for(const x of a)for(const y of b)m=Math.min(m,near(x.hex,y.hex));return m},own=gap(faction,mineAtWar);
  const total=sum(all,a=>a.ready),at=(a,hex)=>near(a.hex,hex)<=2||a.op&&near(a.op.target?.type==="hex"?a.op.target.id:a.hex,hex)<=2;
  // How far a place is from the enemy: from armies it knows of and from towns. Troops at an ally's town far behind the
  // front (where they landed, say) are no help there. Whoever has no land of its own has nothing to guard and goes whole.
  const off=(hex,es)=>Math.min(Infinity,...known.filter(k=>es.includes(k.owner)).map(k=>near(k.hex,hex)),...es.flatMap(lands).map(d=>near(d.hex,hex))),landless=!lands(faction).length;
  const help=[...new Set(friends.map(a=>a.g.owner))].map(f=>({f,es:enemiesOf(f).filter(e=>mineAtWar.includes(e))})).filter(x=>x.es.length&&Number.isFinite(gap(x.f,x.es))&&gap(x.f,x.es)+POLICY.supportHexes<=own);
  const helping=a=>help.some(x=>lands(x.f).some(d=>at(a,d.hex)&&off(d.hex,x.es)<=POLICY.raidHexes));
  // Whoever has no land of its own goes where the war is, not just to a town that was once close to it: near an enemy
  // force it has lately heard of, or close to allies who march on the enemy, make a stand or fall back before him.
  const war=landless?[...hosts(w.state,known.filter(f=>f.age<=POLICY.fledDays)).filter(f=>f.people>=POLICY.warMen).map(f=>f.hex),
   ...campsOf(friends.filter(a=>help.some(x=>x.f===a.g.owner)&&(["attack","defend","withdraw"].includes(a.op?.kind)||a.op?.name.startsWith("Defend ")))).filter(x=>x.ready>=POLICY.warMen).map(x=>x.hex)]:[],toWar=hex=>Math.min(Infinity,...war.map(h=>near(h,hex)));
  if(war.length)for(const st of stacks(idle())){
   const here=toWar(st.hex);if(here<=POLICY.threatHexes)continue;
   const ids=st.armies.map(a=>a.id);let n=0;
   for(const d of homes.filter(d=>help.some(x=>x.f===d.owner)&&safe(d.hex)&&near(d.hex,st.hex)>2&&toWar(d.hex)+POLICY.threatHexes<=here).sort((a,b)=>toWar(a.hex)-toWar(b.hex)||near(a.hex,st.hex)-near(b.hex,st.hex)||a.id.localeCompare(b.id))){
    const r=way(s,faction,st.hex,d.hex);if(!r||r.route.cost>POLICY.defendDays*2)continue;
    const stay=L.outlook(w,ids,d.hex,{rights:r.passage});if(!stay||stay.months<POLICY.supportMonths)continue;
    if(++n>3)break;
    const x={kind:"support",key:"front:"+d.hex+":"+st.hex,faction,ids,to:d.hex,passage:r.passage,hard:st.armies.some(a=>a.hard),title:"Join the allies' war at "+names.place(d.hex)};x.name=x.title;
    if(!keepsMoving(w,x,st.armies[0]))continue;
    x.why=who(st.armies)+" ("+troops(st.armies)+") from "+names.place(st.hex)+", where no enemy is near. The fighting is close to "+names.place(d.hex)+". "+r.route.cost+" days' march. The force can be fed there "+lasts(stay)+".";push(x);break}}
  if(help.length&&(landless||!all.some(helping)))for(const st of stacks(idle().filter(a=>!landless||!helping(a)))){
   // Those who have already gone count, or the rest would follow them month by month until nobody is left at home.
   const force=[],gone=landless?0:sum(all.filter(a=>!athome(a)||a.op?.target.type==="hex"&&!towns.some(d=>near(d.hex,a.op.target.id)<=POLICY.raidHexes)),a=>a.ready);
   let n=0;for(const a of st.armies)if(landless||gone+n+a.ready<=total*(1-POLICY.guardShare)){force.push(a);n+=a.ready}if(!force.length)continue;
   const goal=help.flatMap(x=>lands(x.f).filter(d=>safe(d.hex)&&near(d.hex,st.hex)>2).map(d=>({...x,d,off:off(d.hex,x.es)}))).filter(x=>x.off<=POLICY.raidHexes||x.off+POLICY.supportHexes<=off(st.hex,x.es))
    .sort((a,b)=>(b.off<=POLICY.raidHexes)-(a.off<=POLICY.raidHexes)||near(a.d.hex,st.hex)-near(b.d.hex,st.hex)||a.d.id.localeCompare(b.d.id))[0],to=goal?.d.hex,r=goal&&way(s,faction,st.hex,to);if(!r){if(landless)continue;break}
   let stay=L.outlook(w,force.map(a=>a.id),to,{rights:r.passage});while(force.length>1&&stay&&stay.months<POLICY.supportMonths){n-=force.pop().ready;stay=L.outlook(w,force.map(a=>a.id),to,{rights:r.passage})}
   const x={kind:"support",key:"support:"+to+(landless?":"+st.hex:""),faction,ids:force.map(a=>a.id),to,passage:r.passage,hard:force.some(a=>a.hard),title:"Send help to "+goal.f+" at "+names.place(to)};x.name=x.title;
   if(!stay||stay.months<POLICY.supportMonths||!keepsMoving(w,x,force[0])){if(landless)continue;break}
   x.why=who(force)+" ("+troops(force)+") from "+names.place(st.hex)+". "+goal.f+" stands closer to "+goal.es.join(" and ")+". "+r.route.cost+" days' march"+(landless?"":"; "+fmt(total-gone-n)+" troops stay behind")+". The force can be fed there "+lasts(stay)+".";push(x);if(!landless)break}}
 for(const o of new Set(free().map(a=>alone.get(a.id)).filter(Boolean))){const armies=free().filter(a=>alone.get(a.id)===o);push({kind:"halt",key:"halt:"+o.id,ids:armies.map(a=>a.id),to:armies[0].hex,title:"Halt: "+o.name,why:who(armies)+" would arrive alone, because the main force no longer attacks there. Approving stands "+(armies.length>1?"them":"it")+" down."})}
 // Whoever got no better order gives up the impossible one, so that it no longer holds up the campaign.
 for(const o of new Set(free().map(a=>dead.get(a.id)).filter(Boolean))){const armies=free().filter(a=>dead.get(a.id)===o);
  push({kind:"halt",key:"halt:"+o.id,ids:armies.map(a=>a.id),to:armies[0].hex,title:"Give up: "+o.name,why:who(armies)+" can't carry out this order any more: "+(rel(s,faction,landOf.get(o.target.id)??faction)==="hostile"?(o.kind==="attack"?"there is no way there":"the enemy holds the place now"):"there is no way there without passage, or the target is gone")+". Approving stands "+(armies.length>1?"them":"it")+" down."})}
 // 7. Sauron's side (whoever is called Evil outright in peoples.cjs, as Mordor is, and those allied with it) has troops to spare and nothing to do with them: war on a neighbour who takes no side, for its land
 // (owner 2026-12-24: no limit on how many or how far). Those who already let its armies through and feed them serve it
 // well enough, and are left alone. War is declared only where the attack can begin at once, by the same rules as any
 // other offensive, food included, and that order goes with it. From far away the armies first move up.
 // First it is asked for an alliance or for food (suggest_diplomacy.js), and only a refusal is answered with war. The land
 // must also be worth the men: its share of food, next to the people's own, at least the share of the troops it takes,
 // counted double where it feeds an enemy; or it lies close to the place the allies aim for.
 const sauron=[faction,...s.factions.filter(f=>rel(s,faction,f)==="allied")].some(f=>D().profile(f).alignment==="Evil"),side=D().camp(faction),busy=["attack","offensive","road","gather","regroup","cut","defend","withdraw","wave"];
 if(!planning&&s.peaceTerms&&sauron&&POLICY.claims.includes(side)&&!moving&&!lead.length&&!pressing&&!all.some(a=>[GATHER,REGROUP,ROAD].some(k=>a.op?.name?.startsWith(k)))&&!out.some(x=>busy.includes(x.kind)&&!small(x)||x.kind==="talk")){
  const its=f=>root.EVSMapModel?.verb(f,"its","their")??"its",rows=[],feeds=(o,f)=>s.permissions.some(p=>p.actor===f&&p.owner===o&&p.supply),said=new Set(s.events.filter(e=>e.kind==="diplomacy"&&e.action==="negotiate"&&e.a===faction&&["alliance","supply"].includes(e.request)&&!e.result.agreement).map(e=>e.b)),
   yields=f=>sum(s.sites.filter(d=>d.owner===f),d=>d.production??0),strength=power(all),front=sharedAim(w,faction,names)?.hex,lands=s.sites.filter(d=>(d.production??0)>0&&rel(s,faction,d.owner)==="neutral"&&D().camp(d.owner)!==side&&said.has(d.owner)&&!feeds(d.owner,faction)),spareAll=sum(idle(),a=>a.ready);
  for(const st of campsOf(idle())){const first=new Map();for(const d of lands.slice().sort((a,b)=>near(a.hex,st.hex)-near(b.hex,st.hex)||a.id.localeCompare(b.id)))if(!first.has(d.owner))first.set(d.owner,d);
   let looked=0;for(const d of first.values()){if(looked>=POLICY.claimTries)break;
    const {keep}=staying(d.hex),free2=st.armies.filter(a=>!keep.has(a.id)&&a.might>0).sort((a,b)=>b.might-a.might||a.id.localeCompare(b.id)),friendly=s.factions.filter(f=>f===d.owner||rel(s,d.owner,f)==="allied"),
     levy=sum(s.sites.filter(x=>x.owner===d.owner||friendly.includes(x.owner)&&near(x.hex,d.hex)<=POLICY.raidHexes),x=>likely(s,x.owner,raises(s,x))),need=levy*ground(w,d.hex).k*POLICY.claimOdds;if(!free2.length||power(free2)<need)continue;
    const worth=yields(d.owner)*(s.factions.some(e=>rel(s,faction,e)==="hostile"&&feeds(d.owner,e))?2:1)/Math.max(1,yields(faction))/Math.max(1e-9,need/Math.max(1,strength));if(worth<1&&!(front&&near(d.hex,front)<=POLICY.raidHexes))continue;
    looked++;const r=way(s,faction,st.hex,d.hex);if(!r)continue;
    // As many as it takes, and enough of those with nothing to do that the attack is not left waiting for the others.
    const force=[];for(const a of free2){if(force.length&&power(force)>=need&&sum(force,a=>a.ready)>=spareAll*POLICY.mainShare)break;force.push(a)}
    rows.push({st,d,r,force,levy,worth})}}
  for(const x of rows.sort((a,b)=>b.worth/(b.r.route.cost+POLICY.claimDays)-a.worth/(a.r.route.cost+POLICY.claimDays)||a.r.route.cost-b.r.route.cost||a.d.id.localeCompare(b.d.id)).slice(0,POLICY.claimTries)){
   const {st,d,r,force}=x,order={kind:"relation",a:faction,b:d.owner,relation:"hostile",evidence:"Referee approved "+faction+"'s suggestion to conquer "+d.owner,reason:"Suggested orders: war"},ids=force.map(a=>a.id);
   // The first step of the attack once war is declared and the force stands at a place: none, and there is no war.
   const memo=probes.get(s.genesis)??new Map();probes.set(s.genesis,memo);
   const begin=(from=null)=>{const k="claim|"+faction+"|"+d.owner+"|"+(from??st.hex),was=memo.get(k);if(was!==undefined&&s.turn>=was&&s.turn-was<POLICY.trialMonths)return null;let first=null;
    try{const at=E.order(w,order),there=from?{...at,state:{...at.state,groups:at.state.groups.map(g=>ids.includes(g.id)?{...g,hex:from}:g)}}:at;first=build(there,faction,names,true).find(y=>["offensive","road","gather"].includes(y.kind)&&s.sites.some(z=>z.hex===(y.goal??y.to)&&z.owner===d.owner))??null}catch{}
    if(!first)memo.set(k,s.turn);return first};
   if(r.route.cost>POLICY.claimDays){
    // The place of its own side nearest the goal that it can reach over open land, and where it can wait and eat.
    let to=null;for(const h of homes.filter(h=>safe(h.hex)&&near(h.hex,d.hex)+POLICY.campHexes<near(st.hex,d.hex)).sort((a,b)=>near(a.hex,d.hex)-near(b.hex,d.hex)||a.id.localeCompare(b.id)).slice(0,POLICY.claimTries*2)){
     const there=S().route(s,faction,st.hex,h.hex),on=there?.edges&&way(s,faction,h.hex,d.hex);if(!on||on.route.cost>=r.route.cost)continue;const stay=L.outlook(w,ids,h.hex);if(!stay||stay.months<POLICY.gatherMonths)continue;
     const m={kind:"muster",key:"muster:"+d.owner+":"+h.hex,faction,ids,to:h.hex,passage:[],days:there.cost,title:MUSTER+names.place(d.hex)};m.name=m.title;if(!keepsMoving(w,m,force[0])||!begin(h.hex))continue;to={h,there,on,stay,m};break}
    if(to){to.m.why=d.owner+", a people on neither side that has refused to join "+faction+" or feed "+its(faction)+" armies, is "+r.route.cost+" days' march away, too far to go to war from here. "+who(force)+" ("+troops(force)+") first go to "+names.place(to.h.hex)+", "+to.there.cost+" days' march, and can be fed there "+lasts(to.stay)+". From there it is "+to.on.route.cost+" days, and the attack can begin.";push(to.m);break}}
   const then=begin();if(!then)continue;
   push({kind:"claim",key:"claim:"+d.owner,ids:then.ids,to:d.hex,passage:then.passage,order,then,title:"Declare war on "+d.owner,why:"A people on neither side that has refused to join "+faction+" or feed "+its(faction)+" armies. Its lands and allies nearby can raise about "+fmt(rough(x.levy))+" men, and its other neighbours may take its part. The first order goes with it. "+then.title+": "+then.why});break}}
 return out;
}
// What is already worked out for this position, per faction.
function known(w){const key=JSON.stringify([w.command?.operations??[],(w.command?.advice?.skipped??[]).filter(x=>x.until).map(x=>x.key)]);let at=cache.get(w.state);if(!at||at.key!==key||at.recon!==w.recon)cache.set(w.state,at={key,recon:w.recon,rows:new Map()});return at.rows}
// advice: also advice that takes no order, such as to hold on at a siege.
// of: whose suggestions to list. Without it, the factions handed over; the player may also ask for a side they play.
function list(w,names,{all=false,of=handed(w),advice=false}={}){
 if(!w||w.state.phase!=="orders")return [];const m=known(w),rows=of.flatMap(f=>{if(!m.has(f))m.set(f,build(w,f,names));return m.get(f)}).filter(x=>!x.unless||!handed(w).includes(x.unless)&&!of.includes(x.unless));
 const skipped=new Set((w.command?.advice?.skipped??[]).filter(x=>x.turn===w.state.turn||x.until>w.state.turn).map(x=>x.key));
 const shown=new Map(),open=x=>!skipped.has(x.faction+"|"+x.key);let room=root.EVSEnvoys?.room(w)??0,left=room-rows.filter(x=>x.kind==="talk"&&!x.court&&open(x)).length; // urgent proposals first
 return all?rows:rows.filter(x=>{if(x.kind==="hold")return advice;if(skipped.has(x.faction+"|"+x.key))return false;
  if(x.kind==="take")return true; // the month can't end before a fortress is besieged, so nothing else keeps this back
  if(skipped.has(P.droppedKey(x.faction,x.target??x.to)))return false;if(x.kind==="talk")return x.court?left>0&&!!left--:room-->0;const n=shown.get(x.faction)??0;shown.set(x.faction,n+1);return n<POLICY.limit});
}
// Whether list() is already worked out for this position (it can take several seconds when an offensive is tried out).
const waitingFor=(w,of=handed(w))=>of.filter(f=>!known(w).has(f));
function ready(w,of){return w.state.phase!=="orders"||!waitingFor(w,of).length}
// Work out the factions still missing, for about this long; the caller comes back for the rest.
function work(w,names,ms=1500,of){const end=Date.now()+ms;for(const f of waitingFor(w,of)){known(w).set(f,build(w,f,names));if(Date.now()>=end)break}}
// Approve: the same orders a player would give. Granting passage is a ruling, so the caller shows it for confirmation.
function approve(w,x,names,answer=null){
 if(w.actor!==null)throw Error("Switch control to Referee to approve suggested orders");
 if(x.kind==="talk"){const a=root.EVSEnvoys.ask(w,x,answer);return {next:a.next,confirm:true,summary:a.text+"\n"+(answer?x.why.replace(/ Odds: .*$/,""):x.why)}}
 const next=draft(w,x),lines=[x.title+(x.ids.length?": "+x.ids.map(names.army).join(", "):"."),x.why,...(x.passage.length?["Grants "+x.faction+" military passage and supplies through "+x.passage.join(", ")+" (referee ruling, not a negotiated agreement)."]:[])];
 if(x.kind==="offensive")lines.push("The march is fed month by month. It stops and waits if food runs short, and Continue stops when an enemy is seen.");
 return {next,confirm:x.passage.length>0||x.kind==="claim",summary:lines.join("\n")};
}
// Approve everything shown, in order. One that no longer fits after the others is left out and named.
function approveAll(w,names,rows=list(w,names)){
 const mine=rows.filter(x=>x.kind==="talk"&&answers(w,x.b));rows=rows.filter(x=>!mine.includes(x));let next=w;const lines=[],left=[],passage=new Map();
 // Answers to proposals come first: an order against a side that has just made peace is left out.
 for(const x of [...rows.filter(x=>x.kind==="talk"),...rows.filter(x=>x.kind!=="talk")]){try{if(x.against&&rel(next.state,x.faction,x.against)!=="hostile")throw Error("now at peace with "+x.against);
  const a=approve(next,x,names);next=a.next;lines.push(x.faction+": "+(x.kind==="talk"?a.summary.split("\n")[0]:x.title+". "+x.why));if(x.passage.length)passage.set(x.faction,new Set([...(passage.get(x.faction)??[]),...x.passage]))}catch(e){left.push(x.faction+": "+x.title+" ("+e.message+")")}}
 for(const [f,os] of passage)lines.push("Grants "+f+" military passage and supplies through "+[...os].join(", ")+" (referee ruling, not a negotiated agreement).");
 if(mine.length)lines.push("Waiting for your answer: "+mine.map(x=>x.faction+": "+x.title).join("; ")+".");
 if(left.length)lines.push("Left out: "+left.join("; ")+".");return {next,summary:lines.join("\n"),approved:rows.length-left.length};
}
// For Continue: stop at the end of a month in which a suggestion appears that was not there before. met: the place where
// armies have just met; there only the defenders' wish to shut their gates comes before the battle.
// left: what is still open after the caller has approved the rest, when it knows; working it out again takes seconds.
function watcher(w,names,left=null){
 if(!handed(w).length)return null;const seen=new Set((left??list(w,names,{all:true})).map(x=>x.faction+"|"+x.key));
 return (cur,met=null)=>{
  if(met){const x=shutter(cur,met);if(!x||!handed(cur).includes(x.faction))return null;const row=atWalls(cur,x.faction,names).find(y=>y.act==="closeGates"&&y.to===met),key=x.faction+"|"+row.key;if(seen.has(key))return null;seen.add(key);return {kind:"suggestion",text:x.faction+" suggests: "+row.title+"."}}
  const fresh=list(cur,names).filter(x=>!PARTIES.has(x.kind)&&!seen.has(x.faction+"|"+x.key));for(const x of list(cur,names,{all:true}))seen.add(x.faction+"|"+x.key);return fresh.length?{kind:"suggestion",text:fresh.map(x=>x.faction+" suggests: "+x.title+".").join(" ")}:null};
}
root.EVSSuggest=Object.freeze({postsOf,POLICY,offered,answers,handed,hand,work,waitingFor,approveAll,skip,enemies,odds,worth,ground,reputation,ready,list,approve,watcher,shutter,sieges:atWalls,sharedAim});
})(globalThis);
