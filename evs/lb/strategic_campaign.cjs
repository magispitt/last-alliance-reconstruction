"use strict";
// Strategic alpha: physical military assets exist only in unified_roster lots.
const U=require("./unified_roster.cjs"),Dip=require("./diplomacy.cjs"),Military=require("./economic_allocation_p02e.cjs"),Grades=require("./troop_grades.cjs"),Rivers=require("./great_rivers.cjs"),Raise=require("./replacements.cjs"),Winter=require("./winter.cjs"),Camps=require("./camp_sickness.cjs");
const cp=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,pos=n=>nat(n)&&n>0,txt=x=>typeof x==="string"&&x.trim().length>0,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),key=(...a)=>JSON.stringify(a);
const terrain={open:2,forest:3,hills:3,wetland:4,mountain:6,tundra:3,desolation:4,water:null,review:null};
// Gameplay parameter (owner choice, 2026-12): each day marched without food costs this many times the readiness an
// idle unfed day does, on top of the ordinary shortfall loss.
const HUNGRY_MARCH_EXTRA=2;
const defaults={monthDays:30,movement:30,terrainCost:terrain,roadCost:1,personFood:1,creatureFood:2,hardwareFood:0,attritionPermille:20,freightRange:12,edgeFreight:100000};
const hexId=(q,r)=>q+","+r,dist=(a,b)=>Math.max(Math.abs(a.q-b.q),Math.abs(a.r-b.r),Math.abs(a.q+a.r-b.q-b.r));
const indexes=new WeakMap(),places=new WeakMap(),verifiedHexes=new WeakMap(),verifiedPermissions=new WeakMap(),verifiedRosters=new WeakSet();
function ix(a){if(!trustedFrozen.has(a))return new Map(a.map(x=>[x.id,x]));let m=indexes.get(a);if(!m){m=new Map(a.map(x=>[x.id,x]));indexes.set(a,m)}return m}
const find=(a,id)=>trustedFrozen.has(a)?ix(a).get(id):a.find(x=>x.id===id),H=(s,id)=>find(s.hexes,id),G=(s,id)=>find(s.groups,id),D=(s,id)=>find(s.sites,id),C=(s,id)=>find(s.roster.cohorts,id),L=(s,id)=>find(s.roster.lots,id);
// Work remembered for the latest few maps or states only. In a long war every town that changes hands makes a new map, and
// Undo keeps many states: remembering the searches of all of them would fill the browser's memory.
function recent(most){const m=new Map();return {get(k){const v=m.get(k);if(v!==undefined){m.delete(k);m.set(k,v)}return v},set(k,v){m.delete(k);m.set(k,v);if(m.size>most)m.delete(m.keys().next().value)},delete:k=>m.delete(k)}}
const RECENT_MAPS=2,RECENT_STATES=8;
const groupPlace=id=>"group:"+id,sitePlace=id=>"site:"+id,fieldPlace=id=>"field:"+id;
function screenMap(csv){
 let rows=csv.trim().split(/\r?\n/);ok(rows.shift()==="column,row,terrain","unexpected terrain screen header");
 // Original screen coordinates retained. Convert odd-q offset into axial
 // using the registered grid's odd-column visible-row offset. This is a
 // candidate geometry crosswalk only, not a historical route assertion.
 return rows.map(l=>{let [x,y,t]=l.split(","),q=Number(x),v=Number(y);ok(nat(q)&&nat(v)&&Object.hasOwn(terrain,t),"invalid terrain screen row");
  let r=v-(q%2)-Math.floor(q/2);return {id:hexId(q,r),q,r,terrain:t,owner:null,sourceColumn:q,sourceRow:v,evidence:"TA3019 raster screen; SA terrain and ownership unadjudicated"}});
}
function relation(s,a,b){if(a===b)return "allied";return s.relations.find(x=>x.a===a&&x.b===b||x.a===b&&x.b===a)?.kind??"neutral"}
// Construction is a separate, explicit and revocable grant; owner retains the depot.
// Forward depots (owner idea 2026-12-23, journalled setting): an army may also build a depot on enemy land it stands on,
// and so occupies that hex. Neutral land still needs its owner's construction rights.
const forwardOnEnemy=(s,actor,owner)=>!!s.forwardDepots&&(owner===null||hostile(s,actor,owner));
function constructionFriend(s,actor,owner){return actor===owner||forwardOnEnemy(s,actor,owner)||owner!==null&&!hostile(s,actor,owner)&&s.permissions.some(p=>p.actor===actor&&p.owner===owner&&p.transit&&p.supply&&p.construction===true)}
const hostile=(s,a,b)=>a!==null&&b!==null&&relation(s,a,b)==="hostile";
const friendly=(s,a,b)=>a!==null&&b!==null&&relation(s,a,b)==="allied";
// Explicit neutral supply access permits manual transfers; automatic monthly draws remain allied-only.
// A faction with no settlement that produces food left (owner 2026-12-23). Its armies may join an ally, which then commands
// them (g.command), until one of its towns is freed; or, with no ally, surrender to an enemy rather than starve.
const townless=(s,f)=>!s.sites.some(d=>d.owner===f&&d.production>0);
const supplyFriend=(s,a,b)=>friendly(s,a,b)||a!==null&&b!==null&&!hostile(s,a,b)&&s.permissions.some(p=>p.actor===a&&p.owner===b&&p.supply);
function access(s,a,h,freight=false){return h.owner===a||friendly(s,a,h.owner)||h.owner===null&&!freight||!freight&&hostile(s,a,h.owner)||s.permissions.some(p=>p.actor===a&&p.owner===h.owner&&(freight?p.supply:p.transit))}
function lotsAt(s,p){let a=s.roster.lots;if(!trustedFrozen.has(a))return a.filter(l=>l.place===p);let m=places.get(a);if(!m){m=new Map();for(let l of a){let v=m.get(l.place)??[];v.push(l);m.set(l.place,v)}places.set(a,m)}return m.get(p)??[]}
function groupLots(s,id){return lotsAt(s,groupPlace(id))}
const aboard=l=>!["inactive","dead","destroyed","missing","unassessed"].includes(l.status);
function lotDemand(s,ls){return sum(ls.filter(aboard),l=>{let c=C(s,l.cohortId);return l.quantity*(c.domain==="personnel"?s.rules.personFood:c.domain==="creature"?s.rules.creatureFood:c.domain==="hardware"?s.rules.hardwareFood:0)})}
function demand(s,g){return lotDemand(s,groupLots(s,g.id))}
const siteLots=(s,id)=>lotsAt(s,sitePlace(id));
const defended=(s,d)=>siteLots(s,d.id).some(l=>l.owner===d.owner&&l.status==="ready"&&!l.package&&["personnel","creature"].includes(C(s,l.cohortId).domain));
function present(s,g){return groupLots(s,g.id).some(l=>aboard(l)&&l.status!=="captured")}
const canFight=(s,l)=>{let c=C(s,l.cohortId);return l.status==="ready"&&(c.domain==="personnel"&&!["crew","administrative","marauderCrew"].includes(c.kind)||c.domain==="creature"&&!["pairedMount","draft","mount"].includes(c.kind))};
function combatReady(s,g){return groupLots(s,g.id).some(l=>canFight(s,l))}
// Supply raids (owner 2027-01-01: on in new campaigns). Set by a journalled "supply-raids" order; absent = off, so older saves replay
// unchanged. A force with fewer fit soldiers than raids.floor can't take or burn a place, stop a settlement's output
// or bother a supply train. From the floor up, each fit soldier takes or spoils raids.perMan rations a month of the
// food whose road comes within RAID_REACH of him, and the rest gets through (raidedDraw). Raiders are soldiers sent out
// without wagons (light, set when they leave their army), however many they are. Any other force is an army: it holds its
// hex and shuts it to trains, as without this rule, but doesn't scatter along the roads.
const RAID_POLICY="supply-raids-2026-12-30",fitNow=(s,g)=>sum(groupLots(s,g.id).filter(l=>canFight(s,l)),l=>l.quantity),fitOf=new WeakMap();
// Asked for many armies again and again, so it is kept with a frozen list of soldiers.
function fit(s,g){const a=s.roster.lots;if(!trustedFrozen.has(a)||!trustedFrozen.has(s.roster.cohorts))return fitNow(s,g);let k=fitOf.get(a);if(!k||k.cohorts!==s.roster.cohorts)fitOf.set(a,k={cohorts:s.roster.cohorts,men:new Map()});let n=k.men.get(g.id);if(n===undefined)k.men.set(g.id,n=fitNow(s,g));return n}
const inForce=(s,g)=>!s.raids||fit(s,g)>=s.raids.floor;
// Raiders who have eaten their own food live off the people whose land they stand on, never their own side's: raiders of
// Sauron's side on anyone's land, all others only on an enemy's. Fewer than the floor find enough without anyone's stores.
const livesOff=(s,g)=>{const owner=s.raids&&g.light&&inForce(s,g)?H(s,g.hex).owner:null;return owner!==null&&!friendly(s,g.owner,owner)&&(hostile(s,g.owner,owner)||Dip.camp(g.owner)==="evil")?owner:null};
// Losses to hunger in the field (owner 2026-12-29, every people). Set by a journalled "hunger-losses" order; absent in older campaigns. An army that
// went without any food for a month loses permille of its fit soldiers, on top of what a fed army loses, and in proportion
// if it went without part of it. gone: how many in a thousand of these are lost for good (dead, or home); the rest
// are scattered, and come back once fed. Garrisons and armies shut in a besieged fortress keep the older figure (attritionPermille), as hungry marches do.
const HUNGER_POLICY="hunger-losses-2026-12-28";
const RAID_REACH=2; // hexes, 24 miles: about a day's march
// Nobody in this army can fight: no soldier ready, only wounded, scattered and unarmed people.
const fighters=(s,g)=>sum(groupLots(s,g.id).filter(l=>{const c=C(s,l.cohortId);return l.status==="ready"&&(c.kind==="ordinary"||!!c.roleStockId)}),l=>l.quantity);
function calendar(s){let x=s.genesis.calendarStart;if(!x)return null;let n=x.month-1+s.turn;return {year:x.year+Math.floor(n/12),month:n%12+1,era:x.era??"S.A."}}
// Armies of one people alone in a hex are never in contact, so only shared hexes are looked at closely.
const met=recent(RECENT_STATES);
// Kept for states whose last order is complete; within an order armies still move.
function contacts(s){if(replaying||!journalMeta.has(s.events))return contactsNow(s);let k=met.get(s.groups);if(!k||k.roster!==s.roster||k.relations!==s.relations)met.set(s.groups,k={roster:s.roster,relations:s.relations,list:contactsNow(s)});return k.list.map(c=>({hex:c.hex,groups:c.groups.slice()}))}
function contactsNow(s){const owner=new Map(),shared=new Set();for(const g of s.groups){const o=owner.get(g.hex);if(o===undefined)owner.set(g.hex,g.owner);else if(o!==g.owner)shared.add(g.hex)}if(!shared.size)return [];
 let by=new Map();for(let g of s.groups.filter(g=>shared.has(g.hex)&&present(s,g))){let a=by.get(g.hex)??[];a.push(g);by.set(g.hex,a)}return [...by].flatMap(([hex,gs])=>gs.some(g=>gs.some(h=>hostile(s,g.owner,h.owner)))?[{hex,groups:gs.map(g=>g.id)}]:[])}
// Who holds a prisoner: the recorded custodian, or the other side of the battle when custody was left open.
function captors(s,l){return l.custodian!=="unknown"?[l.custodian]:(s.roster.battles.find(b=>b.id===l.battleId)?.sides??[]).filter(x=>!x.includes(l.owner)).flat()}
// Where a freed prisoner goes: scattered to the nearest safe settlement of their own, one with a month of food for them
// if there is one, joining an army of theirs that stands there. With no settlement, the nearest army; with neither, null.
// ended: the battle on that hex ends with this order, so its prisoners can leave.
function homeward(s,ended=null){
 const h=new Map(),spot=id=>{let x=h.get(id);if(!x){const [q,r]=id.split(",").map(Number);h.set(id,x={q,r})}return x},reserved=new Set(s.engagements.filter(x=>x.status==="reserved").map(x=>x.hex)),unsafe=new Set([...contacts(s).map(c=>c.hex),...s.sieges.filter(z=>z.status==="active").map(z=>D(s,z.site).hex),...reserved]);
 return l=>{const from=location(s,l.place)?.hex;if(!from||from!==ended&&reserved.has(from))return null;
  const near=(a,b)=>dist(spot(a.hex),spot(from))-dist(spot(b.hex),spot(from))||a.id.localeCompare(b.id),need=l.quantity*s.rules.personFood*s.rules.monthDays,safe=x=>x.owner===l.owner&&!unsafe.has(x.hex);
  const homes=s.sites.filter(safe).sort(near),home=homes.find(d=>d.stock>=need)??homes[0],army=s.groups.filter(g=>safe(g)&&present(s,g)&&(!home||g.hex===home.hex)).sort(near)[0];
  return army?groupPlace(army.id):home?sitePlace(home.id):null}
}
// The prisoners an order frees (owner 2026-12-24, every faction): when the army that holds them is beaten in battle, caught
// or surrenders, or the town that holds them is taken, the winners free all of their own people and of their allies.
// Those lying in nobody's custody on the field go free with the field.
const FREEING=["settle","overrun","capitulate","surrender-site","capture-site"];
function rescued(s,e){
 if(!FREEING.includes(e.kind))return [];
 const held=s.roster.lots.filter(l=>l.status==="captured"&&l.place&&C(s,l.cohortId).domain==="personnel");if(!held.length)return [];
 let winners,places,hex;const at=(hex,owners)=>s.groups.filter(g=>g.hex===hex&&owners(g.owner)).map(g=>groupPlace(g.id));
 if(e.kind==="settle"){const x=find(s.engagements,e.battleId),f=e.settlement?.scopes?.find(z=>z.id==="main")?.fieldPossession,sides=s.roster.battles.find(b=>b.id===e.battleId)?.sides;if(!x||!sides||f!==0&&f!==1)return [];
  winners=sides[f];hex=x.hex;places=at(hex,o=>sides[1-f].includes(o))}
 else if(e.kind==="overrun"||e.kind==="capitulate"){const to=G(s,e.to);if(!to)return [];winners=[to.owner];places=(e.groups??[e.group]).map(groupPlace)}
 else{const g=G(s,e.group),d=D(s,e.site);if(!g||!d)return [];winners=[g.owner];hex=d.hex;places=[sitePlace(d.id),...at(hex,o=>hostile(s,g.owner,o))]}
 const from=new Set(places),field=hex?fieldPlace(hex):null,own=o=>winners.some(w=>relation(s,w,o)==="allied"),foe=k=>winners.some(w=>hostile(s,w,k));
 return held.filter(l=>own(l.owner)&&(from.has(l.place)||l.place===field&&captors(s,l).length&&captors(s,l).every(foe)));
}
function rescue(s,e){const lots=rescued(s,e);if(!lots.length)return [];const to=homeward(s,e.kind==="settle"?find(s.engagements,e.battleId).hex:null);return lots.map(l=>({lotId:l.id,quantity:l.quantity,place:to(l)})).filter(m=>m.place)}
// A siege with defenders inside records who faced each other when the gates shut. That meeting is settled for now:
// it no longer waits for a battle, until an enemy of the besieger who was not there (a relief army) arrives.
const siegeAt=(s,hex)=>s.sieges.find(z=>z.status==="active"&&D(s,z.site).hex===hex);
function heldBySiege(s,c){const z=siegeAt(s,c.hex);return !!z?.groups&&c.groups.every(id=>z.groups.includes(id)||!hostile(s,G(s,id).owner,z.attacker))}
const waiting=s=>contacts(s).filter(c=>!heldBySiege(s,c));
// Supply trains reach an army unless it faces an enemy. A besieger's camp is reached; the besieged are cut off.
function trainsReach(s,g,cs=contacts(s)){const c=cs.find(c=>c.hex===g.hex);if(!c)return true;const z=siegeAt(s,g.hex);return !!z&&heldBySiege(s,c)&&!hostile(s,g.owner,z.attacker)}
function besieged(s,id){return s.sieges.some(z=>z.site===id&&z.status==="active")}
function location(s,p){if(!p)return null;if(p.startsWith("group:"))return G(s,p.slice(6));if(p.startsWith("site:"))return D(s,p.slice(5));if(p.startsWith("field:")){let h=H(s,p.slice(6));return h?{hex:h.id,owner:null}:null}return null}
function validRelation(s,x){return txt(x.a)&&txt(x.b)&&x.a!==x.b&&s.factions.includes(x.a)&&s.factions.includes(x.b)&&["hostile","allied","neutral"].includes(x.kind)}
const P03_POLICY="p03-owner-2026-12-20",p03Foot=c=>c.domain==="personnel"&&c.kind==="ordinary"&&!c.roleStockId&&["HI","LI","AR","PH","LE","HO"].includes(c.code?.slice(1));
const LANDING_DAYS=60;
// The ally for whom this army's people would free a settlement: whoever held it when the war began (owner 2026-12-23).
function freedFor(s,captor,d){const first=s.genesis.sites?.find(x=>x.id===d.id)?.owner;return first&&first!==captor&&first!==d.owner&&friendly(s,captor,first)?first:null}
// The troops a delayed people still has waiting at one of its landing places.
const landingLots=(s,owner,site)=>s.roster.lots.filter(l=>l.place==="site:"+site&&l.owner===owner&&l.status==="inactive"&&!l.package&&["personnel","hardware","creature"].includes(find(s.roster.cohorts,l.cohortId).domain)&&find(s.roster.cohorts,l.cohortId).kind!=="administrative"&&!find(s.roster.cohorts,l.cohortId).conditional);
// Where each waiting force can land now: its own landing place, or another of that people's while the first is in
// enemy hands or an enemy army stands there. With no place free, all of them attack the one the fewest enemy soldiers
// hold, together (owner 2026-12-23). held: forces that cannot land anywhere, because nobody they are at war with holds it.
function weakestHeld(s,owner,places){
 const foes=d=>s.groups.filter(g=>g.hex===d.hex&&hostile(s,owner,g.owner)&&present(s,g)),men=d=>sum(foes(d),g=>sum(groupLots(s,g.id).filter(l=>l.status==="ready"&&find(s.roster.cohorts,l.cohortId).domain==="personnel"),l=>l.quantity));
 return places.filter(d=>hostile(s,owner,d.owner)||foes(d).length).map(d=>({d,men:men(d)})).sort((a,b)=>a.men-b.men||(a.d.id<b.d.id?-1:1))[0]?.d??null}
