/* EVS v81a: referee-approved objectives and bounded campaign progression. No new physical rules. */
(function(root){
"use strict";
const E=root.EVS,C=root.EVSCommand,L=root.EVSLogistics,S=()=>E.context().S;
const assert=(ok,msg)=>{if(!ok)throw Error(msg)},by=(a,id)=>a.find(x=>x.id===id),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
function editable(w){assert(w?.actor===null&&w.state.phase==="orders","Switch to referee in the orders phase");}
function available(w){
 const s=w.state,p=C.data(w);
 const assigned=new Set(p.operations.filter(o=>!o.paused&&o.kind!=="mobilize").flatMap(o=>o.members.map(m=>m.id))),reserved=new Set(s.engagements.filter(e=>e.status==="reserved").flatMap(e=>e.groups));
 return s.groups.filter(g=>!assigned.has(g.id)&&!reserved.has(g.id)&&S().demand(s,g)>0);
}
function scopeFactions(w,scope){const [kind,...tail]=String(scope).split(":"),id=tail.join(":"),factions=kind==="coalition"?by(C.data(w).coalitions,id)?.factions:kind==="faction"?[id]:kind==="factions"?id.split("|"):kind==="army"?[]:null;assert(Array.isArray(factions)&&factions.every(f=>w.state.factions.includes(f))&&(kind==="army"||factions.length),"Choose an army, faction or coalition");return {kind,id,factions};}
function eligible(w,scope){
 const {kind,id,factions}=scopeFactions(w,scope);
 return available(w).filter(g=>kind==="army"?g.id===id:factions.includes(g.owner));
}
function reserveSites(w,scope=null){const s=w.state,owners=scope?scopeFactions(w,scope).factions:s.factions,assigned=new Set(C.data(w).operations.filter(o=>o.kind==="mobilize"&&!o.paused).flatMap(o=>o.members.map(m=>m.id)));return s.sites.filter(d=>owners.includes(d.owner)&&!assigned.has(d.id)&&C.reserveCapacity(s,d)>0);}
function scopes(w,{reserves=false}={}){const groups=available(w),owners=new Set([...groups.map(g=>g.owner),...(reserves?reserveSites(w).map(d=>d.owner):[])]);return [...C.data(w).coalitions.filter(c=>c.factions.some(f=>owners.has(f))).map(c=>["coalition:"+c.id,c.name]),...(reserves&&["Near Harad","Far Harad"].some(f=>owners.has(f))&&["Near Harad","Far Harad"].every(f=>w.state.factions.includes(f))?[["factions:Near Harad|Far Harad","Harad (Near and Far)"]]:[]),...w.state.factions.filter(f=>owners.has(f)).map(f=>["faction:"+f,f]),...groups.map(g=>["army:"+g.id,g.owner+" - "+(g.name??g.id)])];}
function contacts(w){return S().contacts(w.state);}
// Meetings that hold up the campaign: every contact except a siege with the defenders inside.
function waiting(w){return S().waiting(w.state);}
// ---- Sieges with defenders inside. The owner chose on 2026-12-22 that a fortress may hold out. ----
// Who could shut the gates here: a fortress whose own side stands in it facing an enemy, not yet besieged.
function gates(w,hex){
 const s=w.state,d=s.sites.find(d=>d.hex===hex&&d.fort>0),c=contacts(w).find(c=>c.hex===hex);if(!d||!c||s.sieges.some(z=>z.site===d.id&&z.status==="active"))return null;
 const rel=(a,b)=>a===b?"allied":s.relations.find(r=>r.a===a&&r.b===b||r.a===b&&r.b===a)?.kind??"neutral",here=c.groups.map(id=>by(s.groups,id)),attackers=here.filter(g=>rel(g.owner,d.owner)==="hostile"),inside=here.filter(g=>rel(g.owner,d.owner)==="allied"&&attackers.every(a=>rel(a.owner,g.owner)==="hostile"));
 // An ally of the fortress who is not at war with the attackers only stands by, and keeps nobody from shutting the gates.
 return attackers.length&&inside.some(g=>g.owner===d.owner||!here.some(x=>x.owner===d.owner))?{site:d,attackers,inside}:null;
}
function shutGates(w,hex,reason="The defenders shut the gates"){
 editable(w);const x=gates(w,hex);assert(x,"No fortress here whose defenders can shut the gates");const s=w.state;let next=null,problem=null;
 for(const g of x.attackers){try{next=E.order(w,{kind:"siege",group:g.id,site:x.site.id,siege:"siege-"+(s.events.length+1)+"-"+x.site.id,reason});break}catch(e){problem=e}}
 if(!next)throw problem;const freed=C.release(next,[...x.attackers,...x.inside].map(g=>g.id));next=freed.next;for(const n of L.data(next).networks??[])if(freed.changed.includes(n.operation))next=L.cancelNetwork(next,n.id);
 return {next,...x};
}
// Only as many stay inside as the food there lasts for (owner 2026-12-28, every faction): the smallest armies first, and
// at least one. The others fall back before the gates shut, or a whole field army would eat a year's food in weeks.
const HOLD_DAYS=180; // gameplay parameter: half a year, time for a relief to come
function holders(s,site,gs){
 const list=gs.map(g=>({g,eats:S().demand(s,g)})).sort((a,b)=>a.eats-b.eats||a.g.id.localeCompare(b.g.id)),stay=[];let eats=0,food=site.stock;
 for(const x of list){eats+=x.eats;food+=x.g.stock;if(stay.length&&food<eats*HOLD_DAYS)break;stay.push(x.g)}return stay;
}
function closeGates(w,hex,reason,moved=[]){
 const x=gates(w,hex);assert(x,"No fortress here whose defenders can shut the gates");const stay=holders(w.state,x.site,x.inside),leave=x.inside.filter(g=>!stay.includes(g));
 const out=leave.length?fallBack(w,leave.map(g=>g.id),gid=>"The gates of "+hex+" shut: "+gid+" steps back",moved):w;
 return {...shutGates(out,hex,reason),stay:stay.map(g=>g.id),leave:leave.map(g=>g.id),moved};
}
// How many days that food lasts, where a garrison goes on short rations after its first month shut in.
function eatsFor(s,z,full){
 if(!s.rations)return Math.floor(full);const B=E.module("./short_rations.cjs"),first=Math.max(0,B.AFTER-z.months)*s.rules.monthDays;return Math.floor(Math.min(full,first)+Math.max(0,full-first)*1000/s.rations.share)}
// The siege in a hex: who is where, how long the defenders can eat, and whether they are ready to give in.
// They give in after one whole month without any food (a gameplay choice, not a historical figure).
function siegeStatus(w,hex){
 const s=w.state,c=contacts(w).find(c=>c.hex===hex),z=s.sieges.find(z=>z.status==="active"&&z.groups&&by(s.sites,z.site).hex===hex);if(!c||!z)return null;
 const d=by(s.sites,z.site),foe=o=>s.relations.some(r=>r.kind==="hostile"&&(r.a===o&&r.b===z.attacker||r.b===o&&r.a===z.attacker)),here=c.groups.map(id=>by(s.groups,id)),inside=here.filter(g=>foe(g.owner)),attackers=here.filter(g=>g.owner===z.attacker||S().relation(s,g.owner,z.attacker)==="allied"),daily=sum(inside,g=>S().demand(s,g)),food=d.stock+sum(inside,g=>g.stock);
 return {siege:z,site:d,inside,attackers,quiet:S().heldBySiege(s,c),boats:S().boatSources(s,d.id).map(x=>x.site),short:S().rationShare(s,d.id)<1000,days:daily?eatsFor(s,z,food/daily):null,starving:z.months>0&&inside.length>0&&inside.every(g=>(g.lastSupply?.ratio??0)>=.99&&!(g.stock>0))};
}
const sieges=w=>w.state.sieges.filter(z=>z.status==="active"&&z.groups).map(z=>siegeStatus(w,by(w.state.sites,z.site).hex)).filter(Boolean);
function acceptSurrender(w,hex){
 editable(w);const x=siegeStatus(w,hex);assert(x?.starving,"The defenders are not ready to surrender");const g=x.attackers.find(g=>g.owner===x.siege.attacker),cs=new Map(w.state.roster.cohorts.map(c=>[c.id,c])),places=new Set([...x.inside.map(g=>"group:"+g.id),"site:"+x.site.id]);let next=w,taken=0;
 const moves=w.state.roster.lots.filter(l=>places.has(l.place)&&l.owner!==g.owner&&l.quantity>0&&["ready","regrouping","wounded","damaged","disabled","inactive"].includes(l.status)&&cs.get(l.cohortId).domain!=="nonfield"&&cs.get(l.cohortId).kind!=="administrative").map(l=>({lotId:l.id,quantity:l.quantity}));
 taken=sum(moves,m=>cs.get(by(w.state.roster.lots,m.lotId).cohortId).domain==="personnel"?m.quantity:0);next=E.order(next,{kind:"surrender-site",group:g.id,site:x.site.id,moves,evidence:"The starving garrison gave in",reason:"Garrison surrenders"});
 next=E.order(next,{kind:"capture-site",group:g.id,site:x.site.id,evidence:"The garrison surrendered",reason:"Garrison surrenders"});return {next,taken,site:x.site,by:x.siege.attacker};
}
function liftSiege(w,hex){
 editable(w);const x=siegeStatus(w,hex);assert(x,"No siege here");let next=E.order(w,{kind:"lift-siege",siege:x.siege.id,actor:x.siege.attacker,reason:"The besiegers leave"});
 for(const {id} of x.attackers){const p=stepBack(next,by(next.state.groups,id));next=E.order(next,{kind:"retreat",group:id,to:p.retreat,reason:"The besiegers leave"})}return {next,site:x.site};
}
// Some besiegers march off and the rest keep the siege (owner 2026-12-24, every faction). At least one army of the people
// that began it has to stay with somebody fit to fight. Those who leave step back one hex, as when the siege is lifted.
function leaveSiege(w,hex,ids){
 editable(w);const x=siegeStatus(w,hex);assert(x,"No siege here");const go=x.attackers.filter(g=>ids.includes(g.id));assert(go.length&&go.length===new Set(ids).size,"Choose which of the besieging armies leave");
 assert(x.attackers.some(g=>!ids.includes(g.id)&&g.owner===x.siege.attacker&&S().fighters(w.state,g)>0),"At least one army of "+x.siege.attacker+" that can fight has to stay, or the siege is over");
 const freed=C.release(w,ids);let next=freed.next;for(const n of L.data(next).networks??[])if(freed.changed.includes(n.operation))next=L.cancelNetwork(next,n.id);
 for(const {id} of go){const p=stepBack(next,by(next.state.groups,id));next=E.order(next,{kind:"retreat",group:id,to:p.retreat,reason:"Part of the besiegers leave"})}return {next,site:x.site};
}
// Storming is the besiegers' choice to fight, recorded as this month's ruling, so nobody's old orders turn it into no battle.
const STORM="The besiegers storm the walls";
function stormWalls(w,hex){editable(w);assert(siegeStatus(w,hex),"No siege here");return storming(w,hex)?{next:w}:settleEncounter(w,hex,{override:{id:"pitched-battle"},reason:STORM})}
// The same by suggested orders: the battle is then fought like any other that armies meet in.
function assault(w,hex){const x=siegeStatus(w,hex);assert(x?.quiet,"No siege here");return stormWalls(E.order(w,{kind:"storm",siege:x.siege.id,actor:x.siege.attacker,evidence:STORM,reason:STORM}),hex)}
const ruledAs=(w,hex,why)=>contacts(w).some(x=>x.hex===hex)&&brief(w,hex,{request:false}).encounter?.explanation==="Referee override: "+why;
const storming=(w,hex)=>ruledAs(w,hex,STORM);
// A sally (owner 2026-12-23, every faction): the garrison comes out and fights the besiegers. That ends the siege, so it
// is an ordinary battle like any other meeting. A garrison that loses goes back inside and the siege goes on; besiegers
// who lose fall back. One battle a month at the same walls, so that it cannot be tried until it works.
const SALLY="The garrison comes out to fight",BACK="The beaten garrison goes back inside the walls";
function canSally(w,hex){const s=w.state,x=siegeStatus(w,hex);return !!x?.quiet&&x.inside.some(g=>S().fighters(s,g)>0)&&!s.engagements.some(e=>e.hex===hex&&(e.status==="reserved"||e.status==="settled"&&s.events.some(v=>v.kind==="settle"&&v.battleId===e.id&&v.turn===s.turn)))}
function sally(w,hex){
 editable(w);assert(canSally(w,hex),"No besieged garrison here that can come out this month");const x=siegeStatus(w,hex);
 return {...settleEncounter(E.order(w,{kind:"lift-siege",siege:x.siege.id,actor:x.siege.attacker,reason:SALLY}),hex,{override:{id:"pitched-battle"},reason:SALLY}),site:x.site};
}
const sallying=(w,hex)=>!!gates(w,hex)&&ruledAs(w,hex,SALLY);
const RELIEF="A relief army joined the garrison";
// Who may go back inside after a battle here: the besieged garrison that has come out, by itself or beside a relief army,
// and whether the two joined into one army; or an army that met the enemy before the walls of its own side's fortress
// (owner 2026-12-28, every faction). Not when the walls are stormed.
function cameOut(w,hex){
 const s=w.state,es=s.events;if(sallying(w,hex))return {garrison:gates(w,hex).inside.map(g=>g.id),joined:false};
 const z=s.sieges.filter(z=>z.groups&&by(s.sites,z.site).hex===hex&&z.status!=="captured").at(-1),met=()=>{const x=gates(w,hex);return x&&{garrison:x.inside.map(g=>g.id),joined:false,met:true}};if(storming(w,hex))return null;if(!z)return met();
 if(z.status==="active")return contacts(w).some(c=>c.hex===hex&&!S().heldBySiege(s,c))?{garrison:z.groups,joined:false}:null;
 const at=es.findLastIndex(e=>e.kind==="lift-siege"&&e.siege===z.id);return es[at]?.reason===RELIEF&&es[at].turn===s.turn?{garrison:z.groups,joined:true}:met();
}
// The beaten garrison is behind its walls again, and a relief army that fought beside it falls back, as do those of an army
// beaten before the walls whom the food inside can't keep. Null when nobody of the garrison is among the losers.
function backInside(w,hex,losers,out){
 const mine=x=>x.state.groups.filter(g=>g.hex===hex&&S().present(x.state,g)&&losers.includes(g.owner)),moved=[];let next=w;
 if(!out)return null;if(out.joined)next=regroup(w,mine(w).map(g=>g.id)).next;
 const here=mine(next),may=here.filter(g=>out.garrison.includes(g.id)),site=out.met&&next.state.sites.find(d=>d.hex===hex&&d.fort>0),inside=site?holders(next.state,site,may):may,relief=here.filter(g=>!inside.includes(g));if(!inside.length||!next.state.sites.some(d=>d.hex===hex&&d.fort>0&&inside.every(g=>S().relation(next.state,g.owner,d.owner)==="allied")))return null;
 if(relief.length)next=fallBack(next,relief.map(g=>g.id),gid=>"After the battle at "+hex+": "+gid+" steps back",moved);
 if(gates(next,hex))next=shutGates(next,hex,BACK).next;return siegeStatus(next,hex)?.quiet?{next,inside:inside.map(g=>g.id),relief:relief.map(g=>g.id)}:null;
}
// A ruling belongs to one continuing encounter: any journalled change since it was recorded to the
// formations it covered (movement, split, merge, disband, retreat), an arrival in its hex, or a relation
// change between their factions (direct or by any diplomatic agreement) ends it for good, even if the old situation later comes back.
function rulingUnbroken(s,r){
 if(!Number.isSafeInteger(r.eventIndex)||r.eventIndex>s.events.length)return false;let c;try{c=JSON.parse(r.context)}catch{return false}
 const gs=new Set(c.groups),owners=new Set(c.groups.map(id=>s.groups.find(g=>g.id===id)?.owner).filter(Boolean));for(const x of c.relations??[]){const [a,b]=x.split("|");owners.add(a);owners.add(b)}
 const site=new Set(s.sites.filter(d=>d.hex===r.hex).map(d=>d.id));
 for(const e of s.events.slice(r.eventIndex)){
  if(e.kind==="relation"&&(owners.has(e.a)||owners.has(e.b)))return false;
  if(e.kind==="diplomacy")return false; // negotiated agreements (truce, join-war, alliance...) can change relations indirectly
  if([e.group,e.into,e.newGroup].some(id=>id&&gs.has(id)))return false;
  if(e.kind==="march"&&(e.traversed??e.path??[]).includes(r.hex)||e.kind==="retreat"&&e.to===r.hex||["form","garrison"].includes(e.kind)&&site.has(e.site))return false}
 return true}
// A contact whose hostile formations all fought a battle here that is now settled: the same encounter,
// already resolved. It needs an after-the-battle decision, not a second automatic stop as a new contact.
// Armies that have marched since that battle have come back for another, and so has a garrison that comes out or a
// besieger who storms the walls: that is a new fight, chosen after the old one was settled.
// Armies there with no enemy among the others are bystanders: they take no part in the meeting.
function involved(s,c){const gs=c.groups.map(id=>by(s.groups,id)).filter(Boolean);return gs.filter(g=>gs.some(x=>S().relation(s,g.owner,x.owner)==="hostile")).map(g=>g.id)}
// A whole people may stand by too, when none of its soldiers there can fight. The side that held the field drives it off as well.
const stoodBy=(w,id)=>!S().combatReady(w.state,by(w.state.groups,id));
function beaten(w,hex,losers,winners){return w.state.groups.filter(g=>g.hex===hex&&S().present(w.state,g)&&(losers.includes(g.owner)||!winners.includes(g.owner)&&stoodBy(w,g.id)&&winners.some(x=>S().relation(w.state,x,g.owner)==="hostile"))).map(g=>g.id)}
function settledAt(w,c){
 // An army that stood by with nobody fit to fight was there too; one that has marched or fallen back since was not.
 const gs=new Set(involved(w.state,c)),es=w.state.events,at=c.hex,x=[...(w.state.engagements??[])].reverse().find(x=>x.hex===at&&x.status==="settled"&&[...gs].some(id=>x.groups.includes(id)));if(!x)return null;
 const owner=id=>by(w.state.groups,id)?.owner,sides=new Set(x.groups.map(owner));if(![...gs].every(id=>sides.has(owner(id))||stoodBy(w,id)))return null;
 for(let i=es.length-1;i>=0;i--){if(es[i].kind==="settle"&&es[i].battleId===x.id)return (w.recon?.encounters??[]).some(r=>r.hex===at&&r.eventIndex>i&&[STORM,SALLY].includes(r.reason))?null:x;if(["march","retreat","split","form","garrison"].includes(es[i].kind)&&(gs.has(es[i].group)||gs.has(es[i].newGroup)))return null}
 return [...gs].every(id=>x.groups.includes(id))?x:null;
}
// After the battle: the referee steps formations back to the nearest safe adjacent hex (real retreat
// orders: real time and rations) and pauses their orders. Default: the side that did not hold the field.
// Where a beaten army falls back to: the way it came in, else toward its own nearest settlement elsewhere.
// After an earlier retreat the way it came leads back to the enemy, so only marches since then count.
// Without this the step went to whichever safe neighbour sorted first, often deeper into enemy land.
function homeward(w,g){
 const s=w.state;let trail=[];for(const e of s.events)if(e.group===g.id){if(e.kind==="march")trail.push(...(e.traversed??e.path??[]));else if(e.kind==="retreat")trail=[]}
 const i=trail.lastIndexOf(g.hex);if(i>0&&trail[i-1]!==g.hex)return trail[i-1];
 const home=s.sites.filter(d=>d.owner===g.owner&&d.hex!==g.hex).sort((a,b)=>C.distance(g.hex,a.hex)-C.distance(g.hex,b.hex)||a.id.localeCompare(b.id))[0];return home?.hex??g.hex;
}
const stepBack=(w,g)=>{const p=C.plan(w.state,g,{kind:"withdraw",target:{type:"hex",id:homeward(w,g)},radius:0,autoLoad:true});assert(p.retreat,g.id+": "+(p.problem??"no safe hex to step back to")+"; the referee must rule");return p};
// Each army falls back and its orders end. The armies of one people keep together: the others follow the first
// where they can.
// A beaten army with no hex to fall back to (owner 2026-12-23): its survivors slip away to the nearest place its side or
// an ally holds within a month's march, or, with none in reach, surrender to the enemy army on the field.
function refuge(w,g){const s=w.state,SS=S(),rel=(a,b)=>SS.relation(s,a,b),foe=x=>SS.present(s,x)&&rel(g.owner,x.owner)==="hostile";
 return s.sites.filter(d=>(d.owner===g.owner||d.owner===g.command||rel(g.owner,d.owner)==="allied")&&d.hex!==g.hex&&C.distance(g.hex,d.hex)<=s.rules.movement&&!s.sieges.some(z=>z.status==="active"&&z.site===d.id)&&!s.groups.some(x=>x.hex===d.hex&&foe(x)))
  .sort((a,b)=>C.distance(g.hex,a.hex)-C.distance(g.hex,b.hex)||a.id.localeCompare(b.id))[0]??null}
function strongest(w,list){const SS=S();return list.slice().sort((a,b)=>SS.demand(w.state,b)-SS.demand(w.state,a)||a.id.localeCompare(b.id))[0]??null}
function flee(w,g,why){const s=w.state,SS=S(),d=refuge(w,g);
 if(d)return {next:E.order(w,{kind:"scatter",group:g.id,to:d.hex,evidence:why,reason:why}),text:g.id+" has nowhere to fall back; its survivors slip away to "+d.hex+", some lost on the way"};
 const to=strongest(w,s.groups.filter(x=>x.hex===g.hex&&SS.present(s,x)&&SS.relation(s,g.owner,x.owner)==="hostile"));assert(to,g.id+": no safe hex to step back to");
 return {next:E.order(w,{kind:"capitulate",group:g.id,to:to.id,evidence:why,reason:why}),text:g.id+" has nowhere to fall back and no place of its own in reach; it surrenders to "+to.owner}}
// A people with no town left (owner 2026-12-23). Its armies join an ally that still holds one, which then feeds and
// commands them until one of its towns is freed. With no ally it makes one last attempt on its nearest lost town,
// whatever the odds; if that fails or none can be reached, each army surrenders to the nearest enemy before it starves.
const LAST_DAYS=15; // gameplay parameter: an army with less carried food than this and no attack under way gives in
function townless(w,f){const s=w.state,SS=S();if(!SS.townless(s,f))return null;const gs=s.groups.filter(g=>g.owner===f&&!g.command&&SS.present(s,g));if(!gs.length)return null;
 const rel=b=>SS.relation(s,f,b),near=hex=>Math.min(...gs.map(g=>C.distance(g.hex,hex)));
 const ally=s.factions.filter(a=>a!==f&&rel(a)==="allied"&&!SS.townless(s,a)).map(a=>({a,d:Math.min(...s.sites.filter(d=>d.owner===a).map(d=>near(d.hex)))})).sort((x,y)=>x.d-y.d||x.a.localeCompare(y.a))[0]?.a??null;
 const town=(s.genesis.sites??[]).filter(d=>d.owner===f&&d.production>0).map(d=>by(s.sites,d.id)).filter(d=>d&&rel(d.owner)==="hostile").sort((a,b)=>near(a.hex)-near(b.hex)||a.id.localeCompare(b.id))[0]??null;
 const tried=town&&C.data(w).operations.find(o=>o.name==="Last stand: "+town.id);return {faction:f,groups:gs,ally,town,tried}}
function joinAlly(w,f,ally){let next=w;for(const g of w.state.groups.filter(g=>g.owner===f&&!g.command&&S().present(w.state,g)))next=E.order(next,{kind:"join-ally",group:g.id,ally,evidence:f+" holds no town; its armies join "+ally,reason:"No town left"});return next}
function giveIn(w,g){const s=w.state,SS=S(),to=s.groups.filter(x=>SS.present(s,x)&&SS.relation(s,g.owner,x.owner)==="hostile").sort((a,b)=>C.distance(g.hex,a.hex)-C.distance(g.hex,b.hex)||a.id.localeCompare(b.id))[0];
 return to?{next:E.order(w,{kind:"capitulate",group:g.id,to:to.id,evidence:g.owner+" holds no town and its army is running out of food",reason:"Surrender before starving"}),to}:null}
// Each month: factions on suggested orders act by themselves; a people the player runs is told once, when it loses its last town.
// stop: whether it concerns the side played (its own, its enemies and its allies). Others are only named in the report.
function homeless(w,before,others){let next=w,stop=false;const played=others?[...new Set(w.state.groups.map(g=>g.owner))].filter(f=>!others(f)):null,concerns=(...fs)=>!played?.length||fs.some(f=>f&&played.some(p=>p===f||["hostile","allied"].includes(before.state.relations.find(r=>r.a===p&&r.b===f||r.a===f&&r.b===p)?.kind)));const text=[],say=(t,...fs)=>{text.push(t);stop||=concerns(...fs)},name=f=>root.EVSMapModel?.realm(f)??f,is=(f,one,many)=>root.EVSMapModel?.verb(f,one,many)??one;
 for(const f of w.state.factions){const x=townless(next,f);if(!x)continue;const auto=!!others?.(f),fresh=!S().townless(before.state,f);
  if(!auto){if(fresh)say(name(f)+is(f," holds"," hold")+" no town now. "+(x.ally?is(f,"Its","Their")+" armies can join "+name(x.ally)+" (army panel).":x.town?is(f,"It has no ally: it","They have no ally: they")+" can try to retake "+x.town.id+", or surrender (army panel).":is(f,"It has no ally and no town to retake: its","They have no ally and no town to retake: their")+" armies can surrender (army panel)."),f);continue}
  if(x.ally){next=joinAlly(next,f,x.ally);say(name(f)+is(f," holds no town now; its"," hold no town now; their")+" armies join "+name(x.ally)+", which "+is(x.ally,"feeds and commands","feed and command")+" them.",f);continue}
  if(x.town&&!x.tried){next=C.add(C.release(next,x.groups.map(g=>g.id)).next,{name:"Last stand: "+x.town.id,kind:"attack",ids:x.groups.map(g=>g.id),target:{type:"hex",id:x.town.hex},radius:0,autoLoad:true,suggested:true,anywhere:true});say(name(f)+is(f," holds no town and has no ally; its"," hold no town and have no ally; their")+" armies try to retake "+x.town.id+", whatever the odds.",f);continue}
  // Once the attempt has failed or no town can be reached, each army gives in when its food runs low.
  for(const g of x.groups){const n=by(next.state.groups,g.id);if(!n||n.stock>=S().demand(next.state,n)*LAST_DAYS)continue;const r=giveIn(next,n),army=root.EVSMapModel?.armyNames(next.state).get(g.id)??g.id+" of "+f;if(r){next=r.next;say(army+" surrenders to "+name(r.to.owner)+" before it starves.",f)}}}
 return {next,text,stop}}
// An army that falls back drops out of the attack it was part of. A suggested attack goes on with the armies that were not
// beaten, and its side weighs next whether they are still enough; an order given by hand is paused for the player to decide.
function dropOut(w,gid,ids){let next=w;for(const o of C.data(w).operations.filter(o=>!o.paused&&o.members.some(m=>m.id===gid)))if(!(o.suggested&&o.members.some(m=>!ids.includes(m.id))))next=C.pause(next,o.id,true);else{
  next=C.release(next,[gid]).next;for(const n of L.data(next).networks??[])if(n.operation===o.id)next=L.cancelNetwork(next,n.id)}
 return next}
function fallBack(w,ids,why,moved=[]){
 let next=w;const led=new Map();
 for(const gid of ids){
  // A band whose last soldiers were taken prisoner has nobody left to fall back.
  if(!S().present(next.state,by(next.state.groups,gid))){next=dropOut(next,gid,ids);continue}
  const g=by(next.state.groups,gid),go=to=>E.order(next,{kind:"retreat",group:gid,to,reason:why(gid)});let to=led.get(g.owner),then=null;
  if(to)try{then=go(to)}catch{}
  if(!then){let p=null;try{p=stepBack(next,g)}catch{}
   if(!p?.retreat){const f=flee(next,g,why(gid));next=f.next;moved.push(f.text);next=dropOut(next,gid,ids);continue}
   to=p.retreat;then=go(to)}
  next=then;led.set(g.owner,to);moved.push(gid+" to "+to);next=dropOut(next,gid,ids)}
 return next;
}
function afterBattle(w,hex,{groups=null,reason=""}={}){
 editable(w);const c=contacts(w).find(c=>c.hex===hex);assert(c,"No hostile contact at "+hex);const x=settledAt(w,c);assert(x,"No settled battle at "+hex+" for these formations");
 let ids=groups;if(!ids){const b=(w.state.roster.battles??[]).find(b=>b.id===x.id);assert(Number.isSafeInteger(x.field)&&b?.sides,"No side holds the field; name the formations that step back");const keep=b.sides[x.field];ids=x.groups.filter(id=>{const g=by(w.state.groups,id);return g&&g.hex===hex&&S().present(w.state,g)&&!keep.includes(g.owner)})}
 assert(Array.isArray(ids)&&ids.length,"Name the formations that step back");let next=w;const moved=[];
 for(const gid of ids)assert(by(w.state.groups,gid)?.hex===hex,gid+" is not in "+hex);
 next=fallBack(next,ids,gid=>"After battle "+x.id+" at "+hex+": "+gid+" steps back"+(reason?" ("+reason+")":""),moved);
 return {next,moved,summary:"After battle "+x.id+" at "+hex+": "+moved.join("; ")+" (their orders paused)."};
}
function prepareNetwork(w,id){
 editable(w);const o=by(C.data(w).operations,id);assert(o&&!o.paused,"Choose an active objective");
 if(!o.autoNetwork)return {next:w,issue:null,summary:"Local and route supply will be handled by the existing planner."};
 if(!L.data(w).enabled||!L.data(w).build||L.data(w).infrastructureFirst===false||L.data(w).holdDeficit===false)return {next:w,issue:"Restore automatic logistics, construction, infrastructure-first deployment and ration protection or pause this automated objective.",summary:"Supply network not approved."};
 if(!L.requiresInfrastructure(w,o))return {next:w,issue:null,summary:"Local and route supply will be handled by the existing planner."};
 if((L.data(w).networks??[]).some(n=>n.operation===id))return {next:w,issue:null,summary:"An approved supply network already exists."};
 try{
  const survey=L.planOperationNetwork(w,id);
  if(survey.issue||survey.routed!==survey.operationDemand||survey.assignments?.length!==o.members.length)return {next:w,issue:survey.issue??"Survey could not supply every whole army; leave builders unassigned, widen the staging area, review rights or choose another objective.",summary:"No incomplete network authorized."};
  const next=L.scheduleParallel(w,survey),missing=new Set([...survey.lines,...(survey.marchRoutes??[])].flatMap(l=>l.missing.map(m=>m.hex))).size;
  return {next,issue:null,summary:`Supply plan: ${survey.lines.length} recurring route(s), ${missing} required relay endpoint(s), ${survey.operationDemand.toLocaleString('en-CA')} food/month. Real construction, freight and buffers must precede departure.`};
 }catch(e){return {next:w,issue:e.message,summary:"No incomplete network authorized."};}
}
function draft(w,{scope,ids,target,radius=3,kind="assemble",together=false,transportEvidence}){
 editable(w);assert(["march","assemble","attack","defend"].includes(kind),"Choose a march, concentration, defence or attack objective");
 const available=eligible(w,scope),allowed=new Set(available.map(g=>g.id));assert(Array.isArray(ids)&&ids.length>0&&new Set(ids).size===ids.length&&ids.every(id=>allowed.has(id)),"Select available, unassigned armies; battle-reserved formations cannot be reassigned");
 assert(w.state.hexes.some(h=>h.id===target&&w.state.rules.terrainCost[h.terrain]!=null),"Choose a traversable map objective");
 assert(Number.isSafeInteger(radius)&&radius>=0&&radius<=12,"Staging radius must be 0–12 hexes");
 const march=kind==="march";if(march)radius=0;
 const point=(root.EVSMapModel?root.EVSMapModel.placesNow(w.state):JSON.parse(E.context().source("v63a_recovered_hydrography.json")).points).find(p=>p[1]+","+p[2]===target),name=point?`${point[0]} (${target})`:target,autoNetwork=!march&&!(kind==="attack"&&radius===0),label=march?"March":C.labels[kind];
 // A finite move uses the existing exact-hex reinforcement and relay rules;
 // unlike concentration it does not promise a permanent full-army berth.
 let next=C.add(w,{name:label+" - "+name,kind:march?"reinforce":kind,ids,target:{type:"hex",id:target},radius,autoLoad:true,autoNetwork,finiteMarch:march,together,transportEvidence});
 const id=C.data(next).operations.at(-1).id;
 // This is an explicit referee preview, never a grant of diplomatic rights,
 // invented construction crews, capacity or permission to split formations.
 next=L.configure(next,{enabled:true,build:true,infrastructureFirst:true,holdDeficit:true,fairRations:true,stagger:true});
 const result=prepareNetwork(next,id);
 return {...result,id,summary:[`${label} ${ids.length} formation(s) to ${name}${radius?` (within ${radius} hexes)`:''}.`,"Enable automatic provisioning, lawful construction, staged departures and ration protection. No diplomatic rights or reserve mobilisation granted.",result.summary,...(march?["Finite journey: arrival does not guarantee indefinite provisioning at the destination."]:[]),...(result.issue?["HOLD: "+result.issue,"No complete supply plan has been established."]:[])].join("\n")};
}
function draftExpedition(w,{scope,ids=[],sites=[],recruits=1000,target}){
 editable(w);const available=eligible(w,scope),sources=reserveSites(w,scope),allowed=new Set(available.map(g=>g.id)),sa=new Set(sources.map(d=>d.id));assert(ids.every(id=>allowed.has(id))&&new Set(ids).size===ids.length&&sites.length&&new Set(sites).size===sites.length&&sites.every(id=>sa.has(id)),"Select available armies and reserve muster sites");assert(Number.isSafeInteger(recruits)&&recruits>0&&recruits<=1000000,"Choose a positive maximum number of recruits per site");assert(w.state.hexes.some(h=>h.id===target&&w.state.rules.terrainCost[h.terrain]!=null),"Choose a traversable destination hex");
 const requests=sites.map(id=>{const d=by(sources,id);return {id,quantity:Math.min(recruits,C.reserveCapacity(w.state,d))}});let next=w,existing;if(ids.length){const d=draft(w,{scope,ids,target,radius:0,kind:"march"});next=d.next;existing=d.id;}
 next=C.add(next,{kind:"mobilize",name:"Mobilise & march to "+target,ids:sites,recruits,autoLoad:true,deployment:{target,requests,...(existing?{existing}:{})}});const id=C.data(next).operations.at(-1).id;next=L.configure(next,{enabled:true,build:true,infrastructureFirst:true,holdDeficit:true,fairRations:true,stagger:true});
 return {next,id,issue:null,summary:["Mobilise ordinary foot and march to exact hex "+target+".",...requests.map(q=>{const d=by(sources,q.id);return `${d.owner} ${d.id}: ${q.quantity.toLocaleString('en-CA')} ordinary foot; ${d.stock.toLocaleString('en-CA')} food in store; ${d.production.toLocaleString('en-CA')} production/month; ${((q.quantity*60*w.state.rules.personFood)).toLocaleString('en-CA')} starting food required.`}),`${ids.length} existing formation(s) also assigned.`,"Exact listed reserve batches only; no unapproved reserves, new rights, food, production or troops. Actual construction and freight must be lawful."].join("\n")};
}
function status(w,o,{routes=false}={}){
 if(o.kind==="mobilize"){
  if(!o.deployment)return null;
  let rows=[],p=C.data(w),existing=by(p.operations,o.deployment.existing);if(existing)rows.push(...status(w,existing,{routes}).rows);else if(o.deployment.existing)rows.push({id:o.deployment.existing,arrived:false,detail:"Linked standing-army march removed"});
  for(const m of o.members){const c=by(o.completed,m.id),d=by(w.state.sites,m.id),q=by(o.deployment.requests,m.id),child=c&&by(p.operations,c.operation);if(child&&child.members.some(m=>m.id===c.group))rows.push(...status(w,child,{routes}).rows.map(r=>({...r,recruits:c.quantity,musterSite:m.id})));else rows.push({id:c?.group??m.id,hex:d?.hex,arrived:false,recruits:q.quantity,musterSite:m.id,detail:c?"Linked march missing":"Awaiting mobilisation and 60 days of actual food"});}
  const arrived=rows.filter(r=>r.arrived).length;return {arrived,total:rows.length,rows,network:"Muster and route supply",pendingNetwork:false,eta:null,etaDate:null};
 }
 const s=w.state,n=(L.data(w).networks??[]).find(n=>n.operation===o.id),target=o.target.type==="group"?by(s.groups,o.target.id)?.hex:o.target.id;
 const assigned=new Map((n?.assignments??[]).map(a=>[a.id,a.hex])),rows=[],contactHexes=new Set(contacts(w).map(a=>a.hex));
 for(const m of o.members){const g=by(s.groups,m.id),goal=assigned.get(m.id)??target;if(!g||g.owner!==m.owner||!goal){rows.push({id:m.id,arrived:false,detail:"Missing participant or objective"});continue}
  const arrived=!contactHexes.has(g.hex)&&(assigned.has(m.id)?g.hex===goal:C.distance(g.hex,goal)<=o.radius),entry={id:m.id,arrived,hex:g.hex,goal,detail:contactHexes.has(g.hex)?"Hostile contact — battle required":arrived?"At assigned objective (position only)":"Awaiting movement"};
  if(routes&&!arrived){const plan=C.plan(s,g,assigned.has(m.id)?{...o,kind:"assemble",target:{type:"hex",id:goal},radius:0}:o);entry.earliestMonths=Number.isSafeInteger(plan.months)?plan.months+1:null;entry.detail=plan.problem??(plan.retreat?"Retreat required":"Route available; supply and capacity can delay departure");}
  rows.push(entry);
 }
 const arrived=rows.filter(r=>r.arrived).length,remaining=rows.filter(r=>!r.arrived),eta=routes&&remaining.length&&remaining.every(r=>Number.isSafeInteger(r.earliestMonths))?Math.max(...remaining.map(r=>r.earliestMonths)):null;
 const start=s.genesis.calendarStart,monthIndex=eta===null||!start?null:start.month-1+s.turn+eta-1,etaDate=eta===null?null:monthIndex===null?`turn ${s.turn+eta-1}`:`${["January","February","March","April","May","June","July","August","September","October","November","December"][monthIndex%12]} ${start.era??"S.A."} ${start.year+Math.floor(monthIndex/12)}`;
 return {arrived,total:rows.length,rows,eta,etaDate,network:n?.activated?"Active supply network":n?"Supply construction / commissioning":o.autoNetwork||L.requiresInfrastructure(w,o)?"No approved network":"Local / route supply",pendingNetwork:!o.paused&&o.autoNetwork&&!n};
}
const NEEDS_RULING=/Attack requires an explicit hostile relationship|Objective or reinforcement army no longer exists|Hardware transport needs explicit evidence|participant missing or changed ownership|No safe retreat hex|Muster blocked:|No permitted route|Military passage denied/i;
const needsRuling=i=>NEEDS_RULING.test(i);
// An order approved from the suggestions that can no longer be carried out does not wait for a ruling, as an order given
// by hand does: the armies it stops are stood down, and the same goal is not suggested to that people again before the
// month after next. Only suggestions set "anywhere", which older saves have without "suggested".
const DROPPED_MONTHS=2; // gameplay parameter
const droppedKey=(faction,goal)=>faction+"|dropped:"+goal;
function dropSuggested(w,issues){
 const stuck=issues.filter(needsRuling),dropped=[],solved=new Set();
 for(const o of C.data(w).operations.filter(o=>!o.paused&&(o.suggested||o.anywhere)))for(const m of o.members){
  const head=o.name+" · "+m.id+": ",mine=stuck.filter(i=>i.startsWith(head));if(!mine.length)continue;
  mine.forEach(i=>solved.add(i));const last=dropped.find(d=>d.operation===o.id&&d.owner===m.owner);
  if(last)last.ids.push(m.id);else dropped.push({operation:o.id,name:o.name,owner:m.owner,ids:[m.id],goal:o.target.id,reason:mine[0].slice(head.length)})}
 if(!dropped.length)return {next:w,dropped,left:stuck,solved};
 const freed=C.release(w,dropped.flatMap(d=>d.ids));let next=freed.next;
 for(const n of L.data(next).networks??[])if(freed.changed.includes(n.operation))next=L.cancelNetwork(next,n.id);
 next=C.setAdvice(next,a=>{for(const d of dropped){const key=droppedKey(d.owner,d.goal);a.skipped=[...a.skipped.filter(x=>x.key!==key),{key,turn:w.state.turn,until:w.state.turn+DROPPED_MONTHS}].slice(-200)}});
 return {next,dropped,left:stuck.filter(i=>!solved.has(i)),solved};
}
// allowShort: the referee accepts this month's hunger, so the ration hold does not stop the month.
// Seeing the enemy one is already marching to attack, where it was attacked, is not news worth stopping for.
function expected(w,x){const at=by(w.state.groups,x.target)?.hex;return !!at&&C.data(w).operations.some(o=>!o.paused&&o.kind==="attack"&&o.target.type==="hex"&&o.target.id===at&&o.members.some(m=>by(w.state.groups,m.id)?.owner===x.observer))}
// One enemy force is one piece of news: once a side (the observer or its allies) has a report of hostile troops near
// there from the last month, seeing more of them goes into the report and does not stop the campaign again,
// unless they turn out to be far more than was known.
// before: the position in which the stop would have to be decided, without the new sightings.
const SAME_FORCE=Object.freeze({hexes:8,days:30,growth:1.5}); // gameplay parameters
function alreadySeen(before,x){
 const s=before.state,kind=(a,b)=>s.relations.find(r=>r.a===a&&r.b===b||r.a===b&&r.b===a)?.kind,at=by(s.groups,x.target)?.hex;if(!at)return false;
 const R=E.module("./reconnaissance.cjs"),known=Object.keys(before.recon?.intel??{}).filter(f=>f===x.observer||kind(f,x.observer)==="allied").flatMap(f=>R.reports(before,f).filter(q=>q.ageDays<=SAME_FORCE.days&&kind(x.observer,q.owner)==="hostile"&&C.distance(q.where.hex??q.where.estimate??q.where.near,at)<=SAME_FORCE.hexes)).map(R.sizeOf);
 return known.length>0&&R.sizeOf(x)<=Math.max(...known)*SAME_FORCE.growth;
}
// The first sighting of an enemy stops the month once. Armies of the same enemy seen later that month, no larger than
// what is already reported, are told in the report instead: at a border held by both sides they come every few days.
function toldThisMonth(w,x,ignoreHome=false){const R=E.module("./reconnaissance.cjs"),known=R.reports(w,x.observer).filter(q=>q.owner===x.owner&&q.turn===w.state.turn&&!(ignoreHome&&atHome(w,{target:q.id,observer:x.observer}))).map(R.sizeOf);return known.length>0&&R.sizeOf(x)<=Math.max(...known)*SAME_FORCE.growth}
// An enemy in its own land is where it belongs. It stops the side played only from this near one of its towns or armies,
// or when it sets out.
const AT_HOME=Object.freeze({hexes:4}); // gameplay parameter, about 50 miles
const beyond=(s,x,hex)=>![...s.sites,...s.groups].some(y=>y.owner===x.observer&&y.hex&&C.distance(y.hex,hex)<=AT_HOME.hexes);
// An enemy on the move, but still over four hexes from every town and army of the observer.
function farOff(w,x){const g=by(w.state.groups,x.target);return !!g&&beyond(w.state,x,g.hex)}
function atHome(w,x){const s=w.state,g=by(s.groups,x.target);return !!g&&s.hexes.find(h=>h.id===g.hex)?.owner===g.owner&&beyond(s,x,g.hex)}
const news=(w,before,x)=>x.first&&x.hostile&&!expected(w,x)&&!alreadySeen(before,x);
function advance(w,{passes=3,budget=120,untilDay=null,allowShort=false,trail={}}={}){
 editable(w);assert(Number.isSafeInteger(passes)&&passes>=1&&passes<=5,"Invalid preview pass limit");
 const initial=waiting(w)[0];const done=initial&&settledAt(w,initial);
 if(done)return {next:w,contact:null,settled:{hex:initial.hex,groups:initial.groups,battleId:done.id},stop:true,stopReason:`A strategic decision is required. The last battle at ${initial.hex} is over, but both sides are still there. Choose what happens next on the battle desk.`,advanced:false,commands:0,results:[],issues:[],risk:[]};
 if(initial)return {next:w,contact:initial,stop:true,stopReason:`Hostile contact at ${initial.hex}; resolve the battle before advancing`,advanced:false,commands:0,results:[],issues:[],risk:[]};
 const apart=regroup(w);let next=apart.next,results=apart.parted.map(x=>x.id+" and "+x.from+" fought as one army and are separate again."),issues=[],risk=[],stopReason=null,contact=null,attempts=0;const dropped=[];
 // Quick plans explicitly authorize lawful automated surveys. Never expand
 // an incomplete survey or automatically change diplomatic permissions.
 for(const o of C.data(next).operations.filter(o=>!o.paused&&o.autoNetwork)){
  if((L.data(next).networks??[]).some(n=>n.operation===o.id)&&L.data(next).enabled&&L.data(next).build&&L.data(next).infrastructureFirst!==false&&L.data(next).holdDeficit!==false)continue;
  const p=prepareNetwork(next,o.id);next=p.next;if(p.issue){issues.push(o.name+": "+p.issue);stopReason="An objective needs a feasible supply network; review the blocker or pause the objective.";break}results.push(o.name+": "+p.summary);
 }
 if(!stopReason)for(let i=0;i<passes;i++){
  const r=L.run(next,{budget,stopOnContact:true,untilDay,trail:attempts?null:trail});attempts++;next=r.next;results.push(...r.results);issues.push(...r.issues);risk=r.risk??[];contact=r.contact??waiting(next)[0]??null;
  if(contact){stopReason=`Hostile contact at ${contact.hex}; resolve the battle before advancing`;break;}
  // A physical supply/construction delay can resolve in a paid future month;
  // a missing authorization, target or explicit transport decision cannot.
  const d=dropSuggested(next,r.issues);
  if(d.dropped.length){next=d.next;issues=issues.filter(i=>!d.solved.has(i));dropped.push(...d.dropped);results.push(...d.dropped.map(x=>"Suggested order dropped: "+x.name+" · "+x.ids.join(", ")+": "+x.reason))}
  if(d.left.length){stopReason="A strategic decision is required; review blockers, resolve the issue or pause the affected operation.";break;}
  if(d.dropped.length){i--;continue} // the month is worked out again without those orders
  if(!r.stop||allowShort&&/^Ration deficit/.test(r.stopReason??"")){stopReason=null;break;}
  stopReason=r.stopReason??"Logistics preview stopped";
  if(!r.commands||!stopReason.startsWith("Logistics preview action limit"))break;
 }
 // P11: the month freezes on the march day a side first spots a hostile formation, so the referee
 // can choose to intercept, evade, hold or carry on before anyone moves further.
 const R=E.module("./reconnaissance.cjs");
 // A contact later in the month must not hide an earlier first sighting: cut the month at the sighting.
 if(contact&&untilDay===null){const cday=Math.max(0,...next.state.groups.filter(g=>g.hex===contact.hex).map(g=>g.clock??g.marchDays)),probe=R.month(next,S(),{untilDay:cday}),hit=probe.fresh.filter(x=>x.day<cday&&news(w,w,x)).sort((a,b)=>a.day-b.day)[0];
  if(hit){const cut=advance(w,{passes,budget,untilDay:hit.day,allowShort,trail});if(cut.spotted?.length&&!cut.contact)return cut}
  // No earlier sighting: commit the reconnaissance through the contact day (same-day sightings included).
  next={...next,recon:probe.recon}}
 if(untilDay!==null){const stopDay=contact?Math.min(untilDay,Math.max(0,...next.state.groups.filter(g=>g.hex===contact.hex).map(g=>g.clock??g.marchDays))):untilDay,m=R.month(next,S(),{untilDay:stopDay});next={...next,recon:m.recon};const seen=m.fresh.filter(x=>x.first&&x.hostile);
  return {next,commands:next.state.events.length-w.state.events.length,results,dropped,issues:[...new Set(issues)],risk,contact,stop:true,stopReason:stopReason??(seen.length?`Enemy spotted on march day ${untilDay}: `+seen.map(x=>`${x.observer} (${x.by}) saw ${x.target} of ${x.owner}`).join("; ")+". Choose to intercept, evade, hold or carry on.":null),spotted:seen,spottedDay:untilDay,advanced:false,attempts};}
 if(!stopReason&&!contact){const probe=R.month(next,S()),hit=probe.fresh.filter(x=>news(w,w,x)).sort((a,b)=>a.day-b.day)[0];
  if(hit&&hit.day<w.state.rules.monthDays){const cut=advance(w,{passes,budget,untilDay:hit.day,allowShort,trail});if(cut.spotted?.length&&!cut.contact)return cut;}}
 if(!stopReason){try{next=endMonth(next);next=land(next)??next;for(const o of C.data(next).operations.filter(o=>(o.finiteMarch||o.deployment)&&!o.paused)){const p=status(next,o);if(p.arrived===p.total){next=C.pause(next,o.id,true);results.push(o.name+": expedition completed; formations available for a new assignment.");}}}catch(e){stopReason=e.message;}}
 return {next,commands:next.state.events.length-w.state.events.length,results,dropped,issues:[...new Set(issues)],risk,contact,stop:!!stopReason,stopReason,advanced:next.state.turn>w.state.turn,attempts};
}
// Scattered and wounded troops return by themselves at a month's end, through the same journalled recovery orders the
// referee can still give by hand. The plans are made and applied within the month's end, so none is left pending to
// block a march or a merge. Wounded troops are first scattered (regrouping), then ready, as the roster requires.
const AUTO="auto-recovery-";
function recoveryPlans(w){
 const s=w.state,rule=L.recovery(w);if(!rule.auto)return [];
 const month=s.rules.monthDays,close=s.day+month,events=new Map(s.roster.events.map(e=>[e.id,e])),planned=new Map(),out=[];
 for(const p of s.roster.plans)if(p.status==="pending")planned.set(p.lotId,(planned.get(p.lotId)??0)+p.quantity);
 for(const l of s.roster.lots){
  if(!["wounded","regrouping"].includes(l.status)||!l.place)continue;
  // The journal only knows the month a battle was fought in, so that month does not count towards recovery.
  const e=events.get(l.origin),since=e?e.day+(e.kind==="advance"?0:month):0,need=l.status==="wounded"?rule.wounded-rule.scattered:rule.scattered,quantity=l.quantity-(planned.get(l.id)??0);
  if(quantity>0&&close-since>=need*month)out.push({id:AUTO+close+"-"+(out.length+1),lotId:l.id,cohortId:l.cohortId,place:l.place,quantity,to:l.status==="wounded"?"regrouping":"ready",due:close,evidence:"Gameplay recovery time: scattered "+rule.scattered+", wounded "+rule.wounded+" fed months"});
 }
 return out;
}
// Prisoners go home at the month's end once their people are at peace with whoever holds them, however that peace came
// about. Where they go: `homeward` in the engine, as for prisoners freed when the side that holds them is beaten.
function homecoming(w){
 const s=w.state,A=S(),domain=new Map(s.roster.cohorts.map(c=>[c.id,c.domain])),held=s.roster.lots.filter(l=>l.status==="captured"&&l.place&&domain.get(l.cohortId)==="personnel");if(!held.length)return [];
 const to=A.homeward(s),moves=[];
 for(const l of held){const keepers=A.captors(s,l);if(!keepers.length||keepers.some(k=>A.relation(s,l.owner,k)==="hostile"))continue;const place=to(l);if(place)moves.push({lotId:l.id,quantity:l.quantity,place})}
 return moves;
}
// Prisoners set free by the orders since the given number of events: a sentence, or nothing.
function rescuedText(w,since){
 const by=root.EVSReport?.freedBy(w.state,w.state.events.slice(since));return by?.size?root.EVSReport.freedText(by):"";
}
function releasePrisoners(w){const moves=homecoming(w);return moves.length?E.order(w,{kind:"repatriate",moves,evidence:"Their peoples are no longer at war",reason:"Prisoners return at peace"}):w}
// Armies of one people that joined for a battle (battle_guide.js) part again as soon as nothing holds them there. The
// merge order says who brought what. Each troop type's survivors, wounded and scattered alike, are shared in the
// proportion the armies brought it, so losses fall on both alike; food goes by who has to eat it. Nothing is made or
// lost, and an army with no survivors is not brought back.
const APART=["ready","regrouping","wounded","damaged","disabled"];
function muster(s,id){const g=by(s.groups,id),troops={};for(const l of s.roster.lots)if(l.place==="group:"+id&&l.owner===g.owner&&!l.package&&APART.includes(l.status))troops[l.cohortId]=(troops[l.cohortId]??0)+l.quantity;return {capacity:g.capacity,troops}}
// Merge one army into another for a battle, keeping a record of both and of the order the first was carrying out.
// A garrison that fights beside its relief is no longer shut in, so the siege is over.
function relieved(w,id,into,hex){
 const s=w.state,z=s.sieges.find(z=>z.status==="active"&&z.groups&&by(s.sites,z.site)?.hex===hex),foe=x=>s.relations.some(r=>r.kind==="hostile"&&(r.a===x&&r.b===z.attacker||r.b===x&&r.a===z.attacker));
 return z&&foe(by(s.groups,into).owner)&&z.groups.includes(id)!==z.groups.includes(into)?E.order(w,{kind:"lift-siege",siege:z.id,actor:z.attacker,reason:RELIEF}):w;
}
function joinFor(w,id,into,hex,operation=null){const next=relieved(w,id,into,hex);return E.order(next,{kind:"merge",group:id,into,reason:"Fight as one army at "+hex,joined:{group:muster(w.state,id),into:muster(w.state,into),operation}})}
// parting: these armies part even with the enemy still facing them, when a beaten relief leaves the garrison it joined.
function regroup(w,parting=null){
 let next=w;const parted=[],skip=new Set();
 for(;;){
  const s=next.state,es=s.events,back=new Map();let e=null;
  for(let i=es.length-1;i>=0&&!e;i--){const x=es[i];
   if(x.kind==="split")back.set(x.newGroup,(back.get(x.newGroup)??0)+1);
   else if(x.kind==="merge"&&back.get(x.group))back.set(x.group,back.get(x.group)-1);
   else if(x.kind==="merge"&&x.joined&&!skip.has(x.id)&&by(s.groups,x.into)&&!by(s.groups,x.group)&&(!parting||parting.includes(x.into)))e=x}
  if(!e)return {next,parted};
  skip.add(e.id);const g=by(s.groups,e.into),{group:a,into:b}=e.joined;
  if(!parting&&contacts(next).some(c=>c.hex===g.hex)||s.engagements.some(x=>x.status==="reserved"&&x.groups.includes(g.id))||!parting&&s.sieges.some(z=>z.status==="active"&&by(s.sites,z.site).hex===g.hex))continue;
  const cohorts=new Map(s.roster.cohorts.map(c=>[c.id,c])),run=new Map(),moves=[];let eats=0,all=0;
  for(const l of s.roster.lots.filter(l=>l.place==="group:"+g.id&&l.owner===g.owner&&!l.package&&APART.includes(l.status)).sort((x,y)=>x.cohortId.localeCompare(y.cohortId)||APART.indexOf(x.status)-APART.indexOf(y.status)||x.id.localeCompare(y.id))){
   const mine=a.troops[l.cohortId]??0,rest=b.troops[l.cohortId]??0,f=mine?mine/(mine+rest):0,was=run.get(l.cohortId)??0,quantity=Math.round((was+l.quantity)*f)-Math.round(was*f),ration=food(s,cohorts.get(l.cohortId));
   run.set(l.cohortId,was+l.quantity);all+=l.quantity*ration;eats+=quantity*ration;if(quantity)moves.push({lotId:l.id,quantity})}
  if(!moves.length||!eats||eats===all)continue;
  const capacity=Math.min(g.capacity,Math.max(1,Math.round(g.capacity*a.capacity/Math.max(1,a.capacity+b.capacity)))),stock=Math.max(g.stock-(g.capacity-capacity),Math.min(capacity,Math.floor(g.stock*eats/all)));
  try{next=E.order(next,{kind:"split",group:g.id,newGroup:e.group,capacity,stock,moves,...(parting?{parting:true}:{}),reason:"Separate again after fighting as one army"})}catch{continue}
  const o=e.joined.operation&&by(C.data(next).operations,e.joined.operation);if(o&&o.members.some(m=>m.id===g.id))next=C.rejoin(next,o.id,e.group);
  parted.push({id:e.group,from:g.id});
 }
}
// The relief fleet from overseas lands by itself once its date has come (owner 2026-12-23): each waiting force comes
// ashore as an army at its own landing place, or at the other one while the enemy holds the first. If the enemy
// holds both, the whole fleet attacks the more weakly held one. Null if nobody lands.
function land(w){
 const at=S().landings(w.state).ready;if(!at.length)return null;let next=w;
 for(const owner of new Set(at.map(x=>x.owner))){const mine=at.filter(x=>x.owner===owner),A=root.EVSSuggest,armed=new Set(next.state.groups.map(g=>g.owner)),handed=next.command?.advice?.factions??[];
  next=E.order(next,{kind:"landing",owner,landings:mine.map(x=>({from:x.from,at:x.at,group:x.from+"-army",...(x.assault?{assault:true}:{})})),evidence:"The fleet arrives on its opening date",reason:"Relief from overseas lands"});
  // Where every faction gives its own orders, the newcomers do too.
  if(!armed.has(owner)&&armed.size&&[...armed].every(f=>handed.includes(f)))next=A?A.hand(next,owner,true):C.setAdvice(next,a=>{a.factions.push(owner)})}
 return next;
}
// What Continue says about a landing that happened since the given number of events.
function landed(w,since){
 const e=w.state.events.slice(since).find(e=>e.kind==="landing");if(!e)return null;const hit=e.landings.find(x=>x.assault),hex=hit&&w.state.sites.find(d=>d.id===hit.at).hex;
 if(!hit)return {kind:"landing",text:"The relief from overseas has landed."};const fight=S().contacts(w.state).some(c=>c.hex===hex);
 return {kind:"landing",hex,assault:true,text:"The enemy holds every landing place of the relief from overseas, so "+(e.landings.length>1?"both fleets attack the more weakly held one together.":"its fleet attacks the most weakly held one.")+(fight?" A battle waits there.":" No enemy army stands in the way.")}}
const waitsOffshore=w=>S().landings(w.state).held.filter(x=>w.state.genesis.releaseTurn[x.owner]===w.state.turn);
const SCRAPS=100; // so many lots to spare are worth an entry in the journal
function tidied(w){return S().spareLots(w.state)>=SCRAPS?E.order(w,{kind:"tidy",reason:"Troops of one kind in one place are counted together"}):w}
// Soldiers in a settlement who belong to no army: freed prisoners who came home, above all, once they are fit again.
// (Troops an order disbanded into a town stay there.) They join an army of theirs that stands there, or form one of their own when there are enough of them.
const HOME_ARMY=100,HOME_DAYS=60,HOME="Soldiers who had come home take the field again",NEW="New soldiers take the field";
function loose(w,ready){
 const s=w.state,cs=new Map(s.roster.cohorts.map(c=>[c.id,c])),sites=new Map(s.sites.map(d=>["site:"+d.id,d])),out=new Map();
 for(const l of s.roster.lots){const d=sites.get(l.place),c=cs.get(l.cohortId);if(!d||l.owner!==d.owner||l.package||!l.quantity||ready&&!l.battleId&&!l.raised||!(ready?["ready"]:["ready","regrouping","wounded","damaged"]).includes(l.status)||c.domain==="nonfield"||c.kind==="administrative"||s.turn<(s.genesis.releaseTurn?.[d.owner]??0))continue;
  const x=out.get(d.id)??{site:d,moves:[],lots:[],men:0};x.moves.push({lotId:l.id,quantity:l.quantity});x.lots.push(l);if(["personnel","creature"].includes(c.domain))x.men+=l.quantity;out.set(d.id,x)}
 return [...out.values()].filter(x=>x.men);
}
const homeArmy=(w,x,kind,reason)=>{const daily=S().lotDemand(w.state,x.lots),capacity=daily*HOME_DAYS;return E.order(w,{kind,site:x.site.id,group:"home-army-"+(w.state.events.length+1),capacity,stock:Math.min(x.site.stock,capacity),moves:x.moves,reason})};
function homeArmies(w){
 for(const x of loose(w,true)){const s=w.state,here=s.groups.filter(g=>g.hex===x.site.hex&&S().present(s,g));if(here.some(g=>S().relation(s,g.owner,x.site.owner)==="hostile")||S().besieged(s,x.site.id))continue;
  const army=here.find(g=>g.owner===x.site.owner);if(!army&&x.men<HOME_ARMY)continue;const why=x.lots.every(l=>l.raised)?NEW:HOME;
  try{w=army?E.order(w,{kind:"transfer",from:"site:"+x.site.id,to:"group:"+army.id,moves:x.moves,reason:why}):homeArmy(w,x,"form",why)}catch{}}
 return w;
}
// With an enemy army before the town and no army of their own there, they come out, however few: otherwise the enemy could neither
// fight them nor take the town, and the month could not end.
function turnOut(w){
 for(const x of loose(w,false)){const s=w.state,here=s.groups.filter(g=>g.hex===x.site.hex&&S().present(s,g));
  if(here.some(g=>g.owner===x.site.owner)||!here.some(g=>S().relation(s,g.owner,x.site.owner)==="hostile"))continue;
  try{w=homeArmy(w,x,"garrison","The soldiers in the town come out to face the enemy")}catch{}}
 return w;
}
// An army of a side that gives its own orders, on its way somewhere else but unable to leave the enemy walls it stands
// before (its siege was lifted, say), besieges them again: suggestions leave it alone while it has orders.
function besiege(w,others){
 const s=w.state,under=new Set(C.data(w).operations.filter(o=>!o.paused).flatMap(o=>o.members.map(m=>m.id)));if(others)for(const g of s.groups)if(under.has(g.id)&&others(g.owner)&&S().present(s,g))
  for(const d of s.sites)if(d.hex===g.hex&&d.fort>0&&S().relation(s,g.owner,d.owner)==="hostile"&&!S().besieged(w.state,d.id))
   try{w=E.order(w,{kind:"siege",group:g.id,site:d.id,siege:"siege-"+(w.state.events.length+1)+"-"+d.id,reason:"Held up before enemy walls"})}catch{}
 return w;
}
function endMonth(w){
 w=tidied(homeArmies(releasePrisoners(w)));
 const close=x=>E.order(x,{kind:"end-month",reason:"Browser month preview after standing operations"}),plans=recoveryPlans(w),plain=close(w);if(!plans.length)return plain;
 // Only troops who ate this month recover, which is known once the month has been worked out.
 const fed=new Set([...plain.state.groups.map(g=>["group:"+g.id,g]),...plain.state.sites.map(d=>["site:"+d.id,d])].filter(([,x])=>x.lastSupply?.deficit===0).map(([k])=>k)),due=plans.filter(p=>fed.has(p.place));
 return due.length?close(E.order(w,{kind:"schedule",plans:due,reason:"Troops recovering by themselves"})):plain;
}
function recovering(w,place){const n={wounded:0,regrouping:0},domain=new Map(w.state.roster.cohorts.map(c=>[c.id,c.domain]));for(const l of w.state.roster.lots)if(l.place===place&&l.status in n&&domain.get(l.cohortId)==="personnel")n[l.status]+=l.quantity;return n}
// P08: one approval runs the shared calendar month after month until something needs the
// referee: an arrival, actual hostile contact, a strategic decision, a genuine blocker, no active
// orders left, or the month limit. Each month is the same audited advance a single click makes;
// the whole run is one preview the referee commits or cancels (Undo and saves are unchanged).
// An attack on a town that nobody defends takes it on arrival. A fortress must be besieged first, and the stores of a
// plain supply depot can be burnt instead, so those stay the player's choice.
function takeTown(w,o){
 if(o.kind!=="attack"||o.target.type!=="hex")return w;const s=w.state,hex=o.target.id,g=o.members.map(m=>by(s.groups,m.id)).find(g=>g?.hex===hex);if(!g)return w;
 for(const d of s.sites.filter(d=>d.hex===hex&&!d.fort&&(d.production||d.recruitCap||!d.stock)&&s.relations.some(r=>r.kind==="hostile"&&(r.a===g.owner&&r.b===d.owner||r.b===g.owner&&r.a===d.owner))))
  try{const next=E.order(w,{kind:"capture-site",group:g.id,site:d.id,evidence:"No enemy force holds "+(d.name??d.id),reason:"Attack order carried out: capture"});return o.members.every(m=>by(next.state.groups,m.id)?.hex===hex)?C.release(next,o.members.map(m=>m.id)).next:next}catch{}
 return w;
}
// idleMonth: with no orders under way, let one month pass instead of stopping at once.
// pause: asked after each month; an event it returns stops the run.
// watchFood: stop when an army goes hungry, or would before the month is out.
// told: says of an army or settlement that the player already knows it is running short, so it doesn't stop the campaign again.
// restAfter: after this many milliseconds, hand back at the next step (event "rest") so that the page can show how far the
// campaign has come. Running on from there with the carry it gives is the same as never having rested.
// ignoreHome: enemies seen in their own land, away from the side played, do not stop it either. The page asks for this; the
// trial marches of suggested orders do not, so what is suggested stays the same.
// others: says of a faction that it gives its own orders (see suggest.js). Its hunger, sightings and arrivals do not
// stop the campaign; what it wants to do about them does, through pause.
const WALLS=/^resolve battles and field contacts before month end/;
// A besieged garrison lives on what is inside, and the siege's own line counts its days of food: its hunger is no reason to stop.
function shut(s,id){const x=by(s.sites,id)??by(s.groups,id);return !!x&&(s.sieges??[]).some(z=>{const d=z.status==="active"&&by(s.sites,z.site);return d&&d.hex===x.hex&&(x.id===d.id||S().relation(s,x.owner,z.attacker)==="hostile")})}
// Armies already falling back to food on a suggested order: nothing more can be done for them on the way.
function toFood(w){return new Set(C.data(w).operations.filter(o=>!o.paused&&o.suggested&&o.hungry&&o.kind==="reinforce").flatMap(o=>o.members.map(m=>m.id)))}
function run(w,{maxMonths=12,budget=120,allowShort=false,idleMonth=false,watchFood=false,told=null,pause=null,others=null,ignoreHome=false,settled=null,warned=false,restAfter=null,carry=null}={}){
 editable(w);assert(Number.isSafeInteger(maxMonths)&&maxMonths>=1&&maxMonths<=60,"Run length must be 1-60 months");
 let cur=w,months=0,more=0,commands=0,event=null,prevMonth=carry?.prevMonth??w;const quiet=id=>!!others&&others([...cur.state.groups,...cur.state.sites].find(x=>x.id===id)?.owner);
 // A campaign saved before the fleet could land by itself: it lands now.
 const late=carry?null:land(w);if(late){cur=prevMonth=late;event=landed(late,w.state.events.length)}
 const began=Date.now(),passed=()=>!!carry?.passed||months>0,rest=()=>restAfter!==null&&Date.now()-began>=restAfter?{kind:"rest",text:"The campaign goes on."}:null;
 const passing=new Set(),sameMonth=()=>warned&&cur.state.turn===w.state.turn;const monthly=[],arrivedBefore=carry?.arrivedBefore??new Map(C.data(w).operations.filter(o=>!o.paused).map(o=>[o.id,status(w,o)?.arrived??0]));
 // Enemies still far off are no reason to stop while nothing is suggested against them (page only); the next report names them.
 const distant=xs=>!!settled&&xs.every(x=>farOff(cur,x))&&settled(cur);
 const towns=()=>{const was=cur;for(const o of C.data(cur).operations.filter(o=>!o.paused&&!o.members.every(m=>others?.(m.owner))))cur=takeTown(cur,o);return cur===was?[]:["The army took the town."]};
 while(!event){
  towns();cur=turnOut(cur);const active=C.data(cur).operations.filter(o=>!o.paused);if(!active.length&&(!idleMonth||passed())){event={kind:"idle",text:idleMonth?(w.command?.operations?.some(o=>!o.paused)?"Every order is complete.":"A month passed. No orders are under way."):"No active orders remain."};break}
  const seeking=toFood(cur),fed=id=>quiet(id)||shut(cur.state,id)||seeking.has(id),known=new Set([...cur.state.groups,...cur.state.sites].filter(g=>g.lastSupply?.deficit>0||told?.(g.id)||sameMonth()&&passing.has(g.id)).map(g=>g.id));let r=advance(cur,{budget,allowShort});
  // Those already going hungry were reported when it began; only a force newly running out stops the campaign.
  if(watchFood&&!allowShort&&!r.advanced&&!r.contact&&!r.spotted?.length&&/^Ration deficit/.test(r.stopReason??"")&&r.risk.length&&r.risk.every(x=>known.has(x.id)||fed(x.id)))r=advance(cur,{budget,allowShort:true});
  commands+=r.commands;
  monthly.push({turn:cur.state.turn,date:date(cur.state,cur.state.turn),advanced:r.advanced,results:r.results,dropped:r.dropped??[],issues:r.issues,stopReason:r.stopReason});
  const from=cur;cur=r.next;
  // Defenders who give their own orders may shut the gates of their fortress instead of fighting.
  if(r.contact&&(event=pause?.(cur,r.contact.hex)??null))break;
  if(r.contact){let cls="";try{const e=encounter(cur,r.contact.hex);cls=e.classification?` ${e.classification.label}${e.classification.system?" ("+e.classification.system+")":""}: ${e.classification.explanation}`:" Needs a referee ruling: "+e.unresolved.join("; ")+"."}catch{}event={kind:"contact",hex:r.contact.hex,groups:r.contact.groups,text:"Hostile contact at "+r.contact.hex+"."+cls+" Resolve it on the battle desk."};break}
  if(r.settled){event={kind:"contact",hex:r.settled.hex,groups:r.settled.groups,text:"The last battle at "+r.settled.hex+" is over, but both sides are still there. Choose what happens next on the battle desk."};break}
  // What only sides nobody plays have spotted stops nothing, whether or not anyone moved before it; nor does an enemy at home, or more of one told of this month.
  if(!r.advanced&&r.spotted?.length&&(r.commands||cur!==from&&more++<20)&&r.spotted.every(x=>others?.(x.observer)||others&&(ignoreHome&&atHome(cur,x)||w.state.turn===cur.state.turn&&toldThisMonth(w,x,ignoreHome)))){event=pause?.(cur)??rest();if(event)break;continue}
  if(!r.advanced&&r.spotted?.length&&(r.commands||cur!==from&&more++<20)&&distant(r.spotted.filter(x=>!others?.(x.observer)))){event=pause?.(cur)??rest();if(event)break;continue}
  if(!r.advanced&&r.spotted?.length){event={kind:"spotted",day:r.spottedDay,text:r.stopReason};break}
  // One warning a month is enough while nothing is suggested against the hunger (page only): Continue went on with it once.
  if(!r.advanced&&watchFood&&/^Ration deficit/.test(r.stopReason??"")&&sameMonth()&&r.risk.some(x=>!passing.has(x.id)&&!known.has(x.id)&&!fed(x.id))&&settled?.(cur)){r.risk.forEach(x=>passing.add(x.id));continue}
  if(!r.advanced&&watchFood&&/^Ration deficit/.test(r.stopReason??"")){event={kind:"shortage",ids:r.risk.map(x=>x.id).filter(id=>!known.has(id)&&!fed(id)),text:"Food would run out before the month ends."};break}
  // Supply for many armies can take more steps than one preview allows. What is done stands, and the month goes on from there.
  if(!r.advanced&&r.commands&&/^Logistics preview action limit/.test(r.stopReason??"")&&more++<20)continue;
  // Where that gets no further, once more with the largest allowance (Advanced, Preview size: Large).
  if(!r.advanced&&/^Logistics preview action limit/.test(r.stopReason??"")&&budget<1000){budget=1000;continue}
  // An army before enemy walls must besiege them before the month can end. A side that gives its own orders does so now.
  if(!r.advanced&&WALLS.test(r.stopReason??"")){let out=turnOut(cur);if(out===cur)out=besiege(cur,others);if(out!==cur){cur=out;continue}event=pause?.(cur)??{kind:"blocker",walls:true,text:"An army stands before an undefended enemy fortress and must besiege or take it, or march off, before the month can end."};break}
  if(!r.advanced){event={kind:/strategic decision/i.test(r.stopReason??"")?"decision":"blocker",text:r.stopReason??"The month could not advance."};break}
  months++;more=0;const won=towns();
  const gaveIn=sieges(cur).filter(x=>x.starving&&!others?.(x.siege.attacker)&&!siegeStatus(prevMonth,x.site.hex)?.starving);if(gaveIn.length){event={kind:"siege",hex:gaveIn[0].site.hex,text:"A starving garrison is ready to surrender."};break}
  // The played side's own garrison is told once, while its last month of food lasts: it can still come out and fight.
  const low=x=>!!x&&x.days!==null&&x.days<30,last=others?sieges(cur).filter(x=>low(x)&&x.quiet&&x.inside.some(g=>!others(g.owner))&&!low(siegeStatus(prevMonth,x.site.hex))):[];if(last.length){event={kind:"lastfood",hex:last[0].site.hex,text:"A besieged garrison has less than a month of food left."};break}
  // P10: a side first spotting a hostile formation may want to change orders or stance.
  const seen=spotted(prevMonth,cur),before=prevMonth;monthly.at(-1).intel=seen;prevMonth=cur;
  const f=seen.filter(x=>!others?.(x.observer)&&(ignoreHome?!atHome(cur,x)&&(news(cur,before,x)||x.hostile&&!x.first&&!expected(cur,x)&&atHome(before,x)):news(cur,before,x)));if(f.length&&!distant(f)){event={kind:"spotted",text:f.slice(0,6).map(x=>x.text).join(" ")+(f.length>6?` And ${f.length-6} more.`:"")+" Review orders and stance before continuing.",targets:f.map(x=>x.target)};break}
  const running=new Set(C.data(before).operations.filter(o=>!o.paused).map(o=>o.id)),mine=o=>!o.members.every(m=>others?.(m.owner)),ended=C.data(cur).operations.filter(o=>o.paused&&running.has(o.id));
  const done=ended.length&&!ended.some(mine)?[]:r.results.filter(x=>/expedition completed/.test(x));
  const arrived=C.data(cur).operations.filter(o=>!o.paused).map(o=>({o,p:status(cur,o)})).filter(({o,p})=>p&&p.arrived===p.total&&p.total>0&&(arrivedBefore.get(o.id)??0)<p.total);
  // Armies that have carried out a suggested order, and for which nothing more is suggested, are no reason to stop (settled: page only).
  const came=[...ended,...arrived.map(({o})=>o)].filter(mine),content=()=>!won.length&&came.length>0&&came.every(o=>o.suggested)&&!!settled?.(cur);
  if((done.length||won.length||arrived.some(({o})=>mine(o)))&&!content()){event={kind:"arrival",text:[...done,...won,...arrived.map(({o})=>o.name+": all formations at objective.")].join(" ")};break}
  for(const o of C.data(cur).operations.filter(o=>!o.paused))arrivedBefore.set(o.id,status(cur,o)?.arrived??0);
  const starved=watchFood&&!allowShort?cur.state.groups.filter(g=>g.lastSupply?.deficit>0&&!known.has(g.id)&&!fed(g.id)):[];if(starved.length){event={kind:"shortage",ids:starved.map(g=>g.id),text:"Went short of food: "+starved.slice(0,5).map(g=>g.id).join(", ")+(starved.length>5?` and ${starved.length-5} more`:"")+"."};break}
  event=landed(cur,before.state.events.length);if(event)break;
  {const h=homeless(cur,before,others);cur=h.next;if(h.stop){event={kind:"townless",text:h.text.join(" ")};break}}
  if(waitsOffshore(cur).length){event={kind:"landing",text:"The relief from overseas cannot land: the enemy holds every landing place. It waits offshore and lands as soon as one is free."};break}
  // A faction handed over to suggested orders has something new to propose.
  if(pause){event=pause(cur);if(event)break}
  if(months>=maxMonths){event={kind:"limit",text:"Ran "+months+" month(s) without an arrival, contact or blocker."};break}
  event=rest();
 }
 return {next:cur,months,commands,event,monthly,contact:event.kind==="contact"?{hex:event.hex,groups:event.groups}:null,from:date(w.state,w.state.turn),to:date(cur.state,cur.state.turn),...(event.kind==="rest"?{carry:{prevMonth,arrivedBefore,passed:passed()}}:{})};
}
// P11 responses to a sighting. Each acts only on what the formation's own side knows (its report on
// the target) and only through ordinary orders, so movement, time and food are the real ones.
//  intercept: attack the spotted formation (pursuit follows it each march day while it is reported);
//  evade: withdraw to the reachable own or allied hex up to 6 hexes away that is farthest from where
//         the enemy was last reported; hold: stop and stand (defensive); carry on: change nothing.
function respond(w,{group,target,choice}){
 editable(w);const R=E.module("./reconnaissance.cjs"),s=w.state,g=by(s.groups,group);assert(g,"Choose one of your formations");
 assert(["intercept","evade","hold"].includes(choice),"Choose intercept, evade or hold");
 const report=R.reports(w,g.owner).find(x=>x.id===target);if(choice!=="hold")assert(report,g.owner+" has no report on "+target);
 if(choice==="intercept")assert(report.ageDays<=R.POLICY.refreshDays,"The report on "+target+" is "+report.ageDays+" days old; spot it again before intercepting");
 let next=w;const ops=C.data(w).operations.filter(o=>!o.paused&&o.kind!=="mobilize"&&o.members.some(m=>m.id===group));
 for(const o of ops){assert(o.members.length===1,group+" marches with others in "+o.name+"; split it off first");next=C.pause(next,o.id,true)}
 const known=report?.where.hex??report?.where.estimate??report?.where.near;
 if(choice==="hold"){next=R.posture(next,group,{stance:"defensive"});return {next,summary:`${group} holds at ${g.hex} (defensive)${ops.length?"; paused "+ops.map(o=>o.name).join(", "):""}.`}}
 if(choice==="intercept"){next=C.add(next,{name:"Intercept "+target,kind:"attack",ids:[group],target:{type:"group",id:target},radius:0,autoLoad:true});next=R.posture(next,group,{stance:null});return {next,summary:`${group} moves to intercept ${target} (last reported ${report.where.hex?"at "+known:"around "+known}); offensive stance.`}}
 const SS=S(),near=C.distance(g.hex,known),cands=[];
 for(const h of s.hexes){const d=C.distance(g.hex,h.id);if(d<1||d>6||s.rules.terrainCost[h.terrain]==null||!h.owner||h.owner!==g.owner&&(s.relations.find(r=>r.a===g.owner&&r.b===h.owner||r.b===g.owner&&r.a===h.owner)?.kind??"neutral")!=="allied")continue;
  const away=C.distance(h.id,known);if(away>near)cands.push({id:h.id,away,d})}
 cands.sort((a,b)=>b.away-a.away||a.d-b.d||a.id.localeCompare(b.id));let best=null;
 for(const c of cands.slice(0,40)){let path=null;try{path=SS.route(s,g.owner,g.hex,c.id)}catch{}if(path){best=c;break}}
 assert(best,"No reachable own or allied hex leads away from "+target);
 next=C.add(next,{name:"Evade "+target,kind:"withdraw",ids:[group],target:{type:"hex",id:best.id},radius:0,autoLoad:true});next=R.posture(next,group,{stance:null});
 return {next,summary:`${group} withdraws to ${best.id}, ${best.away} hexes from where ${target} was last reported; evasive stance.`};
}
// P12: classify a hostile contact with the approved stance/awareness matrix. Each side's awareness
// is whether its faction holds a report on an opposing formation there no older than 7 days, after
// the final reconnaissance checks up to the day they met; each side's stance is its formations'
// stance (P10). Mixed stances or partial awareness on one side are left to the referee, never guessed.
function encounter(w,hex){
 const R=E.module("./reconnaissance.cjs"),X=E.module("./encounter_matrix.cjs"),s=w.state,here=s.groups.filter(g=>g.hex===hex&&S().present(s,g)).sort((a,b)=>a.id.localeCompare(b.id));
 const rel=(a,b)=>a===b?"allied":s.relations.find(r=>r.a===a&&r.b===b||r.a===b&&r.b===a)?.kind??"neutral";
 assert(here.length>=2,"No hostile contact at "+hex);let pair=null;for(const g of here){const o=here.find(x=>rel(g.owner,x.owner)==="hostile");if(o){pair=[g,o];break}}assert(pair,"No hostile contact at "+hex);const first=pair[0].owner,enemy=pair[1];
 // Who fights on which side: the two enemies who met, then everyone at war with somebody on one side and with nobody on the
 // other, nor allied to somebody they would have to fight. A people at war with both sides needs a ruling; others look on.
 const placed=new Map([[first,0],[enemy.owner,1]]),stands=(o,k,kind)=>[...placed].some(([x,side])=>side===k&&rel(o,x)===kind);
 for(let more=true;more;){more=false;for(const {owner:o} of here)if(!placed.has(o)){const k=[0,1].find(k=>stands(o,1-k,"hostile")&&!stands(o,k,"hostile")&&!stands(o,1-k,"allied"));if(k!==undefined){placed.set(o,k);more=true}}}
 const sideOf=g=>placed.get(g.owner)??null;
 const day=Math.max(...here.map(g=>g.clock??g.marchDays)),now=s.turn*s.rules.monthDays+day,m=R.month(w,S(),{untilDay:day}),view={...w,recon:m.recon};
 const sides=[0,1].map(k=>{const gs=here.filter(g=>sideOf(g)===k),others=here.filter(g=>sideOf(g)===1-k),owners=[...new Set(gs.map(g=>g.owner))];
  const stances=gs.map(g=>({id:g.id,...R.stance(view,g.id)})),known=others.map(o=>({id:o.id,report:owners.map(f=>view.recon.intel?.[f]?.[o.id]).filter(Boolean).sort((a,b)=>b.abs-a.abs)[0]??null}));
  const fresh=known.filter(x=>x.report&&now-x.report.abs<=R.POLICY.refreshDays),people=gs.reduce((n,g)=>n+R.profile(s,g,new Map(s.roster.cohorts.map(c=>[c.id,c]))).people,0);
  return {side:k,owners,groups:gs.map(g=>g.id),people,stances,stance:new Set(stances.map(x=>x.stance)).size===1?stances[0].stance:null,aware:fresh.length===others.length&&others.length>0?true:fresh.length?null:false,known}});
 const odd=here.filter(g=>sideOf(g)===null),mixed=odd.filter(g=>[0,1].every(k=>stands(g.owner,k,"hostile"))).map(g=>g.id),neutral=odd.filter(g=>!mixed.includes(g.id)).map(g=>g.id),unresolved=[];
 for(const x of sides){if(x.stance===null)unresolved.push(`Side ${x.side} (${x.owners.join(", ")}) has mixed stances: ${x.stances.map(y=>y.id+" "+y.stance).join(", ")}`);if(x.aware===null)unresolved.push(`Side ${x.side} has current reports on only some of the opposing formations`)}
 if(mixed.length)unresolved.push("Formations hostile to both sides are present: "+mixed.join(", "));
 const result=unresolved.length?null:X.classify(sides.map(x=>({stance:x.stance,aware:x.aware})));
 // What a ruling is about: everyone present in the hex and the relations among their factions.
 const owners=[...new Set(here.map(g=>g.owner))].sort(),context=JSON.stringify({groups:here.map(g=>g.id),relations:owners.flatMap((a,i)=>owners.slice(i+1).map(b=>a+"|"+b+"|"+rel(a,b)))});
 return {hex,turn:s.turn,day,sides,neutral,mixed,context,classification:result,unresolved,recon:m.recon,
  recommended:result?(result.system==="BC"?"SBG":result.system):null};
}
function encounterSummary(e){
 const side=x=>`side ${x.side} ${x.owners.join("/")} (${x.groups.join(", ")}; ${x.people.toLocaleString("en-CA")} people): ${x.stance??"mixed stances"}, ${x.aware===true?"aware":x.aware===false?"unaware":"partly aware"}`;
 return [`Encounter at ${e.hex} on march day ${e.day}: `+(e.classification?e.classification.label+(e.classification.system?" ("+e.classification.system+")":""):"needs a referee ruling"),...e.sides.map(side),e.classification?e.classification.explanation:e.unresolved.join(". ")].join("\n");
}
// Record the encounter (with an optional referee override and reason). A No battle result also steps
// the side that avoids battle (the referee's choice, else the evasive side, else side 1) back to the nearest safe adjacent hex
// and pauses its orders, so the two do not walk straight back into each other.
// A side that slips away with nobody fit to fight does not get away whole: the strongest enemy army takes prisoners.
function overrun(w,groups,others){
 const s=w.state,SS=S(),n=id=>SS.fighters(s,by(s.groups,id)),owner=id=>by(s.groups,id).owner,foe=(a,b)=>s.relations.some(r=>r.kind==="hostile"&&(r.a===owner(a)&&r.b===owner(b)||r.b===owner(a)&&r.a===owner(b)));
 if(groups.some(n))return w;
 const catchers=others.filter(n).sort((a,b)=>n(b)-n(a)||a.localeCompare(b)),caught=new Map();
 for(const id of groups){const to=catchers.find(x=>foe(id,x));if(to)caught.set(to,[...(caught.get(to)??[]),id])}
 for(const [to,ids] of caught)w=E.order(w,{kind:"overrun",groups:ids,to,evidence:"Caught with nobody fit to fight",reason:"Caught with nobody fit to fight"});
 return w;
}
function settleEncounter(w,hex,{override=null,reason="",back:chosen=null}={}){
 editable(w);const X=E.module("./encounter_matrix.cjs"),e=encounter(w,hex);
 if(override){assert(X.CLASSES[override.id??e.classification?.id]&&(override.system===undefined||override.system===null||X.SYSTEMS[override.system])&&(override.rearguardSide===undefined||[0,1].includes(override.rearguardSide)),"Unknown class, system or rearguard side");assert(typeof reason==="string"&&reason.trim().length>=3,"Give a reason for the override")}
 assert(e.classification||override,"This encounter needs a referee ruling: "+e.unresolved.join("; "));
 const id=override?.id??e.classification.id,system=override?.system!==undefined?override.system:id===e.classification?.id?e.recommended:X.CLASSES[id].system;
 const record={hex,turn:e.turn,day:e.day,context:e.context,eventIndex:w.state.events.length,sides:e.sides.map(x=>({owners:x.owners,groups:x.groups,stance:x.stance,aware:x.aware,people:x.people})),matrix:e.classification?{table:e.classification.table,rowSide:e.classification.rowSide,id:e.classification.id}:null,class:id,system,...(override?{override:{...override},reason:reason.trim()}:{}),resolution:id==="no-battle"?"separated":"battle"};
 let next={...w,recon:{...e.recon,encounters:[...(e.recon.encounters??[]),record]}},moved=[];
 if(id==="no-battle"){
  const back=e.sides[chosen]??e.sides.find(x=>x.stance==="evasive")??e.sides[1];
  next=overrun(next,back.groups,e.sides.find(x=>x!==back).groups);
  next=fallBack(next,back.groups,gid=>"No battle at "+hex+" (P12): "+gid+" steps back",moved);
 }
 return {next,record,summary:encounterSummary(e)+"\n"+(override?`Referee override: ${X.CLASSES[id].label}${system?" with "+system:""}. Reason: ${reason.trim()}`:`Recorded: ${X.CLASSES[id].label}${system?", "+system:""}.`)+(moved.length?"\nNo battle: "+moved.join("; ")+" (orders paused).":"")};
}
// P13: battle brief from a generated encounter. Participants are the formations in the contact hex on
// each side; allied formations within reach are listed as possible reinforcements with arrival days but
// are never auto-involved. The guided request commits every ready troop lot of the participants;
// special assets, held lots and any request failure are listed as exceptions for the referee.
const OBJECTIVES=Object.freeze({
 "pitched-battle":["Both sides: hold the field at the end of the battle; the holder keeps the hex."],
 "meeting-engagement":["Both sides: vanguards meet; win the field before the main bodies arrive."],
 "deep-envelopment":["Aware side: destroy or capture the surprised army.","Surprised side: break out and preserve the army."],
 "envelopment":["Aware side: encircle and defeat the surprised army.","Surprised side: break out and preserve the army."],
 "ambush":["Ambushing side: inflict maximum loss before the enemy forms.","Ambushed side: form up, then hold or withdraw."],
 "rearguard-action":["Pursuing side: break the rearguard before the main body escapes.","Withdrawing side: hold with the rearguard so the main body gets away."],
 "rearguard-envelopment":["Aware side: cut off the unaware rearguard.","Rearguard: escape to rejoin the main body."],
 "skirmish":["Offensive vanguard: scout or harass.","Evasive rearguard: screen the withdrawal."]
});
// Heroes, trolls, beasts, mûmakil and engines for a tabletop battle. wanted: ["side|cohortId", quantity] pairs. Each
// is added only when the engine accepts it with its crew; whatever it refuses is returned with the reason.
const specialRows=()=>new Map(E.module("./evs_tactical_manifest.cjs").catalog(E.context().ledger).map(r=>[r.id,r]));
const fights=r=>!!r?.modes.includes("encounter")&&!r.includedInOrdinary&&r.kind!=="broodling";
// Cohort ids of the special troops that can take a place in a tabletop battle.
function fieldable(w){const rows=specialRows();return new Map(w.state.roster.cohorts.filter(c=>c.stockId&&!c.roleStockId&&c.kind!=="ordinary"&&fights(rows.get(c.stockId))).map(c=>[c.id,rows.get(c.stockId)]))}
function specialPackages(w,sys,hex,sides,picks,wanted,muster){
 const ctx=E.context(),rows=specialRows(),can=fieldable(w),cohorts=new Map(w.state.roster.cohorts.map(c=>[c.id,c])),left=new Map(wanted),used=new Map(),out=[],skipped=[],todo=[];
 for(const x of sides)for(const g of x.groups){const here=w.state.roster.lots.filter(l=>l.place==="group:"+g.id&&l.status==="ready"&&l.quantity>0);
  for(const l of here){const r=can.get(l.cohortId),key=x.side+"|"+l.cohortId,n=Math.min(l.quantity,left.get(key)??0);if(r&&n){left.set(key,left.get(key)-n);todo.push({side:x.side,here,l,r,n})}}}
 // Catapults come first, because each needs a troll of its own.
 todo.sort((a,b)=>!!b.r.requiresTroll-!!a.r.requiresTroll);
 for(const {side,here,l,r,n:ask} of todo){let n=Math.min(ask,l.quantity-(used.get(l.id)??0));if(n<1)continue;const c=cohorts.get(l.cohortId),name=root.EVSMapModel?.troopName?root.EVSMapModel.troopName(c):c.id;
  const parts=[],take=(what,n,fit)=>{const got=[];for(const y of [...here].sort((a,b)=>b.quantity-a.quantity)){if(n<1)break;const z=cohorts.get(y.cohortId);if(!fit(rows.get(z.stockId)??{},z))continue;const q=Math.min(n,y.quantity-(used.get(y.id)??0));if(q>0){got.push({lotId:y.id,quantity:q});n-=q}}if(n>0)throw Error("not enough "+what+" here");parts.push(...got);return got};
  const ofCrew=y=>y.kind==="crew"&&y.faction===r.faction&&(r.kind==="mumak"?y.profile==="mumcrew":y.profile===r.profile&&y.sourceRow===r.sourceRow);
  // Only as many as the crews and trolls fit for work here can serve; the rest stay out.
  const spare=fit=>here.reduce((k,y)=>{const z=cohorts.get(y.cohortId);return k+(fit(rows.get(z.stockId)??{},z)?y.quantity-(used.get(y.id)??0):0)},0),isTroll=y=>y.kind==="giant"&&y.profile==="troll";
  const served=Math.min(r.crewPer?Math.floor(spare(ofCrew)/r.crewPer):Infinity,r.requiresTroll?spare(isTroll):Infinity);
  if(served<n){skipped.push({cohort:c.id,name,quantity:n-served,reason:"not enough "+(r.crewPer&&Math.floor(spare(ofCrew)/r.crewPer)===served?"crew":"trolls")+" here"});n=served;if(!n)continue}
  try{const p={id:"asset-"+(out.length+1),primary:{lotId:l.id,quantity:n,side},evidence:"Referee confirmed the crews and teams present at "+hex};
   if(r.crewPer)p.crewParts=take("crew",n*r.crewPer,ofCrew);
   if(r.requiresTroll)p.trollParts=take("trolls",n,isTroll);
   if(r.kind==="marauder")p.riderParts=take("riders",n*3,y=>y.kind==="marauderCrew");
   if(r.kind==="chariot"){const [d]=take("draught horses",n*2,(y,z)=>z.kind==="draft");assert(d.quantity===n*2,"draught horses are split");p.draft=d;p.horsesPerVehicle=2}
   ctx.C.tabletopRequest(w,ctx.ledger,sys,"check",hex,picks,[...out,p],muster);out.push(p);for(const y of [p.primary,...parts])used.set(y.lotId,(used.get(y.lotId)??0)+y.quantity)}
  catch(e){skipped.push({cohort:c.id,name,quantity:n,reason:e.message})}}
 return {packages:out,skipped};
}
// Lost Battles is played on one small board: a counter stands for more men in a big battle, so that both armies fit.
// Of the scales that give the larger side 16 to 24 counters (gameplay parameters), the one that leaves the fewest men
// off the board is used, the smaller scale if equal. Steps of 0.4 keep the numbers round: 100 veteran, 200
// ordinary or 400 levy foot at a time. A battle that fits at the game's own scale keeps it.
const BOARD=Object.freeze({most:24,least:16,step:.4,largest:64,few:6,crowd:48});
// Too uneven for one scale to suit both: the biggest scale that still leaves the smaller side enough counters to lose a
// few, or, when the larger side would then be too many to handle, the biggest scale the game allows.
function lopsided(make,best,top){
 const n=r=>[0,1].map(k=>r.manifest.config.units.filter(u=>u.side===k).length),need=Math.min(BOARD.few,...n(best));let widest=null;
 for(let k=top;k>=3;k--){let next;try{next=make(Math.round(k*BOARD.step*10)/10)}catch(x){if(/LB minimum/.test(x.message))continue;throw x}
  widest??=next;if(Math.min(...n(next))>=need)return Math.max(...n(next))>BOARD.crowd?widest:next}return best;
}
// Running water through a hex, from the archived river lines, and open water beside it: what the board's ground is made of.
let waterMemo=null;const GWATHLO=new Set,GREAT=new Set;
// Where the great rivers are barriers (trial), they are rivers on the board too, whatever the old map calls them.
function water(hex,s=null){
 if(!waterMemo){waterMemo=new Map();const greats=E.module("./great_rivers.cjs").NAMES,near=Math.sqrt(3)/2,SQ=Math.sqrt(3);
  for(const [name,kind,pts] of JSON.parse(E.context().source("v63a_recovered_hydrography.json")).rivers){const what=/^River/.test(kind)?"river":kind==="Stream"?"stream":null;if(!what)continue;
   for(let i=1;i<pts.length;i++){const [ax,ay]=pts[i-1],[bx,by2]=pts[i],dx=bx-ax,dy=by2-ay,len=dx*dx+dy*dy||1;
    for(let q=Math.floor(Math.min(ax,bx)/1.5-1);q<=Math.ceil(Math.max(ax,bx)/1.5+1);q++)for(let r=Math.floor(Math.min(ay,by2)/SQ-q/2-1);r<=Math.ceil(Math.max(ay,by2)/SQ-q/2+1);r++){
     const x=1.5*q,y=SQ*(r+q/2),t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/len)),d=Math.hypot(ax+t*dx-x,ay+t*dy-y),key=q+","+r;if(d>=near)continue;if(name==="Gwathló")GWATHLO.add(key);if(greats.includes(name))GREAT.add(key);if(waterMemo.get(key)!=="river")waterMemo.set(key,what)}}}}
 return s?.rivers&&GREAT.has(hex)?"river":waterMemo.get(hex)??null;
}
// The referee order that makes the great rivers barriers (trial): the steps that cross them, from the map's own lines.
function riverOrder(w){const R=E.module("./great_rivers.cjs"),g=w.state.genesis;return {kind:"great-rivers",policy:R.POLICY,enabled:true,edges:R.crossings(JSON.parse(E.context().source("v63a_recovered_hydrography.json")).rivers,g.hexes,g.sites.filter(d=>d.fort>0||d.production>0).map(d=>d.hex))}}
// The same for food by boat (trial): the ways between the ports, from the map's own sea and rivers.
function rationOrder(){return {kind:"short-rations",policy:E.module("./short_rations.cjs").POLICY,enabled:true}}
function boatOrder(w){const B=E.module("./boats.cjs"),g=w.state.genesis;return {kind:"food-by-boat",policy:B.POLICY,enabled:true,ways:B.ways(JSON.parse(E.context().source("v63a_recovered_hydrography.json")).rivers,g.hexes,g.sites.filter(d=>d.fort>0||d.production>0))}}
const ground=(w,hex)=>({terrain:by(w.state.hexes,hex)?.terrain??"open",water:water(hex,w.state)});
// The campaign facts a Lost Battles scenario is made from (battle_scenario.cjs turns them into the board).
// In a sally the besiegers stand and the garrison comes at them, with its fortress behind it.
function battleScenario(w,hex,sides,specials,field){
 const s=w.state,h=by(s.hexes,hex),site=s.sites.filter(d=>d.hex===hex).sort((a,b)=>(b.fort??0)-(a.fort??0)).find(d=>sides.some(x=>x.owners.includes(d.owner)))??null,holder=site?sides.find(x=>x.owners.includes(site.owner)).side:null,cohorts=new Map(s.roster.cohorts.map(c=>[c.id,c]));
 const lots=[],names={},left=specials&&new Map(specials),apart=[],can=fieldable(w);
 for(const x of sides){const at=new Map(x.groups.map(g=>["group:"+g.id,g.id])),here=s.roster.lots.filter(l=>at.has(l.place)&&l.status==="ready"&&l.quantity>0&&!l.package).map(l=>({l,c:cohorts.get(l.cohortId)})).filter(({c})=>c.kind!=="ordinary"&&!c.roleStockId&&(can.has(c.id)||["crew","draft"].includes(c.kind)));
  for(const id of new Set(here.map(y=>y.c.id))){const mine=here.filter(y=>y.c.id===id),n=new Map();for(const {l} of mine)n.set(l.place,(n.get(l.place)??0)+l.quantity);
   // One source fights from one army, the one with the most of it.
   const home=[...n].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0][0],key=x.side+"|"+id;let want=left&&can.has(id)?left.get(key)??0:Infinity;names[id]=root.EVSMapModel?.troopName?root.EVSMapModel.troopName(mine[0].c):id;
   for(const {l} of mine){if(l.place!==home){if(can.has(id)&&want>0)apart.push({side:x.side,stockId:mine[0].c.stockId,name:names[id],quantity:l.quantity,reason:"same source as another army's"});continue}const q=Math.min(want,l.quantity);if(q>0){lots.push({lotId:l.id,quantity:q,side:x.side});want-=q}}}}
 const beside=by2=>s.hexes.some(o=>o.terrain==="water"&&C.distance(o.id,hex)===by2),tired=x=>{const all=sum(x.groups,g=>sum(g.troops,t=>t.quantity)),hurt=sum(x.groups.filter(g=>g.shortage>0||by(s.groups,g.id).hungry>0),g=>sum(g.troops,t=>t.quantity));return hurt*2>all};
 return {apart,scenario:{names,lots,ground:{terrain:h?.terrain??"open",water:water(hex,s),coast:beside(1)},holder:holder!==null&&sallying(w,hex)?1-holder:holder,walls:!!site?.fort,seed:hex+"|"+s.turn,sides:sides.map(x=>({aware:x.aware,stance:x.stance,tired:tired(x),camp:holder===x.side?site.fort?"fortifiedCamp":"camp":null})),...field}};
}
// What a War of the Ring scenario is chosen from: the same facts the Lost Battles board is made of.
// The Gwathló: one side of the campaign's war there against the other (lb/starts.cjs).
function onGwathlo(w,hex,sides){
 water(hex);const lords=E.module("./starts.cjs").of(w.state)?.gwathlo;if(!lords||!GWATHLO.has(hex)||sides.length!==2)return false;
 const with_=(x,who)=>x.owners.some(o=>who.some(l=>o===l||S().relation(w.state,o,l)==="allied")),dark=sides.filter(x=>with_(x,lords[0]));
 return dark.length===1&&with_(sides.find(x=>x!==dark[0]),lords[1]);
}
// Places whose ground the rulebook describes for a later battle.
const PLACES=[["isen","80,30",1],["moria","92,10",0],["lorien","100,4",2]];
const placeOf=(w,hex)=>PLACES.find(([id,at,near])=>root.EVSCommand.distance(hex,at)<=near&&(id!=="lorien"||ground(w,hex).terrain==="forest"))?.[0]??null;
function fieldFacts(w,hex,b){
 const {scenario:x}=battleScenario(w,hex,b.sides,null,null),c=E.module("./battle_scenario.cjs").conditions(x);
 return {cls:b.encounter?.id??null,sallying:sallying(w,hex),walls:x.walls,holder:x.holder,town:w.state.sites.some(d=>d.hex===hex&&(d.fort||d.production>0)),terrain:x.ground.terrain,water:x.ground.water,defender:c.defender,surprised:c.surprised,gwathlo:onGwathlo(w,hex,b.sides),place:placeOf(w,hex)};
}
function boardRequest(w,ctx,id,hex,picks,muster,scenario=null){
 const best=boardScale(w,ctx,id,hex,picks,muster);if(!scenario)return best;const a=best.manifest.ordinaryAllocation;
 return ctx.C.ordinaryRequest(w,ctx.ledger,"LB",id,hex,picks,{M:a.M,rounding:a.rounding,muster,scenario});
}
function boardScale(w,ctx,id,hex,picks,muster){
 const make=M=>ctx.C.ordinaryRequest(w,ctx.ledger,"LB",id,hex,picks,{M,rounding:M>1?"nearest":"strict",muster}),most=r=>Math.max(...[0,1].map(k=>r.manifest.config.units.filter(u=>u.side===k).length));
 const share=r=>{const a=r.manifest.ordinaryAllocation;return Math.min(...[0,1].map(k=>{const rows=a.audit.filter(x=>x.side===k),all=rows.reduce((n,x)=>n+x.committed,0);return 1-rows.reduce((n,x)=>n+x.unrepresented,0)/all}))};
 let best=make(1),n=most(best);if(n<=BOARD.most)return best;
 for(let k=Math.max(3,Math.floor(n/BOARD.most/BOARD.step*.8)),fits=false,top=0;k*BOARD.step<=BOARD.largest;k++){
  const M=Math.round(k*BOARD.step*10)/10;let next;try{next=make(M)}catch(x){if(/LB minimum/.test(x.message)){if(!fits)best=lopsided(make,best,k);break}throw x}
  const m=most(next);if(m>BOARD.most){if(!fits)best=next;continue}if(m<BOARD.least&&fits)break;
  const s=share(next);if(!fits||s>top+1e-9){best=next;top=s;fits=true}if(m<BOARD.least)break}
 return best;
}
// Hunger and losses can take horses and leave their riders. Riders with no ready horse in their army stay out.
function seated(s,cohorts,picks){
 const lots=new Map(s.roster.lots.map(l=>[l.id,l])),horses=new Map,stay=[],out=[],key=(l,c)=>l.place+"|"+l.owner+"|"+c.profile,types=new Set;
 for(const l of s.roster.lots){const c=cohorts.get(l.cohortId);if(c?.kind!=="pairedMount")continue;const k=key(l,c);types.add(c.faction+"|"+c.profile);horses.set(k,(horses.get(k)??0)+(l.status==="ready"?l.quantity:0))}
 for(const p of picks){const l=lots.get(p.lotId),c=cohorts.get(l.cohortId);if(c.domain!=="personnel"||!types.has(c.faction+"|"+c.profile)){out.push(p);continue}
  const k=key(l,c),n=Math.min(p.quantity,horses.get(k)??0);horses.set(k,(horses.get(k)??0)-n);if(n)out.push({...p,quantity:n});if(n<p.quantity)stay.push({group:l.place.slice(6),quantity:p.quantity-n})}
 return {picks:out,stay};
}
function brief(w,hex,{system=null,id=null,reach=4,muster=false,request:wantRequest=true,detachments=null,picks:designated=null,rearguardSide=null,specials=null,field=null}={}){
 // One kind of engine or beast can stand in several lots of an army; ask for the sum.
 if(specials)specials=[...specials.reduce((a,[k,n])=>a.set(k,(a.get(k)??0)+n),new Map())];
 const e=encounter(w,hex),s=w.state,X=E.module("./encounter_matrix.cjs"),ctx=E.context(),cohorts=new Map(s.roster.cohorts.map(c=>[c.id,c])),M=root.EVSMapModel;
 // The referee's recorded ruling for this contact (with any override) is authoritative over the matrix.
 // A ruling only stands while the same formations are present under the same relations; any change needs a fresh one.
 const ids=new Set(e.sides.flatMap(x=>x.groups)),rec=[...(e.recon.encounters??[])].reverse().find(r=>r.hex===hex&&r.turn===s.turn&&(r.context===e.context&&rulingUnbroken(s,r)))??null;
 const cls=rec?rec.class:e.classification?.id??null,sys=system??(rec?rec.system??(X.CLASSES[cls]?.system==="BC"?"SBG":X.CLASSES[cls]?.system):null)??e.recommended??"SBG",exceptions=rec?[]:[...e.unresolved];
 if(rec?.override)exceptions.push(`Referee ruling recorded: ${X.CLASSES[cls].label}${rec.system?" with "+rec.system:""} (${rec.reason})`);
 const lotsOf=g=>s.roster.lots.filter(l=>l.place==="group:"+g.id&&l.quantity>0).map(l=>({l,c:cohorts.get(l.cohortId)}));
 const commit=c=>c.kind==="ordinary"&&!c.roleStockId||sys!=="LB"&&!!c.roleStockId;
 const describe=g=>{const lots=lotsOf(g),demand=S().demand(s,g),stance=E.module("./reconnaissance.cjs").stance({...w,recon:e.recon},g.id);
  const name=x=>M?.troopName?M.troopName(x.c):x.c.profile??x.c.code??x.c.id;
  return {id:g.id,owner:g.owner,marchDays:g.marchDays,foodDays:demand?Math.floor(g.stock/demand):null,shortage:g.shortage??0,stance:stance.stance,stanceSource:stance.source,
   commanders:lots.filter(x=>["hero","magic"].includes(x.c.kind)&&x.l.status==="ready").map(x=>name(x)+(x.l.quantity>1?" × "+x.l.quantity:"")),
   troops:lots.filter(x=>x.l.status==="ready"&&commit(x.c)).map(x=>({lot:x.l.id,name:name(x),quantity:x.l.quantity})),
   heroes:lots.filter(x=>x.l.status==="ready"&&x.c.kind==="hero").map(x=>({cohort:x.c.id,lot:x.l.id,name:name(x),kind:x.c.kind,quantity:x.l.quantity})),
   special:lots.filter(x=>x.l.status==="ready"&&!commit(x.c)&&!["hero","magic"].includes(x.c.kind)).map(x=>({cohort:x.c.id,lot:x.l.id,name:name(x),kind:x.c.kind,quantity:x.l.quantity})),
   held:lots.filter(x=>x.l.status!=="ready").map(x=>({lot:x.l.id,name:name(x),status:x.l.status,people:x.c.domain==="personnel",quantity:x.l.quantity}))}};
 const sides=e.sides.map(x=>({side:x.side,owners:x.owners,stance:x.stance,aware:x.aware,people:x.people,groups:x.groups.map(id=>describe(by(s.groups,id)))}));
 const sideOfOwner=o=>e.sides.find(x=>x.owners.includes(o))?.side??e.sides.find(x=>{const r=s.relations.find(r=>(r.a===o&&x.owners.includes(r.b))||(r.b===o&&x.owners.includes(r.a)));return r&&r.kind==="allied"})?.side??null;
 const here=new Set(e.sides.flatMap(x=>x.groups)),near=s.groups.filter(g=>!here.has(g.id)&&S().present(s,g)&&C.distance(g.hex,hex)<=reach);
 const reinforcements=[],nonparticipants=[];
 for(const g of near.sort((a,b)=>C.distance(a.hex,hex)-C.distance(b.hex,hex)||a.id.localeCompare(b.id))){const side=sideOfOwner(g.owner),d=C.distance(g.hex,hex);
  if(side===null){nonparticipants.push({id:g.id,owner:g.owner,hex:g.hex,distance:d});continue}
  let p=null;try{p=C.plan(s,g,{kind:"attack",target:{type:"hex",id:hex},radius:0,autoLoad:true})}catch(x){p={problem:x.message}}
  reinforcements.push({id:g.id,owner:g.owner,side,hex:g.hex,distance:d,days:p?.problem&&!Number.isFinite(p?.days)?null:p?.days??null,note:p?.problem??null})}
 // Garrison facts: ready military lots held at the site (not in a formation) and stood-down reserves.
 const site=s.sites.filter(d=>d.hex===hex).map(d=>{const ls=s.roster.lots.filter(l=>l.place==="site:"+d.id&&l.quantity>0).map(l=>({l,c:cohorts.get(l.cohortId)}));const nm=x=>M?.troopName?M.troopName(x.c):x.c.profile??x.c.code??x.c.id;
  const troops=ls.filter(x=>x.l.status==="ready"&&!x.l.package&&x.c?.domain==="personnel").map(x=>({lot:x.l.id,name:nm(x),quantity:x.l.quantity})),reserves=ls.filter(x=>x.l.package).map(x=>({lot:x.l.id,name:nm(x),status:x.l.status,quantity:x.l.quantity}));
  return {id:d.id,owner:d.owner,stock:d.stock,capacity:d.capacity,fort:d.fort??0,siege:s.sieges?.find(z=>z.site===d.id&&z.status==="active")?.id??null,ready:troops.reduce((n,t)=>n+t.quantity,0),troops,reserves}});
 for(const d of site){if(d.ready)exceptions.push(`${d.id}: ${d.ready} ready defenders at the site are not in a formation and are not reserved; form them into a garrison (Garrison order) if they fight, or reserve without them`);if(d.reserves.length)exceptions.push(`${d.id}: ${d.reserves.reduce((n,r)=>n+r.quantity,0)} stood-down reserves stay out of the battle`)}
 const h=s.hexes.find(x=>x.id===hex);
 for(const x of sides)for(const g of x.groups){if(g.shortage>0)exceptions.push(`${g.id} is short of food (${g.shortage} ration-days)`);if(g.foodDays!==null&&g.foodDays<3)exceptions.push(`${g.id} has ${g.foodDays} day(s) of food`);
  const mounts=g.special.filter(y=>y.kind==="pairedMount"),other=g.special.filter(y=>y.kind!=="pairedMount");
  if(mounts.length)exceptions.push(muster?`${g.id}: paired mounts are committed with their riders (cavalry muster confirmed)`:`${g.id}: ${mounts.reduce((n,y)=>n+y.quantity,0)} paired mounts are committed only with their riders once you confirm the cavalry muster`);
  if(other.length)exceptions.push(`${g.id}: ${other.length} special asset line(s) not auto-committed (${other.slice(0,3).map(y=>y.name).join(", ")}${other.length>3?", …":""}); add them under Special assets if they fight`);
  if(g.held.length)exceptions.push(`${g.id}: ${g.held.reduce((n,y)=>n+y.quantity,0)} troops not ready (${[...new Set(g.held.map(y=>y.status))].join(", ")}); held back`)}
 if(nonparticipants.length)exceptions.push("Formations nearby that are on neither side: "+nonparticipants.map(x=>x.id+" ("+x.owner+")").join(", "));
 // Restricted classes commit only detachments: vanguards (meeting engagement, skirmish), the evasive
 // rearguard (rearguard action) or the unaware rearguard (rearguard envelopment). No invented split.
 // Rearguard classes need exactly one rearguard side; when stances/awareness don't identify it (e.g. after an
 // override), the referee names it (rearguardSide, or override.rearguardSide when recording the ruling).
 const rgSide=rearguardSide??rec?.override?.rearguardSide??null,rgCands=cls==="rearguard-action"?e.sides.filter(x=>x.stance==="evasive"):cls==="rearguard-envelopment"?e.sides.filter(x=>x.aware===false):[];
 if(rgSide!==null)assert([0,1].includes(rgSide),"Rearguard side must be 0 or 1");
 const rgAmbiguous=["rearguard-action","rearguard-envelopment"].includes(cls)&&rgSide===null&&rgCands.length!==1;
 const restricted=cls==="meeting-engagement"||cls==="skirmish"?[0,1]:["rearguard-action","rearguard-envelopment"].includes(cls)?(rgSide!==null?[rgSide]:rgCands.length===1?[rgCands[0].side]:[]):[];
 if(rgAmbiguous)exceptions.push(`${X.CLASSES[cls].label}: the stances and awareness do not show which side is the rearguard; name it (rearguard side 0 or 1) before anything is reserved.`);
 // A third party hostile to both sides needs a referee ruling (a recorded encounter) before any automatic request.
 const thirdHold=!rec&&e.mixed?.length>0;if(thirdHold)exceptions.push("A formation hostile to both sides is in the hex ("+e.mixed.join(", ")+"); record a referee ruling on the sides before reserving.");
 if(designated)assert(Array.isArray(designated)&&designated.length&&designated.every(p=>[0,1].includes(p?.side)&&sides[p.side].groups.some(g=>g.troops.some(t=>t.lot===p.lotId&&Number.isSafeInteger(p.quantity)&&p.quantity>0&&p.quantity<=t.quantity))),"Designated troops must be ready troops of that side in this battle");
 if(detachments)assert(Array.isArray(detachments)&&detachments.every(d=>sides.some(x=>x.groups.some(g=>g.id===d))),"Detachments must be formations in this battle");
 // With no horse or warg left in any army here there is no muster to confirm: riders without a mount simply stay out.
 if(!muster&&!sides.some(x=>x.groups.some(g=>g.special.some(y=>y.kind==="pairedMount")))){const code=new Map(s.roster.lots.map(l=>[l.id,cohorts.get(l.cohortId)?.code??""]));muster=sides.some(x=>x.groups.some(g=>g.troops.some(t=>["HC","LC","CA"].includes(code.get(t.lot).slice(1)))))}
 let request=null,assets=null,scene=null;const unhorsed=[];
 const seat=picks=>{const fit=seated(s,cohorts,picks);for(const x of fit.stay){const at=unhorsed.find(y=>y.group===x.group);if(at)at.quantity+=x.quantity;else unhorsed.push({...x})}return fit.picks};
 if(!wantRequest){if(muster)seat(sides.flatMap(x=>x.groups.flatMap(g=>g.troops.map(t=>({side:x.side,lotId:t.lot,quantity:t.quantity})))))}
 else{if(cls!=="no-battle"&&restricted.length&&!detachments&&!designated)exceptions.push(`${X.CLASSES[cls].label}: only ${X.CLASSES[cls].participants} fight. Designate the ${restricted.map(k=>"side "+k).join(" and ")} detachment(s): select their troops in the advanced request (formations cannot split while in contact), or name formations that arrived separately as detachments. Main bodies stay out of the battle.`);
 if(cls!=="no-battle"&&sides.every(x=>x.groups.some(g=>g.troops.length&&(!restricted.includes(x.side)||!detachments||detachments.includes(g.id))))){
  let picks=designated??sides.flatMap(x=>x.groups.filter(g=>!restricted.includes(x.side)||!detachments||detachments.includes(g.id)).flatMap(g=>g.troops.map(t=>({side:x.side,lotId:t.lot,quantity:t.quantity})))),bid=id??"battle-"+(s.engagements.length+1);
  if(muster)picks=seat(picks);
  for(const x of unhorsed)exceptions.push(`${x.group}: ${x.quantity} riders have no ready mount and stay out`);
  try{if(sys==="LB"){const x=battleScenario(w,hex,sides,specials,field);request=boardRequest(w,ctx,bid,hex,picks,muster,x.scenario);scene={...request.scene.scene,roles:request.scene.roles};assets={packages:[],skipped:[...request.scene.skipped,...x.apart]}}else request=ctx.C.tabletopRequest(w,ctx.ledger,sys,bid,hex,picks,(assets=specials?specialPackages(w,sys,hex,sides,picks,specials,muster):null)?.packages??[],muster);if(muster||assets?.packages.length||scene?.roles.length)request={...request,musterEvidence:`Referee confirmed actual paired mounts with their riders at ${hex} on campaign day ${s.day} (guided battle brief)`}}
  catch(x){exceptions.push("Automatic roster request failed: "+x.message+(/one source|same source|merge/.test(x.message)?" (two armies on one side share a troop source; merge them first or use the advanced request)":""))}
 }else if(cls==="no-battle")exceptions.push("No battle: record the encounter and step back instead of reserving a battle");
 else exceptions.push(restricted.length&&detachments?"A designated detachment list leaves a side with no ready troops":"A side has no ready troops to commit");
 // Undesignated restricted class: the whole-army request above only surfaces other blockers; nothing is reserved.
 if(restricted.length&&!detachments&&!designated||rgAmbiguous||thirdHold)request=null}
 return {hex,turn:s.turn,day:e.day,date:date(s,s.turn),terrain:h?.terrain??null,hexOwner:h?.owner??null,encounter:cls?{id:cls,label:X.CLASSES[cls].label,table:rec?.matrix?.table??e.classification?.table??null,explanation:rec?.override?"Referee override: "+rec.reason:e.classification?.explanation??"",participants:X.CLASSES[cls].participants,surprised:e.classification?.surprised??null,...(rec?{recorded:true,override:!!rec.override}:{})}:null,
  system:sys,recommended:e.recommended,objectives:cls?OBJECTIVES[cls]??[]:[],objectivesNote:"Objectives are gameplay parameters for the tabletop game, not historical claims.",
  sides,restricted,rearguardSide:rgSide,detachments,designated,reinforcements,nonparticipants,garrison:site,exceptions,assets,unhorsed,request,scene};
}
// Battle context for setup packets (P14 polish): encounter, objectives, side notes, reinforcements.
function packetContext(b){
 return {terrain:b.terrain,date:b.date+", march day "+b.day,encounter:b.encounter?b.encounter.label+" ("+b.encounter.participants+")":"Referee ruling",objectives:b.objectives,objectivesNote:b.objectivesNote,
  sideNotes:b.sides.map(x=>`${x.stance??"mixed stances"}, ${x.aware===true?"aware of the enemy":x.aware===false?"unaware of the enemy (surprised)":"partly aware"}; ${x.groups.map(g=>g.id+(g.commanders.length?" led by "+g.commanders.join(", "):"")+", "+(g.foodDays===null?"no ration demand":g.foodDays+" days of food")).join("; ")}`),
  reinforcements:b.reinforcements.map(r=>({side:r.side,id:r.id,owner:r.owner,days:r.days,note:r.note}))};
}
function briefText(b){
 const L=[`Battle brief: ${b.hex}, ${b.date}, march day ${b.day}`,`Terrain: ${b.terrain??"unknown"}${b.hexOwner?"; ground held by "+b.hexOwner:""}`,
  b.encounter?`Encounter: ${b.encounter.label} (${b.encounter.participants}). ${b.encounter.explanation}`:"Encounter: needs a referee ruling",`Ruleset: ${b.system}${b.recommended&&b.recommended!==b.system?" (recommended "+b.recommended+")":""}`];
 for(const x of b.sides){L.push("",`Side ${x.side}: ${x.owners.join(" + ")}, ${x.people.toLocaleString("en-CA")} people, ${x.stance??"mixed stances"}, ${x.aware===true?"aware of the enemy":x.aware===false?"unaware of the enemy":"partly aware"}`);
  for(const g of x.groups){L.push(`  ${g.id}: march day ${g.marchDays}, ${g.foodDays===null?"no ration demand":g.foodDays+" days of food"}${g.shortage?", SHORT "+g.shortage:""}; stance ${g.stance} (${g.stanceSource})`);
   if(g.commanders.length)L.push("    Commanders: "+g.commanders.join(", "));
   L.push("    Troops: "+(g.troops.map(t=>t.name+" "+t.quantity.toLocaleString("en-CA")).join("; ")||"none ready"))}}
 if(b.objectives.length)L.push("","Objectives ("+b.objectivesNote+"):",...b.objectives.map(o=>"  "+o));
 if(b.garrison.length)L.push("","Garrison/depot here: "+b.garrison.map(d=>d.id+" ("+d.owner+", "+d.stock.toLocaleString("en-CA")+" food)").join("; "));
 L.push("","Possible reinforcements (not committed): "+(b.reinforcements.length?"":"none within reach"),...b.reinforcements.map(r=>`  side ${r.side}: ${r.id} (${r.owner}) at ${r.hex}, ${r.distance} hex(es), ${r.days!=null?"about "+r.days+" day(s) to arrive":"cannot arrive: "+(r.note??"no route")}`));
 if(b.exceptions.length)L.push("","Review before reserving:",...b.exceptions.map(x=>"  - "+x));
 L.push("",b.request?"Ready to reserve: "+b.request.manifest.components.length+" roster component(s) from "+b.sides.reduce((n,x)=>n+x.groups.length,0)+" formation(s).":"No automatic reservation available.");
 return L.join("\n");
}
// New or improved reconnaissance reports between two workspaces (P10).
function spotted(a,b){
 const R=E.module("./reconnaissance.cjs"),out=[],s=b.state;if(!b.recon)return out;
 for(const [f,known] of Object.entries(b.recon.intel)){for(const [id,x] of Object.entries(known)){const old=a.recon?.intel?.[f]?.[id];if(old&&old.abs===x.abs)continue;
  const kind=s.relations.find(r=>r.a===f&&r.b===x.owner||r.a===x.owner&&r.b===f)?.kind??"neutral",where=x.where.hex?"at "+x.where.hex:"within "+x.where.within+" hexes of "+x.where.near;
  out.push({observer:f,target:id,owner:x.owner,level:x.level,size:x.size,first:!old,hostile:kind==="hostile",text:`${f} spotted ${x.level>=2?x.name:"a formation"} of ${x.owner} (${R.LEVELS[x.level]}, ${x.size} people) ${where}.`})}}
 return out.sort((p,q)=>Number(q.hostile)-Number(p.hostile)||p.observer.localeCompare(q.observer)||p.target.localeCompare(q.target));
}
function runSummary(w,r,{done=false}={}){
 const head={spotted:"Enemy spotted",arrival:"Arrival",contact:"Hostile contact",decision:"Decision needed",blocker:"Stopped by a blocker",idle:done?"Orders":"Nothing left to run",shortage:"Food shortage",suggestion:"Suggested orders",limit:"Month limit reached"}[r.event.kind];
 const lines=[done||/^Enemy spotted/.test(r.event.text)?r.event.text:`${head}: ${r.event.text}`,done?(r.months?`${r.from} to ${r.to}.`:`Still ${r.to}.`):`Ran ${r.months} month(s), ${r.from} to ${r.to}; ${r.commands} strategic order(s).`];
 for(const m of r.monthly){const moves=m.results.filter(x=>/Marched|Reached|expedition completed|Suggested order dropped|Established|Shared calendar/.test(x));if(done&&!moves.length&&m.advanced)continue;if(!done||moves.length)lines.push("",`${m.date}${m.advanced?"":done?"":" (not completed)"}:`,...moves.slice(0,8),...(moves.length>8?[`… ${moves.length-8} more`]:[]));if(!m.advanced&&m.stopReason&&!done)lines.push("Stopped: "+m.stopReason,...m.issues.slice(-6));const hostile=(m.intel??[]).filter(x=>x.hostile);if(hostile.length)lines.push(...hostile.slice(0,5).map(x=>"Intelligence: "+x.text),...(hostile.length>5?[`… ${hostile.length-5} more hostile report(s) in Intelligence`]:[]))}
 for(const o of C.data(r.next).operations.filter(o=>!o.paused)){const p=status(r.next,o);if(p)lines.push(`${o.name}: ${p.arrived}/${p.total} formations at objective`)}
 if(!done)lines.push("","Commit to accept every month of this run, or cancel to discard it."+(r.contact?" Committing opens the battle desk.":""));
 return lines.join("\n");
}
function summary(w,r){
 const lines=[r.advanced?`Advance to turn ${r.next.state.turn}`:r.stopReason??"Campaign preview",`${r.commands} strategic order(s)${r.attempts?` in ${r.attempts} planner pass(es)`:''}.`];
 for(const o of C.data(r.next).operations.filter(o=>!o.paused)){const p=status(r.next,o);if(p)lines.push(`${o.name}: ${p.arrived}/${p.total} formations at objective`);}
 const add=(title,items,limit)=>{if(!items.length)return;lines.push("",title,...items.slice(0,limit));if(items.length>limit)lines.push(`… ${items.length-limit} further entries; inspect detailed campaign records.`)};
 add("Executed / planned",r.results??[],20);add("Blockers",r.issues??[],12);add("Projected ration shortages",(r.risk??[]).map(a=>`${a.id}: ${a.gap} food missing`),12);
 if(r.stopReason?.startsWith("Logistics preview action limit")&&r.commands)lines.push("This is a partial batch, not a calendar advance. Commit it, then preview again. Choose Large in Preview size before the next preview to reduce approvals (longer calculations).");
 {const seen=spotted(w,r.next).filter(x=>x.hostile);if(seen.length)lines.push("","Intelligence (hostile formations)",...seen.slice(0,8).map(x=>x.text),...(seen.length>8?[`… ${seen.length-8} more; open Intelligence.`]:[]))}
 if(r.contact)lines.push("Commit to open the battle desk. No additional automated operations or month advance after contact.");
 if(r.advanced)lines.push("",root.EVSOrders.summarize(w,r.next));return lines.join("\n");
}
function date(s,turn){const a=s.genesis.calendarStart;if(!a)return `turn ${turn}`;const i=a.month-1+turn;return `${["January","February","March","April","May","June","July","August","September","October","November","December"][i%12]} ${a.era??"S.A."} ${a.year+Math.floor(i/12)}`;}
function partedElsewhere(w,met,id){
 for(const back of [undefined,0,1])try{
  let next=settleEncounter(w,met.hex,{override:{id:"no-battle"},reason:"Forecast: a battle elsewhere",...(back===undefined?{}:{back})}).next;
  for(const o of C.data(next).operations.filter(o=>o.id!==id&&!o.paused&&o.members.some(m=>met.groups.includes(m.id))))next=C.pause(next,o.id,true);
  // Whoever is left before enemy walls besieges them, as the month's end asks.
  for(const d of next.state.sites.filter(d=>d.hex===met.hex&&!next.state.sieges.some(z=>z.site===d.id&&z.status==="active"))){const g=next.state.groups.find(g=>g.hex===d.hex&&S().present(next.state,g)&&S().relation(next.state,g.owner,d.owner)==="hostile");
   if(g&&d.fort>0)next=E.order(next,{kind:"siege",group:g.id,site:d.id,siege:"siege-"+(next.state.events.length+1),reason:"Forecast: a siege elsewhere"})}
  return next}catch{}
 return null;
}
// Forecast with exactly the same physical orders as a real campaign advance.
// Never return the simulated workspace as the proposed commit. Time/batch
// bounds are uncertainty, not evidence that an objective is impossible.
function forecast(w,id,{budget=120,months=12,maxPreviews=48,maxMs=30000}={}){
 editable(w);const initial=w.state,o=by(C.data(w).operations,id);assert(o&&!o.paused&&(o.kind!=="mobilize"||o.deployment),"Choose an active movement or reserve expedition operation");
 let cur=w,previews=0,reason=null,outcome="limit",last=null,construction=[],freight=0,marches=0,elsewhere=0;const arrival=new Map(),start=Date.now(),initialSites=new Set(initial.sites.map(d=>d.id));
 // Armies that would go hungry with or without this order do not count against it; the order must feed its own
 // armies and may not take food from anyone who would otherwise be fed.
 let base=null,stuck=false;const already=new Set(),mine=new Set(o.members.map(m=>m.id));
 function hungryAnyway(){
  base??=C.pause(w,id,true);
  while(!stuck&&base.state.turn<=cur.state.turn&&Date.now()-start<maxMs){const r=advance(base,{budget,allowShort:true});for(const x of r.risk)already.add(x.id);const met=r.contact??r.settled,calm=met&&partedElsewhere(r.next,met,id);if(calm){base=calm;continue}stuck=r.next===base||!!r.contact||!r.advanced&&!r.spotted?.length;base=r.next}
  return last.risk.length>0&&last.risk.every(x=>!mine.has(x.id)&&already.has(x.id))
 }
 function observe(){const p=status(cur,by(C.data(cur).operations,id));for(const r of p.rows){if(r.arrived&&!arrival.has(r.id))arrival.set(r.id,date(cur.state,cur.state.turn));if(!r.arrived)arrival.delete(r.id);}return p;}
 const complete=p=>p.arrived===p.total&&!p.pendingNetwork&&(!L.requiresInfrastructure(cur,o)||p.network==="Active supply network");
 let p=observe();if(complete(p)){outcome="arrived";reason="Already at objective";}
 else while(cur.state.turn-initial.turn<months&&previews<maxPreviews&&Date.now()-start<maxMs){
  const prev=cur;last=advance(cur,{budget});previews++;if(!last.advanced&&!last.contact&&/^Ration deficit/.test(last.stopReason??"")&&hungryAnyway()){last=advance(cur,{budget,allowShort:true});previews++}
  // A suggested order that would be dropped has no arrival to forecast.
  const lost=last.dropped?.find(d=>d.operation===id);if(lost){outcome="blocked";reason="The order would be dropped: "+lost.reason;break;}
  cur=last.next;
  for(const e of cur.state.events.slice(prev.state.events.length)){if(e.kind==="freight")freight++;if(e.kind==="march")marches++;}
  for(const d of cur.state.sites)if(!initialSites.has(d.id)){initialSites.add(d.id);construction.push({hex:d.hex,owner:d.owner,date:date(initial,prev.state.turn)});}
  // A battle elsewhere, between others, says nothing about this march. In the forecast alone they part without fighting.
  const met=last.contact??last.settled;
  if(met&&!o.members.some(m=>by(cur.state.groups,m.id)?.hex===met.hex)){const calm=partedElsewhere(cur,met,id);if(calm){cur=calm;elsewhere++;continue}}
  if(last.contact){outcome=o.kind==="attack"&&o.members.some(m=>by(cur.state.groups,m.id)?.hex===last.contact.hex)?"contact":"blocked";reason=last.stopReason;break;}
  if(last.spotted?.length&&!last.contact)continue; // a sighting pauses play for a decision; the forecast assumes no change of orders
  if(last.advanced){p=observe();if(complete(p)){outcome="arrived";break;}}
  if(last.stop&&!(last.commands&&last.stopReason?.startsWith("Logistics preview action limit"))){outcome="blocked";reason=last.stopReason+(/strategic decision/i.test(last.stopReason)&&last.issues?.length?" "+(last.issues.find(i=>NEEDS_RULING.test(i))??last.issues[0]):"");break;}
  if(cur===prev){outcome="blocked";reason="The planner made no further progress.";break;}
 }
 if(outcome==="limit")reason=`Forecast limit reached (${months} months, ${maxPreviews} previews or ${Math.round(maxMs/1000)} seconds). No verified arrival date.`;
 if(reason?.includes("or disable the explicit ration hold"))reason="Projected ration shortages remain under protected supply rules; the plan would strand forces.";
 const paidMonths=cur.state.turn-initial.turn,rows=status(cur,by(C.data(cur).operations,id)).rows.map(r=>{const g=by(cur.state.groups,r.id);return {...r,name:g?.name??r.id,paidArrival:arrival.get(r.id)??null,rationDays:g?Math.floor(g.stock/Math.max(1,S().demand(cur.state,g))):null}}),mobilized=by(C.data(cur).operations,id)?.completed??[];
 const timeline=marchTimeline(initial,cur.state),md=initial.rules.monthDays;
 for(const r of rows){const x=timeline.get(r.id);if(!x)continue;r.departure=date(initial,x.departTurn);r.departureDay=x.departDay;if(r.paidArrival){r.arrivalTurn=x.lastTurn;r.arrivalDay=x.lastDay;r.arrivalDate=date(initial,x.lastTurn);r.elapsedDays=(x.lastTurn-initial.turn)*md+x.lastDay}}
 const uncertainties=["Assumes no new orders, diplomacy changes or battles beyond those simulated; battle outcomes are not predicted.","Freight and construction are resolved month by month; march days within a month follow the shared calendar."];
 if(elsewhere)uncertainties.push("Battles between other armies on the way were left out of the calculation.");
 if(outcome==="limit")uncertainties.unshift("The forecast stopped at its limit before every formation arrived.");
 const supplyPlan=outcome==="blocked"||outcome==="limit"?whatItTakes(initial,o):null;
 return {outcome,reason,paidMonths,date:date(cur.state,cur.state.turn),rows,construction,freight,marches,previews,mobilized,issues:last?.issues??[],risk:last?.risk??[],uncertainties,supplyPlan};
}
// Per formation: the month and march day it first moves and the month and march day of its last
// step, read from the simulated journal (P07). Days count from the start of each month.
function marchTimeline(initial,s){
 const out=new Map(),pos=new Map(initial.groups.map(g=>[g.id,g.hex]));
 for(const e of s.events.slice(initial.events.length)){if(e.kind==="form"){const d=by(s.sites,e.site);if(d)pos.set(e.group,d.hex);continue}if(e.kind!=="march"&&e.kind!=="retreat")continue;const steps=e.kind==="march"?e.traversed??[]:[e.to];if(!steps.length)continue;
  let x=out.get(e.group);if(!x){x={departTurn:e.turn,departDay:null,lastTurn:e.turn,lastDay:0,day:new Map()};out.set(e.group,x)}
  if(!pos.has(e.group))continue;let at=pos.get(e.group),d=x.day.get(e.turn)??0;if(x.departDay===null)x.departDay=d;for(const h of steps){d+=S().edge(s,at,h);at=h}x.day.set(e.turn,d);pos.set(e.group,at);x.lastTurn=e.turn;x.lastDay=d}
 return out;
}
// When the real simulation cannot confirm arrival, the P05 planner says what supply work would
// make it possible: relays, builders, construction SP and the earliest departure and arrival.
function whatItTakes(s,o){
 if(o?.target?.type!=="hex")return null;const SS=E.module("./supply_schedule.cjs"),groups=o.members.map(m=>by(s.groups,m.id)).filter(Boolean);if(!groups.length)return null;
 const byOrigin=new Map();for(const g of groups){const k=g.owner+"|"+g.hex;byOrigin.set(k,[...(byOrigin.get(k)??[]),g])}
 try{return SS.planMany(s,[...byOrigin.values()].map(gs=>({actor:gs[0].owner,from:gs[0].hex,to:o.target.id,groups:gs.map(g=>g.id)}))).map(p=>{const l=p.lines.find(x=>x.route===p.best);
  return {actor:p.actor,from:p.from,groups:p.groups,feasible:!!l,departureMonth:l?.departure.protected??null,arrivalMonth:l?.arrival.protected??null,relays:l?l.stops.filter(x=>!x.existing).map(x=>({hex:x.hex,builder:x.builder?.builder??null,capacity:x.capacity,costSP:x.costSP,stockedMonth:x.commissionedMonth})):[],constructionSP:l?.constructionSP??0,blockers:l?[]:[...p.blockers.map(b=>b.text),...p.lines.flatMap(x=>x.problems.map(q=>x.route+": "+q.text))].slice(0,4)}})}
 catch(e){return [{error:e.message}]}
}
function forecastSummary(f){
 const lines=[f.outcome==="arrived"?`Projected arrival: by ${f.date} (${f.paidMonths} paid campaign month(s)).`:f.outcome==="contact"?`Projected first hostile contact: ${f.date} (${f.paidMonths} completed month(s)); battle outcome and final arrival unknown.`:`No confirmed arrival forecast: ${f.reason}`,`Simulated construction: ${f.construction.length} new depot(s); ${f.freight} freight order(s); ${f.marches} march order(s).`,...f.construction.slice(0,16).map(d=>`Build ${d.owner} depot at ${d.hex} in ${d.date}.`),...(f.construction.length>16?[`${f.construction.length-16} additional depots.`]:[]),...f.rows.map(r=>r.musterSite&&r.rationDays===null?`${r.musterSite}: ${r.recruits} recruits awaiting mobilisation (${r.detail}).`:`${r.name} (${r.id}): ${r.paidArrival?(r.arrivalDate?"departs "+r.departure+" (march day "+r.departureDay+"), arrives "+r.arrivalDate+" on march day "+r.arrivalDay+", "+r.elapsedDays+" days in all":"at objective by "+r.paidArrival):"last projected position "+(r.hex??"unknown")}; ${r.rationDays??"?"} carried ration-days.`)];
 if(f.mobilized?.length)lines.push("Simulated mobilisation: "+f.mobilized.map(c=>`${c.id}: ${c.quantity} ordinary foot into ${c.group}`).join("; "));
 if(f.outcome==="blocked"||f.outcome==="limit"){lines.push(...f.risk.slice(0,8).map(r=>`${r.id}: ${r.gap} food missing.`),...f.issues.slice(-12));
  for(const p of f.supplyPlan??[]){if(p.error){lines.push("Supply plan unavailable: "+p.error);continue}
   lines.push(p.feasible?`What it would take (${p.actor} from ${p.from}): ${p.relays.length?p.relays.length+" relay depot(s) ("+p.constructionSP.toLocaleString("en-US")+" SP): "+p.relays.map(r=>r.hex+" built by "+r.builder+", stocked in month "+r.stockedMonth).join("; ")+". ":"no new depots. "}Earliest protected departure in month ${p.departureMonth}, arrival in month ${p.arrivalMonth} (months from now).`:`No supplied line found for ${p.actor} from ${p.from}: ${p.blockers.join(" ")}`)}
  lines.push("No orders committed. Change the destination or selected formations, or review supply and diplomacy. A forecast failure does not prove no alternative route exists.");}
 else lines.push("Forecast assumes no new orders or battle changes. Commit authorizes the plan only; construction, freight and movement occur in subsequent campaign advances.");
 if(f.uncertainties?.length)lines.push("Uncertainties: "+f.uncertainties.join(" "));
 return lines.join("\n");
}
// M2: one confirmation recalls stood-down reserve packages (several depots, P03 rules unchanged:
// eligibility month, 60-day carry, whole mixed packages) and marches them with the chosen armies.
function recallMarch(w,{scope,ids=[],packages=null,target,radius=0,kind="march",transportEvidence}){
 editable(w);const owners=new Set(scopeFactions(w,scope).factions),list=packages??reserves(w).filter(p=>owners.has(p.owner)&&p.canRecall).map(p=>p.id);
 if(!list.length)return {issue:"No stood-down reserve package in this command can be recalled now (see each depot's reserve list for the reason)."};
 let next=w;const groups=[];for(const id of list){const p=(w.state.packages??[]).find(x=>x.id===id);assert(p&&owners.has(p.owner),"Package "+id+" is not in this command");const r=recall(next,{package:id});next=r.next;groups.push(r.group)}
 const d=draft(next,{scope,ids:[...ids,...groups],target,radius,kind:kind==="recall-march"?"march":kind,transportEvidence});if(d.issue)return d;
 return {...d,recalled:groups,summary:"Recalled "+list.length+" reserve package(s) into "+groups.join(", ")+".\n"+(d.summary??"")};
}
function previewObjective(w,args,options){const d=args.kind==="mobilize-march"?draftExpedition(w,args):args.kind==="recall-march"?recallMarch(w,args):draft(w,args);if(d.issue)return {...d,canCommit:false};const f=forecast(d.next,d.id,options);return {...d,forecast:f,canCommit:f.outcome==="arrived"||f.outcome==="contact",summary:d.summary+"\n\n"+forecastSummary(f)};}
// P03 (owner-approved 2026-12-20): stand-down, recall and allied aid. Every quote is a real preview of the
// engine order on the current save (nothing is committed); legality stays in the strategic engine.
const P03_POLICY="p03-owner-2026-12-20";
function food(s,c){return c.domain==="personnel"?s.rules.personFood:c.domain==="creature"?s.rules.creatureFood:s.rules.hardwareFood}
function operationsUsing(w,group){return C.data(w).operations.filter(o=>!o.paused&&o.kind!=="mobilize"&&o.members.some(m=>m.id===group))}
function tryOrder(w,e){try{return {next:E.order(w,e),error:null}}catch(x){return {next:null,error:x.message}}}
function standDownOrder(w,{group,site,package:pkg,moves,returnSP}){const s=w.state,g=by(s.groups,group);site=site??s.sites.find(d=>d.hex===g?.hex&&d.owner===g?.owner)?.id;return {kind:"demobilize",policy:P03_POLICY,group,site,package:pkg??"reserve-"+group+"-t"+s.turn,...(moves?.length?{moves}:{}),...(returnSP!==undefined&&returnSP!==null?{returnSP}:{}),reason:"Stand down "+group+" into reserve (P03)"}}
function standDownQuote(w,args){
 const s=w.state,g=by(s.groups,args.group);assert(g,"Choose an army");const e=standDownOrder(w,args),d=by(s.sites,e.site),cs=new Map(s.roster.cohorts.map(c=>[c.id,c]));
 const ops=operationsUsing(w,g.id),r=ops.length?{next:null,error:"Remove or pause "+ops.map(o=>o.name).join(", ")+" first: the army is assigned to an active operation"}:tryOrder(w,e);
 const lots=s.roster.lots.filter(l=>l.place==="group:"+g.id),chosen=e.moves?e.moves.map(m=>({l:lots.find(l=>l.id===m.lotId),q:m.quantity})).filter(x=>x.l):lots.map(l=>({l,q:l.quantity}));
 const n=dom=>sum(chosen.filter(x=>cs.get(x.l.cohortId).domain===dom),x=>x.q),month=s.rules.monthDays;
 const after=r.next?.state,returned=after?by(after.sites,e.site).stock-d.stock:null;
 return {order:e,canCommit:!!r.next,issue:r.error,group:g.id,site:d?.id??null,siteName:d?.name??d?.id??null,package:e.package,carriedSP:g.stock,depotRoomSP:d?d.capacity-d.stock:0,returnSP:returned,personnel:n("personnel"),creatures:n("creature"),hardware:n("hardware"),
  reliefPerMonthSP:(n("personnel")*s.rules.personFood+n("hardware")*s.rules.hardwareFood)*month,animalUpkeepPerMonthSP:n("creature")*s.rules.creatureFood*month,eligibleTurn:s.turn+1,eligibleDate:date(s,s.turn+1),full:!e.moves}
}
function standDown(w,args){editable(w);const q=standDownQuote(w,args);assert(q.canCommit,q.issue??"Stand-down not possible");return {next:E.order(w,q.order),quote:q}}
function reserves(w,owner=null){
 const s=w.state,cs=new Map(s.roster.cohorts.map(c=>[c.id,c]));
 return (s.packages??[]).filter(p=>p.status==="reserve"&&(!owner||p.owner===owner)).map(p=>{
  const d=by(s.sites,p.site),tagged=s.roster.lots.filter(l=>l.package===p.id),fit=l=>l.place==="site:"+p.site&&l.owner===p.owner&&l.custodian===p.owner&&l.status===(cs.get(l.cohortId).domain==="creature"?"ready":"inactive"),here=tagged.filter(fit),n=dom=>sum(here.filter(l=>cs.get(l.cohortId).domain===dom),l=>l.quantity);
  const isFoot=c=>c.domain==="personnel"&&c.kind==="ordinary"&&!c.roleStockId&&["HI","LI","AR","PH","LE","HO"].includes(c.code?.slice(1)),allFoot=tagged.every(l=>isFoot(cs.get(l.cohortId)));
  const need=sum(here,l=>l.quantity*food(s,cs.get(l.cohortId)))*2*s.rules.monthDays,blockers=[];
  if(s.turn<p.eligibleTurn)blockers.push("eligible "+date(s,p.eligibleTurn));if(!d||d.owner!==p.owner)blockers.push("depot lost");else if(d.stock<need)blockers.push("depot holds "+d.stock+" of the "+need+" SP 60-day carry");
  if(here.length<tagged.length&&!allFoot)blockers.push("part of this mixed package is captured, away, damaged or regrouping, so it cannot be recalled whole");
  if(!here.length)blockers.push("nothing in the package is home and fit");
  return {id:p.id,owner:p.owner,site:p.site,siteName:d?.name??p.site,hex:d?.hex??null,fromGroup:p.fromGroup,personnel:n("personnel"),creatures:n("creature"),hardware:n("hardware"),stoodDown:date(s,p.turn),eligibleTurn:p.eligibleTurn,eligibleDate:date(s,p.eligibleTurn),needSP:need,depotSP:d?.stock??0,canRecall:!blockers.length,blockers};
 })
}
function recall(w,{package:pkg,group,moves}){
 editable(w);const s=w.state,p=(s.packages??[]).find(x=>x.id===pkg);assert(p,"Unknown reserve package");let id=group??"recalled-"+p.fromGroup,i=2;if(!group)while(by(s.groups,id))id="recalled-"+p.fromGroup+"-"+i++;
 return {next:E.order(w,{kind:"remobilize-package",policy:P03_POLICY,package:pkg,site:p.site,group:id,...(moves?.length?{moves}:{}),reason:"Recall reserve package "+pkg+" (P03)"}),group:id}
}
// Donor protection mirrors the engine: site upkeep and co-located allied armies for reserveDays, plus
// declared commitments. The route is the existing freight route (supply rights, range, shared edges).
function aidQuote(w,{from,to,quantity,reserveDays=30,committedSP:extra=0,authorization,evidence}){
 // Live obligations (active recurring freight from the donor depot and pending relay berths) are always
 // protected; a caller's committedSP is extra on top.
 const committed=(L?.obligations?L.obligations(w,from):0),committedSP=committed+extra;
 const s=w.state,a=by(s.sites,from),b=by(s.sites,to);assert(a&&b,"Choose donor and recipient depots");const St=S(),cs=new Map(s.roster.cohorts.map(c=>[c.id,c]));
 const live=l=>!["inactive","dead","destroyed","missing","unassessed"].includes(l.status),site=sum(s.roster.lots.filter(l=>l.place==="site:"+a.id&&live(l)),l=>l.quantity*food(s,cs.get(l.cohortId)))*reserveDays;
 const local=sum(s.groups.filter(g=>g.hex===a.hex&&(g.owner===a.owner||s.relations.some(r=>r.kind==="allied"&&[r.a,r.b].includes(g.owner)&&[r.a,r.b].includes(a.owner)))),g=>Math.max(0,St.demand(s,g)*Math.max(0,reserveDays-g.marchDays)-g.stock)),protectedSP=site+local+committedSP;
 let path=null,error=null;try{const r=St.route(s,a.owner,a.hex,b.hex,{freight:true});assert(r,"No lawful freight route");assert(r.edges<=s.rules.freightRange,"Recipient beyond freight range ("+r.edges+" > "+s.rules.freightRange+" hexes)");path=r.path}catch(x){error=x.message}
 const e={kind:"aid",policy:P03_POLICY,from,to,quantity,path,reserveDays,committedSP,authorization:authorization??"aid-"+from+"-"+to+"-t"+s.turn,consent:{donor:a.owner,evidence:evidence??""},reason:"Allied aid from "+a.owner+" to "+b.owner+" (P03)"};
 const r=error?{next:null,error}:tryOrder(w,e);
 return {order:e,canCommit:!!r.next,issue:r.error,donor:a.owner,recipient:b.owner,donorSP:a.stock,existingCommitmentsSP:committed,protectedSP,availableSP:Math.max(0,a.stock-protectedSP),recipientRoomSP:b.capacity-b.stock,edges:path?path.length-1:null}
}
function aid(w,args){editable(w);const q=aidQuote(w,args);assert(q.canCommit,q.issue??"Aid not possible");return {next:E.order(w,q.order),quote:q}}
root.EVSPlay=Object.freeze({atHome,farOff,riverOrder,boatOrder,rationOrder,toFood,rescuedText,beaten,ground,fieldFacts,townless,homeless,joinAlly,giveIn,refuge,flee,LAST_DAYS,involved,waiting,gates,shutGates,closeGates,holders,HOLD_DAYS,siegeStatus,sieges,acceptSurrender,liftSiege,leaveSiege,stormWalls,assault,storming,SALLY,BACK,RELIEF,canSally,sally,sallying,cameOut,backInside,needsRuling,droppedKey,joinFor,regroup,AUTO,recovering,homecoming,date,recallMarch,scopeFactions,afterBattle,settledAt,standDownQuote,standDown,reserves,recall,aidQuote,aid,fieldable,brief,briefText,packetContext,OBJECTIVES,encounter,encounterSummary,settleEncounter,respond,spotted,eligible,scopes,reserveSites,contacts,draft,draftExpedition,prepareNetwork,status,advance,run,runSummary,summary,forecast,forecastSummary,previewObjective});
})(globalThis);