function landings(s){
 const out=[],held=[];for(const [owner,turn] of Object.entries(s.genesis.releaseTurn??{})){if(!turn||s.turn<turn)continue;
  const places=s.sites.filter(d=>landingLots(s,owner,d.id).length),open=s.sites.filter(d=>d.owner===owner&&activeSite(s,d,owner)),target=open.length?null:weakestHeld(s,owner,places);
  for(const d of places){const at=open.find(o=>o.id===d.id)??open[0];if(at)out.push({owner,from:d.id,at:at.id});else if(target)out.push({owner,from:d.id,at:target.id,assault:true});else held.push({owner,from:d.id})}}
 return {ready:out,held};
}
const released=(s,owner)=>s.turn>=(s.genesis.releaseTurn?.[owner]??0);
const foodTotal=s=>sum(s.sites,x=>x.stock)+sum(s.groups,x=>x.stock);
const journalMeta=new WeakMap();
function orderNumber(id){if(typeof id!=="string"||!/^order-[1-9][0-9]*$/.test(id))return 0;let n=Number(id.slice(6));return Number.isSafeInteger(n)?n:0}
function journalFacts(events){
 const memo=journalMeta.get(events);if(memo)return memo;
 ok(Array.isArray(events),"duplicate strategic identity");
 let ids=new Set(),lastTurn=-Infinity,maxOrder=0;
 for(let e of events){ok(txt(e.id)&&!ids.has(e.id),"duplicate strategic identity");ids.add(e.id);ok(e.turn>=lastTurn&&txt(e.reason),"bad strategic journal");lastTurn=e.turn;maxOrder=Math.max(maxOrder,orderNumber(e.id))}
 return {lastTurn,maxOrder}
}
function hasEventId(s,id){const n=orderNumber(id),meta=journalMeta.get(s.events);return n&&meta&&n>meta.maxOrder?false:s.events.some(e=>e.id===id)}
function completeJournal(t,s){
 const prior=journalFacts(s.events);let {lastTurn,maxOrder}=prior;
 for(let i=replaying?replaying.count:s.events.length;i<t.events.length;i++){let e=t.events[i];ok(e.turn>=lastTurn&&e.turn<=t.turn&&txt(e.id)&&txt(e.reason),"bad strategic journal");lastTurn=e.turn;maxOrder=Math.max(maxOrder,orderNumber(e.id));deepFreeze(e)}
 // What lightly() makes is thrown away, and freezing a list of thousands of orders for it takes time.
 if(replaying)replaying.count=t.events.length;else{if(!light)Object.freeze(t.events);trustedFrozen.add(t.events)}journalMeta.set(t.events,{lastTurn,maxOrder});
}
function trustedImmutable(x){return !!x&&typeof x==="object"&&trustedFrozen.has(x)}
// See lightly() in unified_roster.cjs. What comes out of it is not frozen or checked as a whole until keep() has done so.
let light=false;function lightly(f){const was=light;light=true;try{return U.lightly(f)}finally{light=was}}
function keep(s){for(const x of [s.roster,s.roster.lots,s.roster.cohorts])trustedFrozen.delete(x);deepFreeze(s.roster);trustedFrozen.add(s.roster);validate(s);return s}
// Where the lots of a roster stand and who holds them there, each combination once; and the packages they belong to.
// Kept for a frozen roster, because every order checks the state twice and a long war has thousands of lots.
const lotFacts=new WeakMap();
function factsOf(lots){
 let m=lotFacts.get(lots);if(m)return m;const places=new Map(),packages=new Set();
 for(const l of lots){if(l.package!==undefined)packages.add(l.package);if(!l.place)continue;const holder=l.status==="captured"?l.custodian:l.owner,committed=l.status==="committed",k=l.place+"|"+committed+"|"+holder;if(!places.has(k))places.set(k,{place:l.place,holder,committed})}
 m={places:[...places.values()],packages:[...packages]};if(trustedFrozen.has(lots))lotFacts.set(lots,m);return m}
const lotPlaces=lots=>factsOf(lots).places,lotPackages=lots=>factsOf(lots).packages;
function validate(s){
 if(light)return true;
 ok(s?.schema==="EVS-strategy-v1"&&["setup","orders"].includes(s.phase)&&nat(s.turn)&&s.day===s.roster.day&&s.day===s.genesis.roster.day+s.turn*s.rules.monthDays,"bad calendar");if(!verifiedRosters.has(s.roster)){U.validate(s.roster);if(trustedFrozen.has(s.roster))verifiedRosters.add(s.roster)}
 for(let a of [s.sites,s.groups,s.sieges,s.engagements])ok(Array.isArray(a)&&new Set(a.map(x=>x.id)).size===a.length&&a.every(x=>txt(x.id)),"duplicate strategic identity");
 ok(new Set(s.factions).size===s.factions.length&&s.factions.every(txt),"invalid factions");
 let hexSignature=JSON.stringify([s.factions,Object.keys(s.rules.terrainCost).sort()]);if(verifiedHexes.get(s.hexes)!==hexSignature){ok(Array.isArray(s.hexes)&&new Set(s.hexes.map(h=>h.id)).size===s.hexes.length&&s.hexes.every(h=>txt(h.id)),"duplicate strategic identity");ok(s.hexes.every(h=>Number.isSafeInteger(h.q)&&Number.isSafeInteger(h.r)&&h.id===hexId(h.q,h.r)&&Object.hasOwn(s.rules.terrainCost,h.terrain)&&(h.owner===null||s.factions.includes(h.owner))),"invalid hex");if(trustedFrozen.has(s.hexes))verifiedHexes.set(s.hexes,hexSignature)}
 const hexBy=ix(s.hexes),groupBy=new Map(s.groups.map(g=>[g.id,g])),siteBy=new Map(s.sites.map(d=>[d.id,d]));
 ok(s.sites.every(d=>hexBy.has(d.hex)&&nat(d.stock)&&nat(d.capacity)&&d.stock<=d.capacity&&nat(d.production)&&nat(d.recruitCap)&&nat(d.recruited)&&d.recruited<=d.recruitCap&&nat(d.fort)&&d.owner===hexBy.get(d.hex).owner&&txt(d.owner))&&new Set(s.sites.map(d=>d.hex)).size===s.sites.length,"invalid site");
 ok(s.groups.every(g=>hexBy.has(g.hex)&&s.factions.includes(g.owner)&&nat(g.stock)&&nat(g.capacity)&&g.stock<=g.capacity&&nat(g.spent)&&g.spent<=s.rules.movement&&nat(g.marchDays)&&g.marchDays<=s.rules.monthDays&&(g.clock===undefined||nat(g.clock)&&g.clock>=g.marchDays&&g.clock<=s.rules.monthDays)&&(g.hungry===undefined||nat(g.hungry)&&g.hungry<=s.rules.monthDays)&&(g.command===undefined||g.command!==g.owner&&s.factions.includes(g.command))),"invalid group");
 ok(s.relations.every(x=>validRelation(s,x))&&new Set(s.relations.map(x=>[x.a,x.b].sort().join("|"))).size===s.relations.length,"invalid relations");
 let permissionSignature=JSON.stringify(s.factions);if(verifiedPermissions.get(s.permissions)!==permissionSignature){ok(s.permissions.every(p=>s.factions.includes(p.actor)&&s.factions.includes(p.owner)&&p.actor!==p.owner&&typeof p.transit==="boolean"&&typeof p.supply==="boolean"&&(p.construction===undefined||typeof p.construction==="boolean"&&(!p.construction||p.transit&&p.supply))),"invalid permissions");if(trustedFrozen.has(s.permissions))verifiedPermissions.set(s.permissions,permissionSignature)}
 for(const {place,holder,committed} of lotPlaces(s.roster.lots)){let p=place.startsWith("group:")?groupBy.get(place.slice(6)):place.startsWith("site:")?siteBy.get(place.slice(5)):place.startsWith("field:")?hexBy.get(place.slice(6)):null;ok(p,"orphan physical location");if(place.startsWith("group:"))ok(p.owner===holder,"group custody/owner mismatch");if(committed)ok(place.startsWith("group:")||place.startsWith("site:"),"committed outside physical formation")}
 for(let z of s.sieges){let d=siteBy.get(z.site);ok(d&&nat(z.months)&&["active","lifted","captured"].includes(z.status)&&s.factions.includes(z.attacker),"invalid siege");if(z.status==="active")ok(d.fort>0&&hostile(s,z.attacker,d.owner)&&s.groups.some(g=>g.hex===d.hex&&g.owner===z.attacker&&present(s,g)),"siege has no besieger")}
 if(s.engagements.length){const battleBy=new Map(s.roster.battles.map(b=>[b.id,b]));for(let e of s.engagements){let b=battleBy.get(e.id);ok(b&&b.status===e.status&&hexBy.has(e.hex),"engagement/roster mismatch");if(e.status==="reserved")ok(e.groups.every(id=>groupBy.get(id)?.hex===e.hex),"reserved army moved")}}
 ok(nat(s.food.initial)&&nat(s.food.produced)&&nat(s.food.consumed)&&nat(s.food.discarded)&&(s.food.landed===undefined||nat(s.food.landed))&&foodTotal(s)===s.food.initial+s.food.produced+(s.food.landed??0)-s.food.consumed-s.food.discarded,"supply not conserved");
 if(s.packages!==undefined){ok(Array.isArray(s.packages)&&new Set(s.packages.map(p=>p.id)).size===s.packages.length&&s.packages.every(p=>txt(p.id)&&p.policy===P03_POLICY&&siteBy.has(p.site)&&s.factions.includes(p.owner)&&nat(p.turn)&&p.eligibleTurn===p.turn+1&&["reserve","recalled"].includes(p.status)),"invalid reserve package");const pk=new Map(s.packages.map(p=>[p.id,p]));ok(lotPackages(s.roster.lots).every(x=>pk.get(x)?.status==="reserve"),"lot tagged to an unknown or recalled package")}
 else ok(!lotPackages(s.roster.lots).length,"package lot without package record");
 ok(s.replacements===undefined||pos(s.replacements.permille)&&s.replacements.permille<=1000&&nat(s.replacements.raised),"invalid settings for new soldiers");
 ok(s.camps===undefined||["sick","dead","crowd"].every(k=>pos(s.camps[k]))&&s.camps.sick<=1000&&s.camps.dead<=1000,"invalid camp settings");
 ok(s.winter===undefined||pos(s.winter.days)&&pos(s.winter.full)&&s.winter.days<=s.winter.full&&s.winter.full<=30&&s.rules.movement===(Winter.winter(calendar(s))?s.winter.days:s.winter.full),"invalid winter settings");
 ok(s.rivers===undefined||pos(s.rivers.days)&&Array.isArray(s.rivers.edges),"invalid river settings");
 ok(s.trains===undefined||s.trains.policy===TRAIN_POLICY&&nat(s.trains.rangeKm)&&s.trains.rangeKm<=400&&nat(s.trains.lossPermillePer100km)&&s.trains.lossPermillePer100km<=1000&&s.trains.metresPerHex===METRES_PER_HEX&&nat(s.trains.consumedByTrainsSP)&&(s.trains.haulage===undefined||s.trains.haulage===true&&s.rules.edgeFreight===HAUL_CAP)&&(s.trains.enemyLand===undefined||s.trains.enemyLand===true),"invalid supply train settings");
 ok(s.raids===undefined||s.raids.policy===RAID_POLICY&&pos(s.raids.floor)&&pos(s.raids.perMan)&&nat(s.raids.taken)&&nat(s.raids.eaten)&&Array.isArray(s.raids.last)&&Array.isArray(s.raids.now),"invalid supply raid settings");
 ok(s.hunger===undefined||s.hunger.policy===HUNGER_POLICY&&pos(s.hunger.permille)&&s.hunger.permille<=1000&&nat(s.hunger.gone)&&s.hunger.gone<=1000,"invalid hunger setting");
 if(s.genesis.p02e)Military.validate(s);else ok(!s.military,"unexpected military ledger");
 ok(journalFacts(s.events).lastTurn<=s.turn,"bad strategic journal");return true
}
function create(ledger,options){
 ok(txt(options?.assumption)&&Array.isArray(options.hexes)&&options.hexes.length&&Array.isArray(options.factions)&&nat(options.roster?.day??0),"explicit map and initial readiness required");
 let rules={...defaults,...cp(options.rules??{}),terrainCost:{...terrain,...cp(options.rules?.terrainCost??{})}};
 ok(rules.monthDays===30&&pos(rules.movement)&&rules.movement<=30&&pos(rules.roadCost)&&pos(rules.personFood)&&nat(rules.creatureFood)&&nat(rules.hardwareFood)&&nat(rules.attritionPermille)&&rules.attritionPermille<=1000&&pos(rules.freightRange)&&pos(rules.edgeFreight)&&Object.values(rules.terrainCost).every(x=>x===null||pos(x)),"invalid provisional rule configuration");
 ok(Object.entries(options.releaseTurn??{}).every(([f,n])=>options.factions.includes(f)&&nat(n)),"invalid delayed release");
 ok(!options.calendarStart||pos(options.calendarStart.year)&&pos(options.calendarStart.month)&&options.calendarStart.month<=12,"invalid calendar start");
 let genesis=cp(options);genesis.roster.day=genesis.roster.day??0;
 let s={schema:"EVS-strategy-v1",genesis,rules,turn:0,day:genesis.roster.day,phase:"setup",factions:cp(options.factions),hexes:cp(options.hexes),sites:(options.sites??[]).map(d=>({...cp(d),recruited:0})),groups:[],relations:cp(options.relations??[]),permissions:cp(options.permissions??[]),roads:cp(options.roads??[]),blocked:cp(options.blocked??[]),sieges:[],engagements:[],freight:{},food:{initial:sum(options.sites??[],d=>d.stock),produced:0,consumed:0,discarded:0},roster:U.create(ledger,genesis.roster),events:[]};
 if(genesis.p02e){
  s.groups=genesis.p02e.groups.map(({slots,dailySP,...g})=>({...cp(g),spent:0,marchDays:0,shortage:0}));
  s.phase="orders";s.food.initial=foodTotal(s);s.military=Military.create(s);
  for(const g of genesis.p02e.groups){
   const a=s.groups.find(x=>x.id===g.id),ls=groupLots(s,g.id);
   ok(released(s,g.owner)&&H(s,g.hex).owner===g.owner&&g.slots===sum(ls,l=>l.quantity)&&g.slots<=genesis.p02e.slotCap&&g.dailySP===lotDemand(s,ls)&&g.stock===60*g.dailySP&&g.capacity===g.stock,"invalid full-roster opening group "+g.id);
  }
  for(const d of s.sites)ok(!siteLots(s,d.id).some(l=>l.status==="ready"&&(!released(s,l.owner)||l.owner!==d.owner)),"unlawful opening garrison");
 }
 for(let a of [...s.roads,...s.blocked])ok(Array.isArray(a)&&a.length===2&&H(s,a[0])&&H(s,a[1])&&dist(H(s,a[0]),H(s,a[1]))===1,"bad edge override");
 validate(s);return s
}
// Supply trains (owner decision 2026-12-20). Angus's baseline: direct overland supply range 100 km measured
// along the actual route, and 10% of the cargo consumed by the train per 100 km one-way (return trip
// included; Erdkamp 1998, Roth 1999). Set by a journalled "supply-trains" order; absent = off, so older
// saves replay unchanged. At month end an army is fed from friendly depots it can reach along hexes it may
// use for supply, nearest first (its own hex first, at no loss). Route length = hex steps x 12 miles
// (19,312 m). Train consumption is tallied separately (consumedByTrainsSP); trains do not use the
// depot-to-depot freight edge capacity, and there is no river or sea haulage here.
// Train haulage (owner decision 2026-12-21: the flat 100,000 SP per edge per month freight cap had no
// source). With haulage on, depot-to-depot freight pays the same train loss per hex of its path and has
// no flat monthly cap; rules.edgeFreight is set to HAUL_CAP so every planner sees no edge limit.
const TRAIN_POLICY="supply-trains-2026-12-20",METRES_PER_HEX=19312,HAUL_CAP=1e12;
function haulLoss(t,quantity,hexes){return t.trains?.haulage?Math.floor(quantity*t.trains.lossPermillePer100km*hexes*t.trains.metresPerHex/1e8):0}
// The map as the trains see it: every hex with its open neighbours. That depends on the ground alone, never on who holds
// it, so one campaign needs it once.
const grounds=new WeakMap();let searchNo=0;
function groundOf(s){
 const kind=JSON.stringify([s.blocked,s.rules.terrainCost]),own=trustedFrozen.has(s.genesis);let by=own?grounds.get(s.genesis):null;const known=by?.get(kind);if(known)return known;
 const cost=s.rules.terrainCost,at=new Map(s.hexes.map((h,i)=>[h.id,{id:h.id,i,q:h.q,r:h.r,open:cost[h.terrain]!=null,next:null,seen:0}])),shut=new Set(s.blocked.map(a=>[...a].sort().join("|")));
 const next=x=>{if(x.next)return x.next;const a=[];if(x.open)for(const [dq,dr] of [[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]]){const y=at.get(hexId(x.q+dq,x.r+dr));if(y?.open&&!shut.has([x.id,y.id].sort().join("|")))a.push(y)}return x.next=a};
 const ground={at,next,key:"g"+(++factNo)};if(own){if(!by)grounds.set(s.genesis,by=new Map());by.set(kind,ground)}return ground}
let factNo=0,lastSearched=null;const trainMemo=recent(RECENT_STATES),trainShared=recent(RECENT_MAPS),reached=new WeakMap(),facts=new Map(),rightsOf=new WeakMap();
function trainSources(s,g){
 const T=s.trains;if(!T||!T.rangeKm)return [];
 let known=trainMemo.get(s);if(!known){known=new Map();trainMemo.set(s,known)}const ask="#src|"+g.owner+"|"+g.hex,was=known.get(ask);if(was)return was.slice();
 const answer=trainSourcesNow(s,g,T);known.set(ask,answer);return answer.slice();
}
// closed: hexes to do without, asked to find out whether the road passes there (raidedDraw).
function trainSourcesNow(s,g,T,closed=null){
 const risk=closed?"|without "+closed.join(","):"";
 const reach=Math.floor(T.rangeKm*1000/T.metresPerHex);
 // Hex searches depend only on the map, blocked edges, rights and hostile positions: memoised per state, with the
 // state's present formations, contacts and sieges indexed once (these scans dominated openings with many depots).
 const memo=trainMemo.get(s),kept0=(key,make)=>{let v=memo.get(key);if(v===undefined){v=make();memo.set(key,v)}return v};
 let X=memo.get("#ctx");if(!X){const owners=new Map();for(const x of s.groups)if(present(s,x)&&inForce(s,x)&&!(s.raids&&x.light)){const a=owners.get(x.hex)??[];a.push(x.owner);owners.set(x.hex,a)}
  const sieged=new Set(s.sieges.filter(z=>z.status==="active").map(z=>z.site));
  X={owners,sieged,siegeHexes:new Set([...sieged].map(id=>D(s,id).hex)),contactHexes:new Set(contacts(s).map(c=>c.hex))};memo.set("#ctx",X)}
 // Trains in enemy land (T.enemyLand): a train may cross enemy-owned hexes where no enemy army stands and no
 // unbesieged enemy fortress or garrison holds the ground. Without it, trains never enter enemy land.
 const mayCross=h=>access(s,g.owner,h,true)||!!T.enemyLand&&hostile(s,g.owner,h.owner);
 // Trains risk a road where raiders lie in wait: nobody told them.
 // Where the trains cannot go in this state: enemy armies, sieges and held enemy ground.
 let shut=memo.get("#shut|"+g.owner+risk);if(!shut){shut=new Set([...[...X.owners].filter(([,os])=>os.some(o=>hostile(s,g.owner,o))).map(([id])=>id),...X.siegeHexes,...(T.enemyLand?s.sites.filter(d=>hostile(s,g.owner,d.owner)&&(d.fort>0||defended(s,d))).map(d=>d.hex):[]),...(closed??[])]);memo.set("#shut|"+g.owner+risk,shut)}
 // Searches are shared between states with the same frozen map and ground, and the same peoples through whose land these
 // trains may pass and whose settlements they may use. Armies move all the time, but a search depends only on those that
 // stand where it could come, so it is filed under just these.
 // When some land changes hands, the searches that could not have come there still hold: they are taken from the map used last.
 let shared=null;if(trustedImmutable(s.hexes)){shared=trainShared.get(s.hexes);if(!shared||shared.size>12000){shared=new Map();trainShared.set(s.hexes,shared);
  const old=lastSearched;if(old&&old.hexes!==s.hexes&&old.hexes.length===s.hexes.length){const moved=[];let same=true;for(let i=0;i<s.hexes.length;i++){const a=s.hexes[i],b=old.hexes[i];if(a!==b){if(a.id!==b.id){same=false;break}if(a.owner!==b.owner)moved.push(a)}}if(same)shared.older={from:old.shared,moved}}
  if(old)old.shared.older=null}
  lastSearched={hexes:s.hexes,shared}}
 const kept=(key,make)=>{let v=memo.get(key);if(!v){v=make();memo.set(key,v)}return v};
 // Which peoples these are is a long text, so it is filed under a short number that stands for it.
 // They change only with a treaty, a war or a right of passage, so the answer is kept with the list of those rights.
 const rights=kept("#rights|"+g.owner,()=>{const ground=kept("#ground",()=>groundOf(s)),granted=trustedFrozen.has(s.permissions),pacts=kept("#pacts",()=>JSON.stringify([s.relations,s.factions,!!T.enemyLand])),ask=ground.key+"|"+g.owner+"|"+pacts;
  let by=granted?rightsOf.get(s.permissions):null;if(granted&&!by)rightsOf.set(s.permissions,by=new Map());const before=by?.get(ask);if(before)return before;
  const cross=new Set([...s.factions,null].filter(o=>mayCross({owner:o}))),friends=new Set(s.factions.filter(o=>supplyFriend(s,g.owner,o))),text=ground.key+"|"+JSON.stringify([[...cross],[...friends]]);let sig=facts.get(text);if(!sig)facts.set(text,sig="n"+(++factNo));const r={ground,cross,friends,sig};by?.set(ask,r);return r}),{ground,cross,sig}=rights;
 const shutBy=kept("#shutBy|"+g.owner+risk,()=>[...shut].sort());
 const none=new Set(),unhindered=(from,limit)=>searched(g.owner+"|"+from+"|"+limit+"|"+sig,from,limit,()=>bfsNow(from,limit,none)),bfs=(from,limit)=>{const key=g.owner+"|"+from+"|"+limit;return kept(key+risk,()=>{
  const free=unhindered(from,limit),near=shutBy.filter(h=>h!==from&&free.has(h));
  return near.length?searched(key+"|"+sig+"|"+near.join("|"),from,limit,()=>bfsNow(from,limit,shut)):free})};
 const fromShared=(key,make)=>{let v=shared?.get(key);if(!v){v=make();shared?.set(key,v)}return v};
 const searched=(key,from,limit,make)=>fromShared(key,()=>{const old=shared?.older,v=old?.from.get(key);if(!v)return make();const at=H(s,from);return old.moved.some(h=>dist(at,h)<=limit)?make():v});
 const bfsNow=(from,limit,shut)=>{const no=++searchNo,seen=new Map([[from,0]]),first=ground.at.get(from),queue=[first],far=[0];first.seen=no;
  for(let i=0;i<queue.length;i++){const n=far[i];if(n>=limit)break;for(const x of ground.next(queue[i]))if(x.seen!==no){x.seen=no;if(!shut.has(x.id)&&cross.has(s.hexes[x.i].owner)){seen.set(x.id,n+1);queue.push(x);far.push(n+1)}}}return seen};
 // Same test as activeSite(s,d,d.owner), on the indexed state.
 const friend=o=>rights.friends.has(o);
 const usable=d=>friend(d.owner)&&!X.contactHexes.has(d.hex)&&!X.sieged.has(d.id)&&!(X.owners.get(d.hex)??[]).some(o=>hostile(s,d.owner,o)),best=new Map();
 // The settlements this owner's trains may use in this state, by hex, in the order of the state's own list.
 // Two states with the same settlements open share one list, and with it what each search finds there.
 const open=kept("#open|"+g.owner,()=>{const m=new Map();for(const d of s.sites)if(usable(d))m.set(d.hex,{id:d.id,hex:d.hex});return fromShared("#open|"+[...m.values()].map(d=>d.id+"@"+d.hex).join("|"),()=>m)});
 // One search as far as any leg may go serves every shorter leg: a[1] is how many hexes away.
 const far=Math.max(reach,s.rules.freightRange),within=from=>{const near=bfs(from,far);let by=reached.get(near);if(!by)reached.set(near,by=new WeakMap());let a=by.get(open);if(!a){a=[];if(near.size<open.size){for(const [hex,n] of near){const d=open.get(hex);if(d)a.push([d,n])}}else for(const d of open.values()){const n=near.get(d.hex);if(n!==undefined)a.push([d,n])}by.set(open,a)}return a};
 // The whole answer, too, depends only on the enemies that stand where a leg from here or from an open settlement could
 // come. It is kept with the list of open settlements, so a month's orders do not work it out again after every step.
 let answers=null,ask="";if(shared&&T.haulage){
  let all=reached.get(open);if(!all)reached.set(open,all=new Map());const who=g.owner+"|"+sig+"|"+far;
  const facing=kept("#facing|"+g.owner+risk,()=>{const hs=s.sites.filter(d=>friend(d.owner)).map(d=>d.hex),from=fromShared("#from|"+who+"|"+hs.join("|"),()=>{const all=new Set();for(const h of hs)for(const x of unhindered(h,far).keys())all.add(x);return all});return shutBy.filter(h=>from.has(h)).join(",")}),mine=open.has(g.hex)?null:unhindered(g.hex,far);
  ask=[who,g.hex,reach,s.rules.freightRange,T.lossPermillePer100km,T.metresPerHex,facing,mine===null?"":shutBy.filter(h=>mine.has(h)).join(",")].join("|");
  answers=all;const known=all.get(ask);if(known)return known;if(all.size>3000)all.clear()}
 const begin=[];for(const x of within(g.hex))if(x[1]<=reach){best.set(x[0].id,x[1]);begin.push(x)}
 // Train haulage (owner 2026-12-21): intermediate depots extend the network. Food may come from any depot
 // linked to a depot in direct range by depot-to-depot legs of at most freightRange hexes; the train's loss
 // is charged on the whole route length. Routes that would eat all the cargo are not offered.
 if(T.haulage){const maxHexes=Math.floor((1e8-1)/Math.max(1,T.lossPermillePer100km*T.metresPerHex)),done=new Set(),wait=[],later=(d,n)=>{(wait[n]??=[]).push(d)};for(const [d,n] of begin)later(d,n);
  // Nearest first; a depot reached again by a shorter way is dealt with there, and passed over later.
  for(let n=0;n<wait.length;n++)for(let i=0;i<(wait[n]?.length??0);i++){const cur=wait[n][i];if(done.has(cur.id))continue;done.add(cur.id);
   const room=Math.min(s.rules.freightRange,maxHexes-n);if(room<1)continue;
   for(const [d,k] of within(cur.hex))if(k<=room&&!done.has(d.id)){const m=n+k;if(m<(best.get(d.id)??Infinity)){best.set(d.id,m);later(d,m)}}}}
 const answer=[...best].map(([site,hexes])=>({site,hexes})).sort((a,b)=>a.hexes-b.hexes||a.site.localeCompare(b.site));answers?.set(ask,answer);return answer
}
// Food for the garrison (garrisonFood; absent in older campaigns; owner 2026-12-28, every people): a fortress keeps a quarter
// of what its storehouse holds when full for its garrison. The room is a year's food for the troops it began with, as in
// Agricola's forts (Tacitus, Agricola 22), so this feeds a quarter of them for a year. A quarter
// stayed on guard when armies marched out (owner 2026-12-28: sourced, not chosen): Alexander left 13,500 of 50,000 men
// with Antipater, 27% (Diodorus 17.17); Hannibal left 26,200 of about 117,000 in Spain, 22%, or 42,000 of 133,000, 32%,
// with those he sent to Africa (Livy 21.21-23). These were whole home armies, not the men of single fortresses.
// The garrison is the owner's armies there, smallest first, as many as that feeds for a year, and at least one. Other
// armies, supply trains and convoys get what is left over. Once the gates are shut everybody inside shares all of it.
const GARRISON_SHARE=4,GARRISON_DAYS=360;
function garrisonFood(s,d,g=null){
 if(!s.garrisonFood||!(d?.fort>0)||besieged(s,d.id))return 0;
 const here=s.groups.filter(x=>x.hex===d.hex&&x.owner===d.owner).map(x=>({id:x.id,n:demand(s,x)})).filter(x=>x.n>0).sort((a,b)=>a.n-b.n||(a.id<b.id?-1:1));if(!here.length)return 0;
 const kept=Math.floor(d.capacity/GARRISON_SHARE);if(!g)return kept;let eats=0;
 for(const [i,x] of here.entries()){eats+=x.n;if(i&&eats*GARRISON_DAYS>kept)break;if(x.id===g.id)return 0}return kept}
// What an army (or, without one, a convoy) may take out of a storehouse.
const spareFood=(s,d,g=null,stock=d.stock)=>Math.max(0,stock-garrisonFood(s,d,g));
function trainDraw(s,g,gap,stockOf,debit){
 let got=0,lost=0;if(!s.trains||gap<=0)return {got,lost};
 // keep / 1e8 is the share delivered: 1 - (permille per 100 km / 1000) x (route metres / 100,000).
 for(const x of trainSources(s,g)){if(gap<=0)break;const keep=1e8-s.trains.lossPermillePer100km*x.hexes*s.trains.metresPerHex,have=spareFood(s,D(s,x.site),g,stockOf(x.site));if(keep<=0||have<=0)continue;
  const take=Math.min(have,Math.ceil(gap*1e8/keep)),n=Math.min(gap,Math.floor(take*keep/1e8));debit(x.site,take);gap-=n;got+=n;lost+=take-n}
 return {got,lost}
}
// Whether the trains' shortest road from a source comes within RAID_REACH of a hex: is there a road as short that keeps
// clear of it? The ends of the road are no detour.
const roadPast=(t,g,hex)=>{const at=H(t,hex),home=H(t,g.hex);let clear=null;return x=>{const site=D(t,x.site);if(dist(H(t,site.hex),at)+dist(at,home)>x.hexes+2*RAID_REACH)return false;
 clear??=new Map(trainSourcesNow(t,g,t.trains,t.hexes.filter(h=>dist(h,at)<=RAID_REACH&&h.id!==g.hex&&!t.sites.some(d=>d.hex===h.id)).map(h=>h.id)).map(y=>[y.site,y.hexes]));
 return !(clear.get(x.site)<=x.hexes)}};
// Of the food that the trains of an army (g: owner, hex) would bring in a month to cover need, how much passes a hex.
// Settlements give what their land yields, the nearest first.
function passing(s,g,hex,need){const on=roadPast(s,g,hex);let gap=need,past=0;for(const x of trainSources(s,g)){if(gap<=0)break;const n=Math.min(gap,D(s,x.site).production??0);if(!n)continue;gap-=n;if(x.hexes&&on(x))past+=n}return {past,fed:need-gap}}
// What the trains bring past raiders. A band strikes the trains whose shortest road comes within RAID_REACH of it, unless
// at least as many of the trains' side stand that close to it. Each band takes its share once a month (raids.now). A train
// that the bands on its road could take whole doesn't set out: its food stays home, and they have done that much of their
// month's work. raided, and missed for each band: what would have arrived otherwise.
function raidedDraw(t,g,gap,stockOf,debit){
 let got=0,lost=0,raided=0;if(gap<=0)return {got,lost,raided};
 const R=t.raids,home=H(t,g.hex),done=new Map();for(const x of R.now)done.set(x.band,(done.get(x.band)??0)+x.quantity);
 const near=(a,b)=>dist(H(t,a.hex),H(t,b.hex))<=RAID_REACH,bands=[];
 for(const b of t.groups){if(!b.light||!hostile(t,g.owner,b.owner)||!present(t,b))continue;const men=fit(t,b),left=men*R.perMan-(done.get(b.id)??0);
  if(men<R.floor||left<=0||sum(t.groups.filter(a=>friendly(t,g.owner,a.owner)&&near(a,b)),a=>fit(t,a))>=men)continue;bands.push({b,left,on:roadPast(t,g,b.hex)})}
 for(const x of trainSources(t,g)){if(gap<=0)break;const keep=1e8-t.trains.lossPermillePer100km*x.hexes*t.trains.metresPerHex,have=spareFood(t,D(t,x.site),g,stockOf(x.site));if(keep<=0||have<=0)continue;
  const take=Math.min(have,Math.ceil(gap*1e8/keep)),there=x.hexes?bands.filter(b=>b.left>0&&b.on(x)):[],share=Math.min(take,sum(there,b=>b.left)),stopped=share===take&&share>0;let rest=share;
  for(const y of there){const n=Math.min(rest,y.left);if(!n)continue;rest-=n;y.left-=n;
   if(!stopped){const booty=Math.min(n,Math.max(0,y.b.capacity-y.b.stock));y.b.stock+=booty;t.food.discarded+=n-booty;R.taken+=n}
   R.now.push({band:y.b.id,hex:y.b.hex,from:g.id,site:x.site,quantity:n,missed:Math.floor(n*keep/1e8),...(stopped?{stopped:true}:{})})}
  const missed=Math.min(gap,Math.floor(share*keep/1e8)),n=stopped?0:Math.min(gap-missed,Math.floor((take-share)*keep/1e8));
  if(!stopped)debit(x.site,take);gap-=n+missed;raided+=missed;got+=n;if(!stopped)lost+=take-share-n}
 return {got,lost,raided}
}
function edge(s,a,b){let x=H(s,a),y=H(s,b),match=p=>p.includes(a)&&p.includes(b);ok(x&&y&&dist(x,y)===1&&!s.blocked.some(match)&&s.rules.terrainCost[x.terrain]!==null&&s.rules.terrainCost[y.terrain]!==null,"impassable or nonadjacent hex");return (s.roads.some(match)?s.rules.roadCost:s.rules.terrainCost[y.terrain])+ferry(s,a,b)}
// The armies in crowded camps (camp_sickness.cjs): they stood still all month, away from a town of their side.
function camped(s){const towns=new Map(s.sites.filter(d=>d.fort>0||d.production>0).map(d=>[d.hex,d.owner]));
 const at=new Map(),people=g=>sum(groupLots(s,g.id).filter(l=>["ready","regrouping","wounded"].includes(l.status)&&C(s,l.cohortId).domain==="personnel"),l=>l.quantity);
 for(const g of s.groups){if(g.spent||g.marchDays)continue;const o=towns.get(g.hex);if(o!==undefined&&friendly(s,g.owner,o))continue;if(!at.has(g.hex))at.set(g.hex,[]);at.get(g.hex).push({g,n:people(g)})}
 return [...at.values()].flatMap(gs=>gs.filter(x=>sum(gs.filter(y=>friendly(s,x.g.owner,y.g.owner)),y=>y.n)>=s.camps.crowd).map(x=>x.g.id))}
// Every plan and march counts with rules.movement, so winter (winter.cjs) only sets that, at the turn of the month.
function season(t){const n=Winter.winter(calendar(t))?t.winter.days:t.winter.full;if(t.rules.movement===n)return;t.rules={...t.rules,movement:n};for(const g of t.groups)if(g.spent>n)g.spent=n}
// Days more that a step over a great river takes away from a bridge (great_rivers.cjs); 0 where the rule is off.
const riverEdges=new WeakMap();
function riverSet(s){const E=s.rivers?.edges;if(!E)return null;let m=riverEdges.get(E);if(!m)riverEdges.set(E,m=new Set(E.map(x=>[...x].sort().join("|"))));return m}
function ferry(s,a,b){const m=riverSet(s);return m?.has(a<b?a+"|"+b:b+"|"+a)?s.rivers.days:0}
function locked(s,g){return s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id))}
function localControl(s,g){return contacts(s).some(c=>c.hex===g.hex)||s.sieges.some(z=>z.status==="active"&&D(s,z.site).hex===g.hex)||s.sites.some(d=>d.hex===g.hex&&(d.fort>0||defended(s,d))&&hostile(s,g.owner,d.owner))}
// Food each depot will produce at the next month end, exactly as end-month issues it.
function issueForecast(s){
 if(s.military)return Military.forecast(s,(d,owner)=>activeSite(s,d,owner));
 return new Map(s.sites.filter(d=>!besieged(s,d.id)&&activeSite(s,d,d.owner)).map(d=>[d.id,Math.min(d.production,d.capacity-d.stock)]));
}
function activeSite(s,d,owner){if(!d||d.owner!==owner||besieged(s,d.id))return false;
 const here=s.groups.filter(g=>g.hex===d.hex&&present(s,g)&&inForce(s,g));return !here.some(g=>hostile(s,owner,g.owner)||here.some(h=>hostile(s,g.owner,h.owner)))}
// Freeze only deep copies, never mutate or freeze a caller-owned input. Unchanged immutable geometry/genesis can safely be reused between order snapshots.
const trustedFrozen=new WeakSet();
// P17: a frozen object whose values are all primitives is already deeply frozen, so leaves (hexes, lots,
// cohorts, most event fields) are frozen without a WeakSet entry; containers stay registered as before.
function deepFreeze(o){if(o&&typeof o==="object"&&!trustedFrozen.has(o)){let leaf=true;for(const k in o){const v=o[k];if(v&&typeof v==="object"){leaf=false;deepFreeze(v)}}if(leaf&&Object.isFrozen(o))return o;Object.freeze(o);if(!leaf||Array.isArray(o))trustedFrozen.add(o)}return o}
function frozenCopy(x){if(trustedFrozen.has(x))return x;const y=cp(x);deepFreeze(y);trustedFrozen.add(y);return y}
// The historical journal is append-only. Share only copied, recursively frozen event objects; the array is always new and the input remains untouched.
// The same copy as cp for plain data, without the text in between: entries that are undefined are left out.
function plain(x){if(x===null||typeof x!=="object")return x;if(Array.isArray(x)){const a=new Array(x.length);for(let i=0;i<x.length;i++)a[i]=x[i]===undefined?null:plain(x[i]);return a}const o={};for(const k in x){const v=x[k];if(v!==undefined)o[k]=v!==null&&typeof v==="object"?plain(v):v}return o}
// Opening a save goes through all its orders at once, and nobody ever sees the state between two of them. Then every order
// works on the same groups, sites and order list instead of copying them all, thousands of times over. What comes out is
// checked against the save, and if it differs the orders are gone through again with a copy for each (see journal()).
let replaying=null;
function cloneForOrder(s,e){let t=replaying?{...s}:plain({...s,genesis:null,hexes:null,roster:null,permissions:null,events:null});if(!replaying)t.events=journalMeta.has(s.events)?s.events.slice():s.events.map(frozenCopy);t.permissions=frozenCopy(s.permissions);t.genesis=frozenCopy(s.genesis);t.roster=frozenCopy(s.roster);t.hexes=["occupy","capture-site"].includes(e.kind)||e.kind==="depot"&&s.forwardDepots?frozenCopy(s.hexes).slice():frozenCopy(s.hexes);return t}
// The hexes themselves are shared and frozen; one that changes hands is replaced in the order's own list.
function changeHands(t,id,owner){const i=t.hexes.findIndex(h=>h.id===id);if(t.hexes[i].owner!==owner)t.hexes[i]={...t.hexes[i],owner}}
// The roster a completed order holds was deep-copied by the roster engine inside this call, so no caller owns it yet: freeze it in place once
// rather than deep-copying it again at the start of every later order (that repeated copy made long journal replays quadratic).
// The same change of hands on the same map gives the same map: forecasts found the same depots again and again, and every
// new map would start the route and supply searches afresh.
const handed=recent(RECENT_MAPS);
function sameHands(from,to){
 if(from.length!==to.length)return null;const moved=[];for(let i=0;i<to.length;i++)if(to[i]!==from[i]){const {owner:a,...x}=from[i],{owner:b,...y}=to[i];if(JSON.stringify(x)!==JSON.stringify(y))return null;moved.push([i,b])}
 let m=handed.get(from);if(!m){m=new Map();handed.set(from,m)}const k=JSON.stringify(moved);return {map:m.get(k)??null,keep:v=>{if(m.size>=24)m.clear();m.set(k,v)}}}
function apply(s,ledger,refs,e){if(resourceKind(e.kind))return applyResourceBatch(s,[e]);const t=applyOrder(s,ledger,refs,e);
 // A map the order copied is its own too: keep the one before if no hex changed hands, otherwise freeze the new one,
 // so that the route and supply searches can go on sharing their work.
 if(t.hexes!==s.hexes&&!trustedFrozen.has(t.hexes)){if(trustedFrozen.has(s.hexes)&&t.hexes.length===s.hexes.length&&t.hexes.every((h,i)=>h===s.hexes[i]))t.hexes=s.hexes;else{const known=trustedFrozen.has(s.hexes)?sameHands(s.hexes,t.hexes):null;if(known?.map)t.hexes=known.map;else{if(known){t.hexes.forEach((h,i)=>{if(h!==s.hexes[i])deepFreeze(h)});Object.freeze(t.hexes)}else deepFreeze(t.hexes);trustedFrozen.add(t.hexes);known?.keep(t.hexes)}}}
 if(t.roster!==s.roster&&light){for(const x of [t.roster,t.roster.lots,t.roster.cohorts])trustedFrozen.add(x);return t}if(t.roster!==s.roster&&!trustedFrozen.has(t.roster)){deepFreeze(t.roster);trustedFrozen.add(t.roster)}return t}
// A resource-only transaction cannot change terrain, permissions, formations, calendar,
// roster lots or engagements. Invariant checks on these fields are done at entry and exit;
// each sequential stock transfer and each freight edge retains its original checks.
const resourceKind=k=>k==="freight"||k==="load"||k==="unload"||k==="train-load";
function resourceContext(t){
 const siteMap=new Map(t.sites.map(d=>[d.id,d])),groupMap=new Map(t.groups.map(g=>[g.id,g])),contactHexes=new Set(contacts(t).map(c=>c.hex)),siegeSites=new Set(t.sieges.filter(z=>z.status==="active").map(z=>z.site)),siegeHexes=new Set([...siegeSites].map(id=>siteMap.get(id).hex)),occupied=new Map();
 for(let g of t.groups)if(present(t,g)&&inForce(t,g)){let a=occupied.get(g.hex)??[];a.push(g.owner);occupied.set(g.hex,a)}
 return {siteMap,groupMap,contactHexes,siegeSites,siegeHexes,occupied}
}
function applyResource(t,e,z){
 const getD=id=>{let d=z.siteMap.get(id);ok(d,"unknown site");return d},getG=id=>{let g=z.groupMap.get(id);ok(g&&!locked(t,g),"unknown or locked group");return g};
 const stockTransfer=(a,b,n)=>{ok(pos(n)&&a.stock>=n&&b.stock+n<=b.capacity,"insufficient food or storage");a.stock-=n;b.stock+=n};
 const live=()=>ok(t.phase==="orders","seal initial deployment first");
 switch(e.kind){
 case "load":{
  let d=getD(e.site),g=getG(e.group);ok(g.hex===d.hex&&supplyFriend(t,g.owner,d.owner)&&!z.contactHexes.has(g.hex)&&(!z.siegeSites.has(d.id)||g.owner===d.owner),"load requires friendly or explicitly supply-permitted local depot");ok(e.quantity<=spareFood(t,d,g)||e.quantity>d.stock,"this food is kept for the garrison");stockTransfer(d,g,e.quantity);break
 }
 case "unload":{
  let d=getD(e.site),g=getG(e.group);ok(g.hex===d.hex&&supplyFriend(t,g.owner,d.owner)&&!z.contactHexes.has(g.hex),"unload requires friendly or explicitly supply-permitted local depot");stockTransfer(g,d,e.quantity);break
 }
 case "freight":{
  live();let a=getD(e.from),b=getD(e.to);ok(a!==b&&supplyFriend(t,a.owner,b.owner)&&!z.siegeSites.has(a.id)&&!z.siegeSites.has(b.id)&&Array.isArray(e.path)&&e.path[0]===a.hex&&e.path.at(-1)===b.hex&&e.path.length>1&&e.path.length-1<=t.rules.freightRange&&new Set(e.path).size===e.path.length&&pos(e.quantity),"invalid supply route");
  for(let [i,h] of e.path.entries()){let x=H(t,h);ok(x&&access(t,a.owner,x,true)&&!(z.occupied.get(h)??[]).some(owner=>hostile(t,a.owner,owner))&&!z.siegeHexes.has(h),"blocked freight corridor");if(i){edge(t,e.path[i-1],h);let k=[e.path[i-1],h].sort().join("|");t.freight[k]=(t.freight[k]??0)+e.quantity;ok(t.freight[k]<=t.rules.edgeFreight,"shared edge freight capacity exceeded")}}
  // Train haulage: the train eats its share of the cargo on the way; the rest arrives.
  const lost=haulLoss(t,e.quantity,e.path.length-1);ok(a.stock>=e.quantity,"insufficient food or storage");ok(e.quantity<=spareFood(t,a),"this food is kept for the garrison");stockTransfer(a,b,e.quantity-lost);if(lost){a.stock-=lost;t.food.consumed+=lost;t.trains.consumedByTrainsSP+=lost}break
 }
 // Supply trains refill an army's carried reserve from depots in train range (owner 2026-12-21: "fill up the
 // reserve if it depletes"), nearest first, paying the same haulage loss as the monthly ration draw.
 case "train-load":{
  live();const g=getG(e.group);ok(t.trains?.rangeKm&&present(t,g)&&!z.contactHexes.has(g.hex)&&pos(e.quantity)&&g.stock+e.quantity<=g.capacity,"supply-train refill needs trains, a present army outside contact and free carrying capacity");
  const r=(t.raids?raidedDraw:trainDraw)(t,g,e.quantity,id=>getD(id).stock,(id,n)=>{getD(id).stock-=n});ok(r.got+(r.raided??0)===e.quantity,"depots in train range cannot deliver "+e.quantity);
  g.stock+=r.got;if(r.lost){t.food.consumed+=r.lost;t.trains.consumedByTrainsSP+=r.lost}break
 }
 default:throw Error("resource batch requires freight, load, unload or train-load");
 }
}
function applyResourceBatch(s,events){
 validate(s);ok(Array.isArray(events)&&events.length>0,"nonempty resource batch required");
 const t=cloneForOrder(s,{kind:"freight"}),z=resourceContext(t),added=new Set();
 for(let e of events){ok(resourceKind(e.kind)&&txt(e.id)&&txt(e.reason)&&e.turn===s.turn&&!hasEventId(s,e.id)&&!added.has(e.id),"invalid or repeated strategic order");added.add(e.id);applyResource(t,e,z);t.events.push(cp(e))}
 completeJournal(t,s);validate(t);
 // Which depots the trains can reach depends on none of the food moved here.
 let reach=trainMemo.get(s);if(!reach)trainMemo.set(s,reach=new Map());trainMemo.set(t,reach);return t
}
function applyOrder(s,ledger,refs,e){
 let found=null; // what the order brings about and the journal keeps
 validate(s);ok(txt(e.id)&&txt(e.reason)&&e.turn===s.turn&&!hasEventId(s,e.id),"invalid or repeated strategic order");
 let t=cloneForOrder(s,e),seq=0,event=(kind,x={})=>{t.roster=U.apply(t.roster,ledger,refs,kind,{...x,id:key("strategy",e.id,seq++),day:t.day,reason:e.reason})};
 const getG=id=>{let g=G(t,id);ok(g&&!locked(t,g),"unknown or locked group");return g},getD=id=>{let d=D(t,id);ok(d,"unknown site");return d};
 const place=moves=>{if(moves.length)event("place",{moves})};
 const consume=(g,n)=>{let paid=Math.min(g.stock,n);g.stock-=paid;t.food.consumed+=paid;return n-paid};
 const newGroup=(id,owner,hex,capacity,stock=0,spent=0,marchDays=0)=>{ok(txt(id)&&!G(t,id)&&nat(capacity)&&nat(stock)&&stock<=capacity,"invalid new group");let g={id,owner,hex,capacity,stock,spent,marchDays,shortage:0};t.groups.push(g);return g};
 const relocate=(moves,from,to,owner,allowed)=>{ok(Array.isArray(moves)&&moves.length&&new Set(moves.map(x=>x.lotId)).size===moves.length,"explicit distinct physical lots required");place(moves.map(m=>{let l=L(t,m.lotId);ok(l&&l.place===from&&l.owner===owner&&allowed.includes(l.status)&&!l.package&&pos(m.quantity)&&m.quantity<=l.quantity,"lot not available at origin");return {...m,place:to}}))};
 const stockTransfer=(a,b,n)=>{ok(pos(n)&&a.stock>=n&&b.stock+n<=b.capacity,"insufficient food or storage");a.stock-=n;b.stock+=n};
 const live=()=>ok(t.phase==="orders","seal initial deployment first");
 // Prisoners set free by this order. Written in the order, so that campaigns from before this rule replay as they were.
 const free=()=>{if(e.freed===undefined)return;const may=new Map(rescued(s,e).map(l=>[l.id,l]));
  ok(Array.isArray(e.freed)&&e.freed.length&&new Set(e.freed.map(m=>m.lotId)).size===e.freed.length,"explicit freed prisoners required");
  for(const m of e.freed){const l=may.get(m.lotId),dest=location(t,m.place);ok(l&&m.quantity===l.quantity,"only the winners' own people and their allies' held by the beaten side go free");ok(dest?.owner===l.owner&&!contacts(s).some(c=>c.hex===dest.hex)&&!s.sieges.some(z=>z.status==="active"&&D(s,z.site).hex===dest.hex),"prisoners return to a secure place of their own")}
  const rid=key("strategy",e.id,seq);event("move",{evidence:"Freed when the side that held them was beaten",moves:e.freed.map(m=>({lotId:m.lotId,quantity:m.quantity,to:"regrouping"}))});
  place(e.freed.map((m,i)=>({lotId:key(rid,i),quantity:m.quantity,place:m.place})).filter(m=>L(t,m.lotId).place!==m.place))};
 const siegeCleanup=()=>{for(let z of t.sieges.filter(z=>z.status==="active")){let d=D(t,z.site);if(!t.groups.some(g=>g.owner===z.attacker&&g.hex===d.hex&&present(t,g)))z.status="lifted"}};
 switch(e.kind){
 case "deploy":{
  ok(t.phase==="setup"&&txt(e.evidence),"initial placement requires setup and evidence");let d=getD(e.site);
  relocate(e.moves,undefined,sitePlace(d.id),d.owner,released(t,d.owner)?["inactive","ready"]:["inactive"]);break
 }
 case "seal":ok(t.phase==="setup","already sealed");t.phase="orders";break;
 case "diplomacy":{
  live();
  Dip.apply(t,e,{
   relation:(a,b,kind)=>{let x={a,b,kind};ok(validRelation(t,x)&&!t.engagements.some(x=>x.status==="reserved"),"invalid or mid-battle relation");ok(!t.sieges.some(z=>z.status==="active"&&[z.attacker,D(t,z.site).owner].includes(a)&&[z.attacker,D(t,z.site).owner].includes(b)),"lift siege first");t.relations=t.relations.filter(y=>![y.a,y.b].includes(a)||![y.a,y.b].includes(b));t.relations.push(x)},
   permission:(actor,owner,transit,supply)=>{ok(t.factions.includes(actor)&&t.factions.includes(owner)&&actor!==owner,"invalid transit permission");t.permissions=t.permissions.filter(p=>p.actor!==actor||p.owner!==owner);t.permissions.push({actor,owner,transit,supply})}
  });break
 }
 case "relation":{
  live();let x={a:e.a,b:e.b,kind:e.relation};ok(validRelation(t,x)&&txt(e.evidence)&&!t.engagements.some(x=>x.status==="reserved"),"invalid or mid-battle relation");
  ok(!t.sieges.some(z=>z.status==="active"&&[z.attacker,D(t,z.site).owner].includes(e.a)&&[z.attacker,D(t,z.site).owner].includes(e.b)),"lift siege first");t.relations=t.relations.filter(y=>![y.a,y.b].includes(x.a)||![y.a,y.b].includes(x.b));t.relations.push(x);break
 }
 case "permission":{
  live();ok(t.factions.includes(e.actor)&&t.factions.includes(e.owner)&&e.actor!==e.owner&&typeof e.transit==="boolean"&&typeof e.supply==="boolean"&&(e.construction===undefined||typeof e.construction==="boolean"&&(!e.construction||e.transit&&e.supply&&!hostile(t,e.actor,e.owner)))&&txt(e.evidence),"invalid transit/supply/construction permission");
  t.permissions=t.permissions.filter(p=>p.actor!==e.actor||p.owner!==e.owner);t.permissions.push({actor:e.actor,owner:e.owner,transit:e.transit,supply:e.supply,...(e.construction===undefined?{}:{construction:e.construction})});break
 }
 case "draft":{
  ok(!t.military,"new external draft acquisition requires an approved paid procurement rule");
  let d=getD(e.site);ok(activeSite(t,d,e.faction)&&txt(e.evidence),"draft acquisition needs controlled site and evidence");event("draft",{stockId:e.stockId,faction:e.faction,quantity:e.quantity,evidence:e.evidence});
  let l=t.roster.lots.find(l=>C(t,l.cohortId).stockId===e.stockId);place([{lotId:l.id,quantity:l.quantity,place:sitePlace(d.id)}]);break
 }
 case "recruit":{
  let d=getD(e.site);ok(released(t,d.owner)&&activeSite(t,d,d.owner)&&Array.isArray(e.moves)&&e.moves.length&&txt(e.evidence),"recruit requires secure site and evidence");
  let n=sum(e.moves,m=>m.quantity);ok(pos(n)&&d.recruited+n<=d.recruitCap,"local recruitment capacity exceeded");
  for(let m of e.moves){let l=L(t,m.lotId);ok(l?.place===sitePlace(d.id)&&l.owner===d.owner&&l.status==="inactive"&&!l.package,"recruits must come from located inactive stock (reserve packages use recall)")}
  event("activate",{moves:e.moves,evidence:e.evidence});d.recruited+=n;break
 }
 // A fleet brings a delayed people's waiting troops ashore as armies, each with LANDING_DAYS of food from overseas
 // (gameplay parameter, chosen by the owner 2026-12-23). Troops already mustered by hand are not waiting any more.
 case "landing":{
  live();ok(pos(t.genesis.releaseTurn?.[e.owner])&&released(t,e.owner)&&txt(e.evidence)&&Array.isArray(e.landings)&&e.landings.length&&new Set(e.landings.map(x=>x.from)).size===e.landings.length,"landing requires a released people from overseas");const attack=landings(t).ready.filter(x=>x.owner===e.owner&&x.assault);
  for(const x of e.landings){const d=getD(x.at);getD(x.from);
   ok(x.assault===undefined||x.assault===true,"invalid landing");if(x.assault)ok(attack.some(y=>y.from===x.from&&y.at===x.at),"a fleet attacks only when every landing place is in enemy hands, and then the most weakly held");
   else ok(d.owner===e.owner&&activeSite(t,d,e.owner),"a fleet lands only at a secure place of its own");
   const moves=landingLots(t,e.owner,x.from).map(l=>({lotId:l.id,quantity:l.quantity}));ok(moves.length,"nobody is waiting to land");
   const before=new Set(t.roster.lots.filter(l=>l.status==="ready").map(l=>l.id));event("activate",{moves,evidence:e.evidence});
   const ashore=t.roster.lots.filter(l=>l.place===sitePlace(x.from)&&l.owner===e.owner&&l.status==="ready"&&!before.has(l.id)),food=lotDemand(t,ashore)*LANDING_DAYS;
   const g=newGroup(x.group,e.owner,d.hex,food,food);place(ashore.map(l=>({lotId:l.id,quantity:l.quantity,place:groupPlace(g.id)})));t.food.landed=(t.food.landed??0)+food}
  break
 }
 case "form":{
  let d=getD(e.site);ok(released(t,d.owner)&&activeSite(t,d,d.owner),"form at secure owned site after release");let g=newGroup(e.group,d.owner,d.hex,e.capacity);
  relocate(e.moves,sitePlace(d.id),groupPlace(g.id),g.owner,["ready","regrouping","wounded","damaged"]);if(e.stock)stockTransfer(d,g,e.stock);break
 }
 case "garrison":{
  live();let d=getD(e.site);ok(released(t,d.owner)&&!t.engagements.some(x=>x.status==="reserved"&&x.hex===d.hex)&&(besieged(t,d.id)||t.groups.some(g=>g.hex===d.hex&&hostile(t,d.owner,g.owner)&&present(t,g))),"emergency garrison only at threatened owned site without active battle");let g=newGroup(e.group,d.owner,d.hex,e.capacity);
  relocate(e.moves,sitePlace(d.id),groupPlace(g.id),g.owner,["ready","regrouping","wounded","damaged"]);if(e.stock)stockTransfer(d,g,e.stock);break
 }
 case "transfer":{
  live();let a=location(t,e.from),b=location(t,e.to);ok(a&&b&&a.hex===b.hex&&a.owner===b.owner&&a.owner&&e.from!==e.to&&!contacts(t).some(c=>c.hex===a.hex)&&!t.sieges.some(z=>z.status==="active"&&D(t,z.site).hex===a.hex),"transfer only at secure co-location");
  for(let p of [e.from,e.to])if(p.startsWith("group:"))getG(p.slice(6));relocate(e.moves,e.from,e.to,a.owner,["ready","regrouping","wounded","damaged","disabled"]);break
 }
 case "depot":{
  live();let g=getG(e.group),h=H(t,g.hex);const enemyLand=forwardOnEnemy(t,g.owner,h.owner);ok(constructionFriend(t,g.owner,h.owner)&&!localControl(t,g)&&!t.groups.some(a=>a.hex===h.id&&hostile(t,enemyLand?g.owner:h.owner,a.owner)&&present(t,a))&&(!enemyLand||combatReady(t,g))&&present(t,g)&&txt(e.site)&&!D(t,e.site)&&!t.sites.some(d=>d.hex===h.id)&&pos(e.capacity)&&txt(e.evidence),"forward depot requires clear controlled hex and explicit foreign construction rights");
  if(t.military)Military.payConstruction(t,g.owner,e.capacity,(d,owner)=>activeSite(t,d,owner));
  if(enemyLand)changeHands(t,h.id,g.owner);
  let d={id:e.site,hex:h.id,owner:enemyLand?g.owner:h.owner,stock:0,capacity:e.capacity,production:0,recruitCap:0,recruited:0,fort:0};t.sites.push(d);if(e.stock)stockTransfer(g,d,e.stock);break
 }
 case "disband":{
  live();let g=getG(e.group),d=getD(e.site);ok(g.hex===d.hex&&g.owner===d.owner&&activeSite(t,d,d.owner)&&g.stock+d.stock<=d.capacity,"disband requires secure own site with storage");
  place(groupLots(t,g.id).map(l=>({lotId:l.id,quantity:l.quantity,place:sitePlace(d.id)})));d.stock+=g.stock;t.groups=t.groups.filter(x=>x.id!==g.id);break
 }
 // P03 (owner-approved 2026-12-20, policy "p03-owner-2026-12-20"): stand a ready formation down into an
 // identified reserve package at its own secure co-located depot, at a clean month boundary. Personnel and
 // hardware become inactive; animals stay ready with the package and keep eating at the depot (2 SP/day).
 // Carried SP returns exactly (no fee, no refund beyond the physical stock); storage overflow refuses.
 case "demobilize":{
  live();ok(e.policy===P03_POLICY,"unknown demobilisation policy");let g=getG(e.group),d=getD(e.site);
  ok(released(t,g.owner)&&g.hex===d.hex&&g.owner===d.owner&&activeSite(t,d,d.owner)&&!localControl(t,g)&&!t.engagements.some(x=>x.status==="reserved"&&x.hex===d.hex),"stand-down requires a secure own co-located depot with no contact, siege or battle");
  ok(!g.marchDays&&!g.spent&&!g.shortage,"stand down only at a clean month boundary (no marching or shortfall this month)");
  ok(txt(e.package)&&!(t.packages??[]).some(p=>p.id===e.package),"new reserve package identity required");
  let all=groupLots(t,g.id),moves=Array.isArray(e.moves)&&e.moves.length?e.moves:all.map(l=>({lotId:l.id,quantity:l.quantity}));
  ok(new Set(moves.map(m=>m.lotId)).size===moves.length,"duplicate lot selection");
  let rows=moves.map(m=>{let l=L(t,m.lotId),c=l&&C(t,l.cohortId);ok(l&&l.place===groupPlace(g.id)&&l.owner===g.owner&&l.custodian===g.owner&&l.status==="ready"&&pos(m.quantity)&&m.quantity<=l.quantity&&!c.conditional&&c.domain!=="nonfield"&&c.kind!=="administrative","selected lot not ready in this formation");ok(!t.roster.plans.some(p=>p.status==="pending"&&p.lotId===l.id),"pending recovery");return {l,c,q:m.quantity}});
  let full=all.every(l=>rows.some(r=>r.l===l&&r.q===l.quantity));
  ok(!full||all.every(l=>l.status==="ready"),"whole formation must be ready; wounded, regrouping or captured stock holds the stand-down");
  ok(full||rows.every(r=>p03Foot(r.c))&&all.every(l=>C(t,l.cohortId).domain==="personnel"),"partial stand-down is ordinary foot only, from an all-personnel formation");
  let before=demand(t,g),relief=lotDemand(t,rows.map(r=>({...r.l,quantity:r.q}))),remaining=before-relief;
  ok(full||all.some(l=>l.status==="ready"&&l.quantity>(rows.find(r=>r.l===l)?.q??0)),"partial stand-down cannot empty the formation");
  let keep=full?0:Math.min(g.capacity,remaining*2*t.rules.monthDays),minimum=Math.max(0,g.stock-keep),back=e.returnSP??minimum;
  ok(nat(back)&&back>=minimum&&back<=g.stock&&(!full||back===g.stock),"returned provisions must empty a full stand-down and keep a partial formation within its capacity");
  ok(full||g.stock-back>=remaining*t.rules.monthDays,"partial stand-down must leave the remaining formation one month of rations");
  ok(d.stock+back<=d.capacity,"depot lacks storage for the returned provisions");
  if(back)stockTransfer(g,d,back);
  event("package",{package:e.package,mode:"stand-down",moves:rows.map(r=>({lotId:r.l.id,quantity:r.q,place:sitePlace(d.id)}))});
  if(full)t.groups=t.groups.filter(x=>x.id!==g.id);else g.capacity=keep;
  const n=(dom)=>sum(rows.filter(r=>r.c.domain===dom),r=>r.q);
  t.packages=[...(t.packages??[]),{id:e.package,policy:P03_POLICY,owner:g.owner,site:d.id,fromGroup:g.id,full,turn:t.turn,eligibleTurn:t.turn+1,returnSP:back,personnel:n("personnel"),creatures:n("creature"),hardware:n("hardware"),status:"reserve"}];break
 }
 // Recall a reserve package (whole, or ordinary foot only) into a new formation after one paid month, at
 // its depot, loading the existing 60-day carry from real depot stock. Bounded by the formation slot cap,
 // not by the depot's new-recruit cap. No new people, no conversion of wounded or captured stock.
 case "remobilize-package":{
  live();ok(e.policy===P03_POLICY,"unknown recall policy");let p=(t.packages??[]).find(p=>p.id===e.package),d=getD(e.site);
  ok(p&&p.status==="reserve"&&p.site===d.id&&d.owner===p.owner&&released(t,p.owner)&&activeSite(t,d,d.owner),"recall requires the package's own secure depot");
  ok(t.turn>=p.eligibleTurn,"recall becomes eligible one paid month after stand-down (turn "+p.eligibleTurn+")");
  // Judge the package by every lot that carries its tag, wherever it is now (a captured or relocated
  // companion still counts). Mixed packages recall whole and only when every part is home and fit;
  // an all-ordinary-foot package may recall any fit part.
  const fit=l=>l.place===sitePlace(d.id)&&l.owner===p.owner&&l.custodian===p.owner&&l.status===(C(t,l.cohortId).domain==="creature"?"ready":"inactive");
  let tagged=t.roster.lots.filter(l=>l.package===p.id),allFoot=tagged.every(l=>p03Foot(C(t,l.cohortId)));
  let moves=Array.isArray(e.moves)&&e.moves.length?e.moves:tagged.filter(fit).map(l=>({lotId:l.id,quantity:l.quantity}));
  ok(moves.length&&new Set(moves.map(m=>m.lotId)).size===moves.length,"duplicate lot selection or nothing fit to recall");
  let rows=moves.map(m=>{let l=L(t,m.lotId),c=l&&C(t,l.cohortId);ok(l&&l.package===p.id&&fit(l)&&pos(m.quantity)&&m.quantity<=l.quantity,"lot is not an available part of this package");return {l,c,q:m.quantity}});
  let whole=tagged.every(l=>rows.some(r=>r.l===l&&r.q===l.quantity));
  ok(allFoot||whole,"a mixed package recalls whole, with every rider, mount, crew and item home and fit; part of it is captured, missing, damaged or regrouping, or the selection is partial");
  let slots=sum(rows,r=>r.q),cap=t.genesis.p02e?.slotCap;ok(cap==null||slots<=cap,"recall exceeds the formation slot cap");
  let daily=sum(rows,r=>r.q*(r.c.domain==="personnel"?t.rules.personFood:r.c.domain==="creature"?t.rules.creatureFood:t.rules.hardwareFood)),need=daily*2*t.rules.monthDays;
  ok(e.stock===undefined||e.stock===need,"recall loads exactly the 60-day carry");ok(d.stock>=need,"depot lacks the 60-day carry ("+need+" SP) for this recall");
  let g=newGroup(e.group,p.owner,d.hex,need);
  event("package",{package:p.id,mode:"recall",moves:rows.map(r=>({lotId:r.l.id,quantity:r.q,place:groupPlace(g.id)}))});
  if(need)stockTransfer(d,g,need);
  if(!t.roster.lots.some(l=>l.package===p.id))t.packages=t.packages.map(x=>x.id===p.id?{...x,status:"recalled",recalledTurn:t.turn}:x);break
 }
 // Lawful allied aid: a single-use, donor-authorised freight shipment that leaves the donor depot its own
 // reserve (site upkeep and co-located allied formations for reserveDays >= 30) plus declared commitments.
 // The physical move is the existing freight rule (route, rights, range, shared edge capacity, storage).
 case "aid":{
  live();let a=getD(e.from),b=getD(e.to);ok(a.owner!==b.owner&&activeSite(t,a,a.owner)&&activeSite(t,b,b.owner),"aid needs distinct secure donor and recipient depots");
  ok(e.policy===P03_POLICY&&e.consent?.donor===a.owner&&txt(e.consent.evidence)&&txt(e.authorization),"explicit donor authorisation required");
  ok(!t.events.some(x=>x.kind==="aid"&&x.authorization===e.authorization),"aid authorisation already used");
  ok(nat(e.reserveDays)&&e.reserveDays>=t.rules.monthDays&&nat(e.committedSP??0),"donor reserve horizon of at least one month required");
  let site=lotDemand(t,siteLots(t,a.id))*e.reserveDays,local=sum(t.groups.filter(g=>g.hex===a.hex&&friendly(t,g.owner,a.owner)),g=>Math.max(0,demand(t,g)*Math.max(0,e.reserveDays-g.marchDays)-g.stock)),protect=site+local+(e.committedSP??0);
  ok(pos(e.quantity)&&e.quantity<=a.stock-protect,"aid would breach the donor's protected stock ("+protect+" SP)");
  applyResource(t,{kind:"freight",from:a.id,to:b.id,quantity:e.quantity,path:e.path},resourceContext(t));break
 }
 // The share of its output a captured settlement gives its new owner (economic_allocation_p02e.cjs).
 // Forward depots setting: on for new campaigns, off (absent) in older ones until the referee turns it on.
 // The dice of this campaign: scouting and battles played by the computer follow from this number and the position, so
 // two campaigns differ, while undoing and repeating a step gives the same answer. Older campaigns have none.
 case "campaign-dice":{
  live();ok(t.turn===0&&t.dice===undefined&&pos(e.seed)&&e.seed<=4294967295&&txt(e.evidence),"the campaign's dice are set once, at the start, with a whole number");t.dice=e.seed;break
 }
 // Bookkeeping: people of one kind in one place and one state are counted together again (unified_roster.cjs).
 case "tidy":live();event("tidy");break;
 case "peace-terms":{
  live();ok(e.policy==="good-and-evil-2026-12-24"&&typeof e.enabled==="boolean"&&txt(e.evidence),"peace terms setting needs the policy, on or off, and the owner's decision");
  if(e.enabled)t.peaceTerms=true;else delete t.peaceTerms;break
 }
 // Trial (owner, 2026-12-27), absent = off: lostTowns, a town an enemy takes is a threat to the whole side of those who
 // lost it; soldiers, suggested orders weigh a helper by the soldiers its lands raise as well as by their food.
 case "ally-trials":{
  live();ok(e.policy==="ally-trials-2026-12-27"&&typeof e.lostTowns==="boolean"&&typeof e.soldiers==="boolean"&&txt(e.evidence),"the trial rules for allies need the policy, each on or off, and the owner's decision");
  if(e.lostTowns||e.soldiers)t.allyTrials={lostTowns:e.lostTowns,soldiers:e.soldiers};else delete t.allyTrials;break
 }
 // Trials (2026-12-28), absent = off: new soldiers for the fallen each March, and great rivers as barriers.
 case "replacements":{
  live();ok(e.policy===Raise.POLICY&&typeof e.enabled==="boolean"&&(e.permille===undefined||pos(e.permille)&&e.permille<=1000)&&txt(e.evidence),"new soldiers need the policy, on or off, and the owner's decision");
  if(e.enabled)t.replacements={permille:e.permille??Raise.PERMILLE,raised:t.replacements?.raised??0};else delete t.replacements;break
 }
 case "camp-sickness":{
  live();ok(e.policy===Camps.POLICY&&typeof e.enabled==="boolean"&&txt(e.evidence),"camp sickness needs the policy, on or off, and the owner's decision");
  if(e.enabled)t.camps={sick:Camps.SICK,dead:Camps.DEAD,crowd:Camps.CROWD};else delete t.camps;break
 }
 case "winter":{
  live();ok(e.policy===Winter.POLICY&&typeof e.enabled==="boolean"&&(e.days===undefined||pos(e.days)&&e.days<=t.rules.movement)&&txt(e.evidence),"winter needs the policy, on or off, and the owner's decision");ok(!e.enabled||calendar(t),"winter needs a calendar");
  if(e.enabled){t.winter={days:e.days??Winter.DAYS,full:t.winter?.full??t.rules.movement};season(t)}else if(t.winter){if(t.rules.movement!==t.winter.full)t.rules={...t.rules,movement:t.winter.full};delete t.winter}break
 }
 case "great-rivers":{
  live();ok(e.policy===Rivers.POLICY&&typeof e.enabled==="boolean"&&txt(e.evidence),"great rivers need the policy, on or off, and the owner's decision");
  if(e.enabled){ok(Array.isArray(e.edges)&&e.edges.length&&e.edges.every(x=>Array.isArray(x)&&x.length===2&&H(t,x[0])&&H(t,x[1])&&dist(H(t,x[0]),H(t,x[1]))===1),"great rivers need the steps that cross them");t.rivers={days:Rivers.DAYS,edges:cp(e.edges)}}else delete t.rivers;break
 }
 case "garrison-food":{
  live();ok(e.policy==="garrison-food-2026-12-28"&&typeof e.enabled==="boolean"&&txt(e.evidence),"garrison food setting needs the policy, on or off, and the owner's decision");
  if(e.enabled)t.garrisonFood=true;else delete t.garrisonFood;break
 }
 case "forward-depots":{
  live();ok(e.policy==="forward-depots-2026-12-23"&&typeof e.enabled==="boolean"&&txt(e.evidence),"forward depots setting needs the policy, on or off, and the owner's decision");
  if(e.enabled)t.forwardDepots=true;else delete t.forwardDepots;break
 }
 // An enemy army at an undefended supply depot (no walls, no town) may burn its stores instead of taking them.
 case "burn-depot":{
  live();let g=getG(e.group),d=getD(e.site);ok(g.hex===d.hex&&combatReady(t,g)&&inForce(t,g)&&hostile(t,g.owner,d.owner)&&!d.fort&&!d.production&&!d.recruitCap&&txt(e.evidence)&&!t.groups.some(x=>x.hex===d.hex&&present(t,x)&&hostile(t,g.owner,x.owner)),"only an undefended supply depot can be burnt");
  t.food.discarded+=d.stock;d.stock=0;break
 }
 case "join-ally":{
  live();let g=getG(e.group);ok(txt(e.evidence),"joining an ally needs a reason");
  if(e.ally===null){delete g.command;break}
  ok(townless(t,g.owner)&&e.ally!==g.owner&&friendly(t,g.owner,e.ally)&&!townless(t,e.ally)&&present(t,g),"only an army whose people hold no town can join an ally that still holds one");g.command=e.ally;break
 }
 // A beaten army with no hex to fall back to slips away in small groups to the nearest place its own side or an ally
 // holds, within a month's march (owner 2026-12-23). Some are lost on the way, at the supply trains' rate per 100 km
 // (10% where trains are off); the rest arrive scattered and recover as scattered troops do. Engines are left behind.
 case "scatter":{
  live();let g=getG(e.group),to=t.sites.find(d=>d.hex===e.to),from=H(t,g.hex),at=H(t,e.to);
  ok(txt(e.evidence)&&to&&at&&(to.owner===g.owner||to.owner===g.command||friendly(t,g.owner,to.owner))&&t.groups.some(x=>x.hex===g.hex&&present(t,x)&&hostile(t,g.owner,x.owner))&&!t.groups.some(x=>x.hex===at.id&&present(t,x)&&hostile(t,g.owner,x.owner))&&!t.sieges.some(z=>z.status==="active"&&z.site===to.id)&&dist(from,at)<=t.rules.movement&&!t.engagements.some(x=>x.status==="reserved"&&x.groups.includes(g.id)),"a beaten army can only scatter to a place its side or an ally holds, within a month's march");
  const rate=t.trains?.lossPermillePer100km??100,lost=Math.min(1000,Math.round(rate*dist(from,at)*METRES_PER_HEX/100000)),moves=[];
  for(const l of groupLots(t,g.id)){const c=C(t,l.cohortId);if(c.kind==="administrative"||c.domain==="nonfield")continue;
   if(c.domain==="hardware"){if(["ready","damaged"].includes(l.status))moves.push({lotId:l.id,quantity:l.quantity,to:"destroyed"});continue}
   if(!["ready","regrouping","wounded"].includes(l.status))continue;const n=Math.floor(l.quantity*lost/1000);if(n)moves.push({lotId:l.id,quantity:n,to:"missing"});
   if(l.status==="ready"&&l.quantity>n)moves.push({lotId:l.id,quantity:l.quantity-n,to:"regrouping"})}
  if(moves.length)event("move",{moves,evidence:e.evidence});
  // Small groups carry only what they can: the food goes with them, as far as it lasts.
  g.hex=at.id;g.spent=t.rules.movement;g.marchDays=t.rules.monthDays;if(g.clock!==undefined)g.clock=t.rules.monthDays;siegeCleanup();break
 }
 case "capitulate":{
  live();free();let g=getG(e.group),to=getG(e.to);ok((townless(t,g.owner)||to.hex===g.hex)&&hostile(t,g.owner,to.owner)&&present(t,to)&&txt(e.evidence)&&!t.engagements.some(x=>x.status==="reserved"&&x.groups.includes(g.id)),"an army surrenders to an enemy army on its own hex, or to any enemy army once its people hold no town");
  const lots=groupLots(t,g.id).filter(l=>["ready","regrouping","wounded","damaged","disabled"].includes(l.status)&&C(t,l.cohortId).domain!=="nonfield"&&C(t,l.cohortId).kind!=="administrative");ok(lots.length,"nobody left to surrender");
  let rid=key("strategy",e.id,seq);event("surrender",{moves:lots.map(l=>({lotId:l.id,quantity:l.quantity,custodian:to.owner})),evidence:e.evidence});
  place(lots.map((l,i)=>({lotId:L(t,key(rid,i)).id,quantity:l.quantity,place:groupPlace(to.id)})));
  // The food they carried goes to the captors as far as they can carry it; the rest is left behind and lost.
  const keep=Math.min(g.stock,to.capacity-to.stock);to.stock+=keep;t.food.discarded+=g.stock-keep;g.stock=0;
  if(!groupLots(t,g.id).length)t.groups=t.groups.filter(x=>x.id!==g.id);else delete g.command;break
 }
 case "captured-output":{
  live();ok(t.military&&e.policy===Military.CAPTURED_POLICY&&nat(e.permille)&&e.permille<=1000&&txt(e.evidence),"captured settlement output needs an opening with settlement accounts, a share of 0-1000 per thousand and the owner's decision");
  Military.setCaptured(t,e.permille);break
 }
 case "hunger-losses":{
  live();ok(e.policy===HUNGER_POLICY&&typeof e.enabled==="boolean"&&txt(e.evidence),"hunger losses need the policy, on or off, and the reason for them");if(!e.enabled){delete t.hunger;break}
  ok(pos(e.permille)&&e.permille<=1000&&nat(e.gone)&&e.gone<=1000,"hunger losses need the share of fit soldiers lost in a month without food, and the share of these lost for good, both per thousand");t.hunger={policy:HUNGER_POLICY,permille:e.permille,gone:e.gone};break
 }
 case "supply-raids":{
  live();ok(e.policy===RAID_POLICY&&typeof e.enabled==="boolean"&&txt(e.evidence),"supply raid settings need the policy, on or off, and the reason for them");if(!e.enabled){delete t.raids;break}
  ok(pos(e.floor)&&e.floor<=10000&&pos(e.perMan)&&e.perMan<=100000,"supply raids need a smallest force and the rations each raider takes in a month");t.raids={policy:RAID_POLICY,floor:e.floor,perMan:e.perMan,taken:t.raids?.taken??0,eaten:t.raids?.eaten??0,last:[],now:t.raids?.now??[]};break
 }
 case "supply-trains":{
  live();ok(e.policy===TRAIN_POLICY&&nat(e.rangeKm)&&e.rangeKm<=400&&nat(e.lossPermillePer100km)&&e.lossPermillePer100km<=1000&&txt(e.evidence),"supply train settings need policy, range 0-400 km, loss per 100 km in permille and the owner's decision");
  ok(e.haulage===undefined||typeof e.haulage==="boolean","haulage must be true or false");ok(e.enemyLand===undefined||typeof e.enemyLand==="boolean","enemyLand must be true or false");
  const wasHaul=!!t.trains?.haulage;t.trains={policy:TRAIN_POLICY,rangeKm:e.rangeKm,lossPermillePer100km:e.lossPermillePer100km,metresPerHex:METRES_PER_HEX,consumedByTrainsSP:t.trains?.consumedByTrainsSP??0,...(e.enemyLand?{enemyLand:true}:{})};
  if(e.haulage){ok(Object.keys(t.freight).length===0||wasHaul,"switch on train haulage at a month start, before this month's freight");t.trains.haulage=true;t.rules.edgeFreight=HAUL_CAP}else if(wasHaul)t.rules.edgeFreight=defaults.edgeFreight;break
 }
 // parting: armies that had joined for a battle go their own ways after it, though the enemy is still there.
 case "split":{
  live();let a=getG(e.group);ok((!localControl(t,a)||e.parting===true&&!t.engagements.some(x=>x.status==="reserved"&&x.groups.includes(a.id)))&&pos(e.capacity)&&e.capacity<=a.capacity&&nat(e.stock)&&e.stock<=a.stock&&e.stock<=e.capacity&&a.stock-e.stock<=a.capacity-e.capacity,"invalid split logistics");
  let b=newGroup(e.newGroup,a.owner,a.hex,e.capacity,e.stock,a.spent,a.marchDays);if(a.clock!==undefined)b.clock=a.clock;if(a.hungry)b.hungry=a.hungry;if(e.light!==undefined){ok(t.raids&&e.light===true,"only raiders and scouts go without wagons, where the raid rule is on");b.light=true}a.capacity-=e.capacity;a.stock-=e.stock;
  relocate(e.moves,groupPlace(a.id),groupPlace(b.id),a.owner,["ready","regrouping","wounded","damaged","disabled"]);ok(present(t,a)&&present(t,b),"split needs two nonempty groups");
  let load=demand(t,a)+demand(t,b),share=load?Math.floor(a.shortage*demand(t,b)/load):0;a.shortage-=share;b.shortage=share;break
 }
 case "merge":{
  live();let a=getG(e.group),b=getG(e.into);ok(a!==b&&a.hex===b.hex&&a.owner===b.owner,"merge requires same owner and hex");if(!a.light)delete b.light;
  let clock=Math.max(a.marchDays,b.marchDays);for(let g of [a,b]){g.shortage+=consume(g,demand(t,g)*(clock-g.marchDays));g.marchDays=clock}b.spent=Math.max(a.spent,b.spent);
  if(a.clock!==undefined||b.clock!==undefined)b.clock=Math.max(a.clock??a.marchDays,b.clock??b.marchDays,b.marchDays); // the merged body cannot move before the later clock
  place(groupLots(t,a.id).map(l=>({lotId:l.id,quantity:l.quantity,place:groupPlace(b.id)})));b.stock+=a.stock;b.capacity+=a.capacity;b.shortage+=a.shortage;if(a.hungry)b.hungry=Math.max(a.hungry,b.hungry??0);t.groups=t.groups.filter(g=>g.id!==a.id);break
 }
 case "march":{
  live();let g=getG(e.group);ok(released(t,g.owner)&&present(t,g)&&!localControl(t,g)&&Array.isArray(e.path)&&e.path.length&&new Set([g.hex,...e.path]).size===e.path.length+1,"cannot march locked/contested group or invalid path");
  ok(demand(t,g)>0,"march needs a physical ration-consuming group");
  if(groupLots(t,g.id).some(l=>aboard(l)&&C(t,l.cohortId).domain==="hardware"))ok(txt(e.transportEvidence),"marching hardware requires explicit feasible transport statement");
  // Shared calendar: depart (optional) is the month day the march starts; a formation that sat idle while
  // the month ran on cannot reclaim those days. clock is created lazily and cleared at month end.
  ok(e.hungry===undefined||e.hungry===true,"invalid hungry march");
  ok(e.depart===undefined||Number.isSafeInteger(e.depart)&&e.depart>=(g.clock??0)&&e.depart<=t.rules.monthDays,"invalid departure day");
  let clock=e.depart??g.clock??null;
  let traversed=[];for(let next of e.path){let h=H(t,next),cost=edge(t,g.hex,next);ok(access(t,g.owner,h)&&g.spent+cost<=t.rules.movement&&g.marchDays+cost<=t.rules.monthDays&&(clock===null||clock+cost<=t.rules.monthDays),"movement budget or access denied");if(clock!==null)clock+=cost;
   let n=demand(t,g)*cost;ok(g.stock>=n||e.hungry===true,"insufficient carried march supplies");if(g.stock<n)g.hungry=(g.hungry??0)+cost;g.shortage+=consume(g,n);g.spent+=cost;g.marchDays+=cost;g.hex=next;traversed.push(next);
   if(t.groups.some(a=>a!==g&&a.hex===next&&present(t,a)&&hostile(t,g.owner,a.owner))||t.sites.some(d=>d.hex===next&&(d.fort||defended(t,d))&&hostile(t,g.owner,d.owner)))break
  }if(clock!==null)g.clock=clock;t.events.push({...cp(e),traversed,halted:traversed.length<e.path.length});break
 }
 case "retreat":{
  live();let g=getG(e.group),h=H(t,e.to),cost=edge(t,g.hex,e.to);
  // A beaten army may fall back over open enemy country, the way it came, but not into an enemy settlement.
  ok(localControl(t,g)&&h&&(!hostile(t,g.owner,h.owner)||!t.sites.some(d=>d.hex===h.id))&&access(t,g.owner,h)&&!t.groups.some(x=>x.hex===h.id&&present(t,x)&&hostile(t,g.owner,x.owner)),"retreat needs an adjacent safe hex: no enemy army or settlement, and passage where it is due");
  let n=demand(t,g)*cost;g.shortage+=consume(g,n);g.spent=Math.min(t.rules.movement,g.spent+cost);g.marchDays=Math.min(t.rules.monthDays,g.marchDays+cost);if(g.clock!==undefined)g.clock=Math.min(t.rules.monthDays,g.clock+cost);g.hex=h.id;siegeCleanup();break
 }
 case "occupy":{
  live();let g=getG(e.group),h=H(t,g.hex),d=t.sites.find(x=>x.hex===h.id);
  ok(combatReady(t,g)&&h.owner!==g.owner&&(h.owner===null||hostile(t,g.owner,h.owner))&&!t.groups.some(x=>x.hex===h.id&&present(t,x)&&hostile(t,g.owner,x.owner))&&!d,"occupation requires cleared hex; settlements use explicit capture");changeHands(t,h.id,g.owner);if(d)d.owner=g.owner;break
 }
 case "siege":{
  live();let g=getG(e.group),d=getD(e.site);ok(g.hex===d.hex&&combatReady(t,g)&&d.fort>0&&hostile(t,g.owner,d.owner)&&!besieged(t,d.id)&&txt(e.siege)&&!find(t.sieges,e.siege),"invalid siege");
  {const c=contacts(t).find(c=>c.hex===d.hex);t.sieges.push({id:e.siege,site:d.id,attacker:g.owner,months:0,status:"active",...(c?{groups:c.groups.slice()}:{})})}break
 }
 case "lift-siege":{
  live();let z=find(t.sieges,e.siege);ok(z?.status==="active"&&e.actor===z.attacker&&!t.engagements.some(x=>x.status==="reserved"&&x.hex===D(t,z.site).hex),"invalid lift");z.status="lifted";break
 }
 // Armies with nobody fit to fight, caught by an enemy (owner 2026-12-23, every faction): half their people and animals
 // are taken before the rest get away, but no more people than the enemy has fit soldiers there to take them. Half is
 // what stragglers and wounded lost at Betanzos and Talavera in 1809 (runs/caught-unfit/README.md). They are prisoners,
 // who go home after a peace. Heroes get away.
 case "overrun":{
  live();free();ok(Array.isArray(e.groups)&&e.groups.length&&new Set(e.groups).size===e.groups.length&&txt(e.evidence),"name the armies that were caught");
  const gs=e.groups.map(getG),to=getG(e.to),foes=t.groups.filter(x=>x.hex===to.hex&&gs.every(g=>hostile(t,g.owner,x.owner)));
  ok(gs.every(g=>g.hex===to.hex&&present(t,g)&&!fighters(t,g))&&foes.includes(to)&&fighters(t,to),"only armies with nobody fit to fight are caught, by an enemy army on their hex that can fight");
  const held=l=>sum(t.roster.plans.filter(p=>p.status==="pending"&&p.lotId===l.id),p=>p.quantity);
  const lots=gs.flatMap(g=>groupLots(t,g.id)).filter(l=>["ready","regrouping","wounded"].includes(l.status)&&["personnel","creature"].includes(C(t,l.cohortId).domain)&&!["administrative","hero","magic"].includes(C(t,l.cohortId).kind)).map(l=>({l,n:l.quantity-held(l)}));
  const people=sum(lots.filter(x=>C(t,x.l.cohortId).domain==="personnel"),x=>x.n),taken=Math.min(Math.floor(people/2),sum(foes,x=>fighters(t,x))),run=new Map(),moves=[];
  // Counted along all people, then all animals, so that many small lots lose the same share as one large one.
  if(taken)for(const {l,n} of lots){const k=C(t,l.cohortId).domain,was=run.get(k)??0,q=Math.floor((was+n)*taken/people)-Math.floor(was*taken/people);run.set(k,was+n);if(q)moves.push({lotId:l.id,quantity:q,custodian:to.owner})}
  if(moves.length){const rid=key("strategy",e.id,seq);event("surrender",{moves,evidence:e.evidence});place(moves.map((m,i)=>({lotId:key(rid,i),quantity:m.quantity,place:groupPlace(to.id)})))}break
 }
 case "surrender-site":{
  live();free();let g=getG(e.group),d=getD(e.site),z=t.sieges.find(z=>z.site===d.id&&z.status==="active");
  ok(g.hex===d.hex&&combatReady(t,g)&&hostile(t,g.owner,d.owner)&&(!d.fort||z?.attacker===g.owner)&&txt(e.evidence)&&!t.engagements.some(x=>x.status==="reserved"&&x.hex===d.hex),"explicit local surrender requires cleared battle reservations");
  // Only existing located enemy military stock is surrendered. Inactive
  // civilians/nonfield stocks stay in place, not converted into prisoners.
  let candidates=t.roster.lots.filter(l=>(l.owner===d.owner||hostile(t,g.owner,l.owner))&&location(t,l.place)?.hex===d.hex&&["ready","regrouping","wounded","damaged","disabled","inactive"].includes(l.status)&&C(t,l.cohortId).domain!=="nonfield"&&C(t,l.cohortId).kind!=="administrative");
  ok(Array.isArray(e.moves)&&e.moves.length&&new Set(e.moves.map(m=>m.lotId)).size===e.moves.length&&e.moves.every(m=>candidates.some(l=>l.id===m.lotId)&&pos(m.quantity)),"explicit surrender lots required");
  // Inactive, wounded and disabled stocks cannot be forced into combat;
  // separate custody is recorded by the roster surrender operation.
  let rid=key("strategy",e.id,seq);event("surrender",{moves:e.moves.map(m=>({...m,custodian:g.owner})),evidence:e.evidence});
  let moves=e.moves.map((m,i)=>{let l=L(t,key(rid,i));return {lotId:l.id,quantity:l.quantity,place:groupPlace(g.id)}});
  place(moves);siegeCleanup();break
 }
 case "capture-site":{
  live();free();let g=getG(e.group),d=getD(e.site);ok(g.hex===d.hex&&combatReady(t,g)&&inForce(t,g)&&hostile(t,g.owner,d.owner)&&txt(e.evidence)&&!t.groups.some(x=>x.hex===d.hex&&present(t,x)&&hostile(t,g.owner,x.owner))&&!t.roster.lots.some(l=>l.place===sitePlace(d.id)&&l.status==="committed"),"site not cleared");
  let z=t.sieges.find(z=>z.site===d.id&&z.status==="active");ok(!d.fort||z&&z.attacker===g.owner,"fortified capture requires siege");
  // Garrison/reserve stocks do not become conqueror's troops. Explicitly
  // evacuate or assess them before control changes.
  ok(!t.roster.lots.some(l=>l.place===sitePlace(d.id)&&l.owner===d.owner&&!l.package&&["ready","regrouping","wounded","damaged","disabled"].includes(l.status)&&C(t,l.cohortId).domain!=="nonfield"&&C(t,l.cohortId).kind!=="administrative"),"active defender stocks need evacuation or disposition first");
  // A freed settlement goes straight back to the ally who held it at the start. Written in the order, so that campaigns
  // from before this rule replay as they were.
  ok(e.returnTo===undefined||e.returnTo!==null&&e.returnTo===freedFor(t,g.owner,d),"a settlement goes back only to the captor's ally who held it when the war began");
  const holder=e.returnTo??g.owner;changeHands(t,d.hex,holder);d.owner=holder;for(const x of t.groups)if(x.owner===holder&&x.command)delete x.command;if(t.military)Military.capture(t,d);if(z)z.status="captured";break
 }
 case "battle":{
  live();let m=U.buildManifest(Grades.forCampaign(ledger,t),e.request),id=m.battleId;ok(m.day===t.day&&H(t,m.location)&&Array.isArray(e.sides)&&e.sides.length===2&&Array.isArray(e.groups)&&e.groups.length&&new Set(e.groups).size===e.groups.length,"battle must identify hex and participating groups");
  let gs=e.groups.map(getG);ok(gs.every(g=>released(t,g.owner)&&g.hex===m.location&&present(t,g)&&e.sides.flat().includes(g.owner))&&e.sides.every(a=>gs.some(g=>a.includes(g.owner)))&&e.sides.every((side,i)=>side.every(a=>e.sides[1-i].some(b=>hostile(t,a,b))&&!e.sides[1-i].some(b=>friendly(t,a,b)))),"battle groups must be co-located and opposing");
  let locations={},owners=e.owners??{};for(let c of m.components){let g=G(t,e.componentGroups?.[c.id]);ok(g&&gs.includes(g)&&g.owner===(owners[c.id]??c.faction)&&e.sides[c.side].includes(g.owner),"explicit component-to-local-group assignment required");locations[c.id]=groupPlace(g.id)}
  ok(Object.keys(e.componentGroups??{}).length===m.components.length&&gs.every(g=>Object.values(locations).includes(groupPlace(g.id))),"unused group or component assignment");
  event("reserve",{request:e.request,sides:e.sides,owners,locations,musterEvidence:e.musterEvidence??null,...(e.request.lotPicks?{lotPicks:e.request.lotPicks}:{})});
  t.engagements.push({id,hex:m.location,groups:cp(e.groups),status:"reserved",siege:t.sieges.find(z=>z.status==="active"&&D(t,z.site).hex===m.location)?.id??null});break
 }
 case "cancel-battle":{
  let x=find(t.engagements,e.battleId);ok(x?.status==="reserved","battle not reserved");event("cancel",{battleId:x.id});x.status="cancelled";break
 }
 case "settle":{
  let x=find(t.engagements,e.battleId);ok(x?.status==="reserved"&&e.settlement?.day===t.day,"active current-day battle required");event("settle",{battleId:x.id,settlement:e.settlement,custody:e.custody??{}});
  let captured=t.roster.lots.filter(l=>l.battleId===x.id&&l.status==="captured"),moves=[];
  ok(Object.keys(e.capturePlaces??{}).every(id=>captured.some(l=>l.componentId===id&&l.custodian!=="unknown")),"unused capture destination");
  for(let l of captured){let dest=e.capturePlaces?.[l.componentId];if(l.custodian==="unknown")dest=fieldPlace(x.hex);let p=location(t,dest);ok(p&&p.hex===x.hex&&(l.custodian==="unknown"?dest===fieldPlace(x.hex):p.owner===l.custodian),"captives require local explicit custody destination");moves.push({lotId:l.id,quantity:l.quantity,place:dest})}
  place(moves.filter(m=>L(t,m.lotId).place!==m.place));x.status="settled";x.field=e.settlement.scopes.find(z=>z.id==="main").fieldPossession;free();siegeCleanup();break
 }
 case "disposition":{
  live();ok(txt(e.evidence)&&Array.isArray(e.moves)&&e.moves.length,"explicit disposition required");
  for(let m of e.moves){let l=L(t,m.lotId);ok(l?.place&&(!l.place.startsWith("group:")||!locked(t,G(t,l.place.slice(6)))),"cannot alter unplaced or locked assets");ok(m.to!=="captured"&&!m.newOwner&&l.status!=="captured","use battle custody or prisoner event")}
  event("move",{moves:e.moves,evidence:e.evidence});siegeCleanup();break
 }
 case "prisoner":{
  live();let l=L(t,e.lotId),from=l&&location(t,l.place),dest=location(t,e.toPlace);ok(l?.status==="captured"&&from&&dest&&dest.hex===from.hex&&txt(e.evidence)&&pos(e.quantity)&&(!l.place.startsWith("group:")||!locked(t,G(t,l.place.slice(6)))),"prisoner transfer must be explicit and local");
  let owner=e.newOwner??l.owner;ok(dest.owner===owner&&(!e.toPlace.startsWith("group:")||!locked(t,G(t,e.toPlace.slice(6)))),"release/appropriation destination owner mismatch");
  let rid=key("strategy",e.id,seq);event("move",{evidence:e.evidence,moves:[{lotId:l.id,quantity:e.quantity,to:e.status,...(e.newOwner?{newOwner:e.newOwner}:{})}]});
  let n=L(t,key(rid,0));ok(n,"missing resulting prisoner lot");if(n.place!==e.toPlace)place([{lotId:n.id,quantity:n.quantity,place:e.toPlace}]);break
 }
 // Prisoners go home once their people and those who hold them are no longer at war. They come back scattered, to a
 // place of their own; who goes where is the caller's choice. Prisoners in nobody's custody wait for peace with every
 // realm on the other side of the battle they were lost in.
 case "repatriate":{
  live();ok(Array.isArray(e.moves)&&e.moves.length&&new Set(e.moves.map(m=>m.lotId)).size===e.moves.length&&txt(e.evidence),"explicit prisoners required");
  for(const m of e.moves){const l=L(t,m.lotId),from=l&&location(t,l.place),dest=location(t,m.place),keepers=l&&captors(t,l);
   ok(l?.status==="captured"&&C(t,l.cohortId).domain==="personnel"&&m.quantity===l.quantity&&from&&keepers.length&&keepers.every(k=>!hostile(t,l.owner,k)),"only prisoners held by a realm at peace with theirs go home");
   ok([l.place,m.place].every(p=>!p.startsWith("group:")||!locked(t,G(t,p.slice(6))))&&dest?.owner===l.owner&&!contacts(t).some(c=>c.hex===dest.hex)&&!t.sieges.some(z=>z.status==="active"&&D(t,z.site).hex===dest.hex),"prisoners return to a secure place of their own")}
  const rid=key("strategy",e.id,seq);event("move",{evidence:e.evidence,moves:e.moves.map(m=>({lotId:m.lotId,quantity:m.quantity,to:"regrouping"}))});
  place(e.moves.map((m,i)=>({lotId:key(rid,i),quantity:m.quantity,place:m.place})).filter(m=>L(t,m.lotId).place!==m.place));siegeCleanup();break
 }
 case "schedule":{
  live();ok(Array.isArray(e.plans)&&e.plans.every(p=>L(t,p.lotId)?.place),"recovery requires located lot");event("schedule",{plans:e.plans});break
 }
 case "cancel-plan":live();event("cancel-plan",{planId:e.planId});break;
 case "end-month":{
  // An army with nobody fit to fight (or, with raids on, fewer than their smallest force) can neither besiege nor take the place, so it holds up nothing.
  live();ok(!t.engagements.some(x=>x.status==="reserved")&&contacts(t).every(c=>t.sieges.some(z=>z.status==="active"&&D(t,z.site).hex===c.hex))&&t.groups.every(g=>!combatReady(t,g)||!inForce(t,g)||!t.sites.some(d=>d.hex===g.hex&&hostile(t,g.owner,d.owner)&&(d.fort||defended(t,d))&&!besieged(t,d.id))),"resolve battles and field contacts before month end");
  // Local production at unblocked depots. Group ration demand is based on
  // current physical consumers; marching days already paid. No automatic
  // replacement of lost horses or casualties.
  if(t.military){Military.issue(t,(d,owner)=>activeSite(t,d,owner));for(const d of t.sites)d.recruited=0}
  else for(let d of t.sites){if(!besieged(t,d.id)&&activeSite(t,d,d.owner)){let n=Math.min(d.production,d.capacity-d.stock);d.stock+=n;t.food.produced+=n}d.recruited=0}
  // Each March: they gather in the largest town of their own that their people still holds, or one where its army stands.
  function newSoldiers(){
   const moves=[];for(const f of t.factions){const own=t.genesis.sites.filter(d=>d.owner===f&&d.production>0),all=sum(own,d=>d.production);if(!all||!released(t,f))continue;
    const held=own.map(d=>D(t,d.id)).filter(d=>d&&d.owner===f&&activeSite(t,d,f)),rows=Raise.due(t.roster,f,t.replacements.permille,sum(held,d=>t.genesis.sites.find(x=>x.id===d.id).production)/all);if(!rows.length)continue;
    const army=d=>t.groups.some(g=>g.owner===f&&g.hex===d.hex&&present(t,g)),place=sitePlace(held.sort((a,b)=>army(b)-army(a)||b.production-a.production||(a.id<b.id?-1:1))[0].id);for(const r of rows)moves.push({...r,place})}
   if(moves.length){event("raise",{moves,evidence:"New soldiers for the dead and missing"});t.replacements.raised+=sum(moves,m=>m.quantity)}
  }
  let attrition=[];const robbed=[];
  function losses(ls,ratio){for(let domain of ["personnel","creature"]){let a=ls.filter(l=>l.status==="ready"&&C(t,l.cohortId).domain===domain),n=Math.floor(sum(a,l=>l.quantity)*t.rules.attritionPermille/1000*ratio);for(let l of a){let q=Math.min(n,l.quantity);if(q)attrition.push({lotId:l.id,quantity:q,to:"regrouping"});n-=q;if(!n)break}}}
  const crowded=t.camps?camped(t):[],able=id=>groupLots(t,id).filter(l=>l.status==="ready"&&C(t,l.cohortId).domain==="personnel"&&!["administrative","hero","magic"].includes(C(t,l.cohortId).kind)&&!Camps.HARDY.includes(C(t,l.cohortId).faction));
  // With the hunger rule every kind of soldier in the army loses its share, and nobody named is lost for good.
  function starved(ls,share){for(const domain of ["personnel","creature"]){const a=ls.filter(l=>l.status==="ready"&&C(t,l.cohortId).domain===domain),all=Math.floor(sum(a,l=>l.quantity)*share),part=a.map(l=>Math.floor(l.quantity*share));let left=all-sum(part,x=>x);
   for(let i=0;i<a.length&&left;i++)if(part[i]<a[i].quantity){part[i]++;left--}
   let owed=Math.floor(all*t.hunger.gone/1000);a.forEach((l,i)=>{const gone=C(t,l.cohortId).kind==="hero"?0:Math.min(owed,Math.ceil(part[i]*t.hunger.gone/1000));owed-=gone;if(gone)attrition.push({lotId:l.id,quantity:gone,to:"missing"});if(part[i]>gone)attrition.push({lotId:l.id,quantity:part[i]-gone,to:"regrouping"})})}}
  // Existing garrison/active reserves consume food too. Inactive population
  // is not a military ration charge. Site upkeep precedes automatic group draw.
  for(let d of t.sites){let ls=siteLots(t,d.id),need=lotDemand(t,ls)*t.rules.monthDays,deficit=consume(d,need);d.lastSupply={need,deficit,ratio:need?deficit/need:0};losses(ls,d.lastSupply.ratio)}
  for(let g of t.groups){let need=t.raids&&g.light&&!inForce(t,g)?0:demand(t,g)*(t.rules.monthDays-g.marchDays),d=t.sites.find(d=>d.hex===g.hex&&friendly(t,g.owner,d.owner)&&(!besieged(t,d.id)||g.owner===d.owner||siegeAt(t,d.hex).groups?.includes(g.id)&&hostile(t,g.owner,siegeAt(t,d.hex).attacker))&&(!contacts(t).some(c=>c.hex===g.hex)||besieged(t,d.id)));
   const start=g.stock;if(d){let n=Math.min(Math.max(0,need-g.stock),spareFood(t,d,g));d.stock-=n;g.stock+=n}
   // A train feeds the month's rations directly, so the army's carried food stays in reserve for later marches.
   if(t.trains&&trainsReach(t,g)){let r=(t.raids?raidedDraw:trainDraw)(t,g,need-(g.stock-start),id=>D(t,id).stock,(id,n)=>{D(t,id).stock-=n});g.stock+=r.got;t.food.consumed+=r.lost;if(r.lost)t.trains.consumedByTrainsSP+=r.lost}
   // They take what the month needs and fill their bags (no more: hunger on a march is past), out of what the nearest settlement of that people has in store.
   if(t.raids&&need+g.shortage>g.stock&&trainsReach(t,g)){const owner=livesOff(t,g),h=H(t,g.hex),d=owner===null?null:t.sites.filter(d=>d.owner===owner&&d.stock>0&&activeSite(t,d,owner)).sort((a,b)=>dist(H(t,a.hex),h)-dist(H(t,b.hex),h)||a.id.localeCompare(b.id))[0];
    if(d){const n=Math.min(spareFood(t,d,g),Math.max(0,need-g.stock+g.capacity));d.stock-=n;g.stock+=n;t.raids.eaten+=n;if(!robbed.some(x=>x.by===g.owner&&x.of===owner))robbed.push({by:g.owner,of:owner,war:hostile(t,g.owner,owner)})}}
   let deficit=consume(g,need)+g.shortage,den=Math.max(1,need+g.shortage);g.lastSupply={need,deficit,ratio:Math.min(1,deficit/den)};
   // Provisional nonfatal loss of readiness; one rounding per group/domain,
   // distributed deterministically across eligible lots (not per tiny lot).
   const marched=HUNGRY_MARCH_EXTRA*(g.hungry??0)/t.rules.monthDays;
   if(t.hunger&&!(d&&besieged(t,d.id)))starved(groupLots(t,g.id),Math.min(1,(g.lastSupply.ratio*t.hunger.permille+marched*t.rules.attritionPermille)/1000));else losses(groupLots(t,g.id),g.lastSupply.ratio+marched);
   g.spent=0;g.marchDays=0;g.shortage=0;delete g.clock;delete g.hungry
  }
  // What hunger took from an army this month counts towards its sick, so nobody is lost to both.
  const hungry=new Map();for(const m of attrition)hungry.set(m.lotId,(hungry.get(m.lotId)??0)+m.quantity);
  const taken=crowded.map(id=>sum(able(id),l=>hungry.get(l.id)??0));
  if(attrition.length)event("move",{moves:attrition,evidence:"Provisional supply shortfall readiness loss"});
  const ill=crowded.flatMap((id,i)=>Camps.ill(able(id),t.camps,taken[i]));
  if(ill.length)event("move",{moves:ill,evidence:"Sickness in a crowded camp"});
  for(let z of t.sieges.filter(z=>z.status==="active"))z.months++;
  t.day+=t.rules.monthDays;t.turn++;if(t.winter)season(t);event("advance");if(t.raids){t.raids.last=t.raids.now;t.raids.now=[]}if(t.replacements&&calendar(t)?.month===3)newSoldiers();t.freight={};siegeCleanup();if(robbed.length)found={robbed};break
 }
 default:throw Error("unknown strategic order "+e.kind);
 }
 trainMemo.delete(t); // the draft changed after its train sources were worked out
 if(e.kind!=="march")t.events.push(found?{...cp(e),...found}:cp(e));completeJournal(t,s);validate(t);return t
}
// Dijkstra route preview. Hostile forces/fortifications are terminal
// destinations, not through routes. Freight uses explicit supply rights.
// trains: a supply train's road, which may lead over enemy land (T.enemyLand).
function route(s,actor,from,to,{freight=false,trains=false}={}){
 validate(s);ok(s.factions.includes(actor)&&H(s,from)&&H(s,to),"unknown route endpoints");
 // Blocked edges and impassable land are left out of the ground's neighbours already.
 const ground=groundOf(s),land=s.hexes,size=land.length,best=new Float64Array(size).fill(Infinity),before=new Int32Array(size).fill(-1),closed=new Uint8Array(size),edgeKey=(a,b)=>[a,b].sort().join("|"),roads=s.roads.length?new Set(s.roads.map(a=>edgeKey(...a))):null,first=ground.at.get(from),heap=[[0,first]];best[first.i]=0;
 function push(x){heap.push(x);let i=heap.length-1;while(i){let p=(i-1)>>1;if(heap[p][0]<=x[0])break;heap[i]=heap[p];i=p;heap[i]=x}}
 function pop(){let a=heap[0],x=heap.pop();if(heap.length){let i=0;heap[0]=x;while(2*i+1<heap.length){let j=2*i+1;if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++;if(heap[j][0]>=x[0])break;heap[i]=heap[j];i=j;heap[i]=x}}return a}
 // Rights depend on a hex's owner alone, and nothing moves during the search, so both are worked out once for it.
 const perOwner=f=>{const known=new Map();return o=>{let v=known.get(o);if(v===undefined){v=f(o);known.set(o,v)}return v}},foe=perOwner(o=>hostile(s,actor,o)),enter=perOwner(o=>access(s,actor,{owner:o},freight)||trains&&!!s.trains?.enemyLand&&hostile(s,actor,o));
 const held=new Map(),standing=(id,x)=>{const a=held.get(id);if(a)a.push(x);else held.set(id,[x])};for(const g of s.groups)if(foe(g.owner))standing(g.hex,()=>present(s,g)&&(!freight||inForce(s,g)));for(const d of s.sites)if(foe(d.owner))standing(d.hex,()=>d.fort||defended(s,d));
 const contested=id=>!!held.get(id)?.some(f=>f()),sieged=freight?new Set(s.sieges.filter(z=>z.status==="active").map(z=>D(s,z.site).hex)):null;
 while(heap.length){const [spent,x]=pop();if(closed[x.i])continue;closed[x.i]=1;
  if(x.id===to){const path=[];for(let i=x.i;i>=0;i=before[i])path.push(land[i].id);path.reverse();return {path,cost:spent,edges:path.length-1,nominalMiles:(path.length-1)*12,freight}}
  if(x!==first&&contested(x.id))continue;
  for(const y of ground.next(x)){const h=land[y.i];if(closed[y.i]||!enter(h.owner)||freight&&(contested(y.id)||sieged.has(y.id)))continue;
   const d=spent+(roads?.has(edgeKey(x.id,y.id))?s.rules.roadCost:s.rules.terrainCost[h.terrain])+(freight?0:ferry(s,x.id,y.id));if(d<best[y.i]){best[y.i]=d;before[y.i]=x.i;push([d,y])}}
 }return null
}
// Read-only access rules used by route(), exposed for route-option planners (P04): whether the
// actor may enter a hex (march or freight) and whether a hex is held by hostile forces.
function routeRules(s,actor,freight=false){
 const contested=id=>s.groups.some(g=>g.hex===id&&hostile(s,actor,g.owner)&&present(s,g))||s.sites.some(d=>d.hex===id&&(d.fort||defended(s,d))&&hostile(s,actor,d.owner));
 const besieged=id=>s.sieges.some(z=>z.status==="active"&&D(s,z.site).hex===id);
 return {contested,besieged,access:h=>access(s,actor,h,freight),enter:h=>access(s,actor,h,freight)&&(!freight||!contested(h.id)&&!besieged(h.id)),relation:o=>o===actor?"self":o===null?"unassigned":relation(s,actor,o)};
}
// Cache only a successful exact replay, as an independent serialized snapshot.
// Imported documents must still prove an exact prefix and exact final state; a checksum
// supplied inside a save is never a substitute for validation.
let replayPrefix=null;
function replay(ledger,refs,doc){
 const s=journal(ledger,refs,doc.genesis,doc.events);
 ok(same(s,doc),"strategic journal/snapshot mismatch");return s
}
// P17 compact saves: rebuild the state from its genesis and event journal alone. The caller
// checks the result against the save's own state signature: fits(text of the state) says whether it is the one saved.
// Not careful: one working copy for all orders, for a caller who checks the result and goes back to the careful way if
// it does not fit. A careful second look starts from the beginning.
function journal(ledger,refs,genesis,events,{careful=true,fits=null}={}){
 const doc={genesis,events},ledgerKey=JSON.stringify(ledger),refsKey=JSON.stringify(refs);
 let s=null,start=0;
 if(!(careful&&fits)&&replayPrefix&&replayPrefix.ledgerKey===ledgerKey&&replayPrefix.refsKey===refsKey&&Array.isArray(doc.events)&&doc.events.length>=replayPrefix.count){
  const prior=JSON.parse(replayPrefix.snapshot);
  if(same(prior.genesis,doc.genesis)&&prior.events.every((e,i)=>same(e,doc.events[i]))){s=prior;start=prior.events.length;validate(s)}
 }
 if(!s)s=create(ledger,doc.genesis);
 const step=x=>{const {traversed,halted,...input}=x;return careful?input:plain(input)};
 if(start<doc.events.length)s=lightly(()=>{let s1=careful?s:{...plain({...s,genesis:null,hexes:null,roster:null}),genesis:s.genesis,hexes:s.hexes,roster:s.roster},was=replaying;
  if(!careful)replaying={count:s1.events.length};
  try{for(let i=start;i<doc.events.length;){
   if(resourceKind(doc.events[i].kind)){
    const batch=[];while(i<doc.events.length&&batch.length<512&&resourceKind(doc.events[i].kind))batch.push(step(doc.events[i++]));s1=applyResourceBatch(s1,batch)
   }else s1=apply(s1,ledger,refs,step(doc.events[i++]))}}finally{replaying=was}
  if(!careful){const {genesis,hexes,roster,permissions,events:all,...rest}=s1;s1={...s1,...plain(rest)};Object.freeze(all);trustedFrozen.add(all)}
  return s1});
 if(start<doc.events.length){keep(s);Object.freeze(s.events)}
 const snapshot=JSON.stringify(s);if(fits&&!fits(snapshot))return null;
 replayPrefix=snapshot.length<=64000000?{snapshot,count:s.events.length,ledgerKey,refsKey}:null;return s
}
function view(s){validate(s);return {turn:s.turn,day:s.day,calendar:calendar(s),phase:s.phase,food:cp(s.food),groups:s.groups.map(g=>({...cp(g),dailyDemand:demand(s,g),assets:groupLots(s,g.id).map(l=>({...cp(l),profile:C(s,l.cohortId).profile,kind:C(s,l.cohortId).kind}))})),sites:cp(s.sites),contacts:contacts(s),sieges:cp(s.sieges),engagements:cp(s.engagements)}}
module.exports={ferry,recent,lotDemand,besieged,RECENT_MAPS,fighters,combatReady,spareLots:s=>U.spare(s.roster),groupLots,cohort:C,lightly,townless,freeze:deepFreeze,freedFor,landings,waiting,heldBySiege,trainsReach,captors,relation,issueForecast,trainSources,trainDraw,raidedDraw,passing,RAID_REACH,garrisonFood,spareFood,raiders:fit,inForce,livesOff,homeward,rescue,create,validate,apply,applyResourceBatch,hasEventId,trustedImmutable,replay,journal,view,contacts,present,route,routeRules,calendar,constructionFriend,screenMap,hexId,dist,edge,demand,defaults,groupPlace,sitePlace,fieldPlace};
