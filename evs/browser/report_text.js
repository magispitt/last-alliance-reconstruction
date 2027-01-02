/* v82f: what happened, in a few plain sentences with army and place names. It only reads two campaign states and
   the journal between them; the engine's own full record stays one click away as the full log. */
(function(root){
"use strict";
const E=root.EVS,LIMIT=5,DONE={retreat:"fell back",occupy:"occupied its hex",merge:"merged",split:"was divided",disband:"was disbanded",demobilize:"stood down",form:"was formed",garrison:"was formed as a garrison",siege:"began a siege","lift-siege":"lifted its siege","capture-site":"took","surrender-site":"accepted the surrender of","remobilize-package":"was recalled from reserve"};
const count=n=>Number(n).toLocaleString("en-CA"),list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a.at(-1),short=o=>root.EVSMapModel?.shortName?.[o]??o,plural=(n,one,many=/y$/.test(one)?one.slice(0,-1)+"ies":/ch$/.test(one)?one+"es":one+"s")=>count(n)+" "+(n===1?one:many);
const cap=(lines,what,many)=>lines.length>LIMIT?[...lines.slice(0,LIMIT-1),plural(lines.length-LIMIT+1,"more "+what,many&&"more "+many)+" in the full log."]:lines;
// "Lindon armies 1, 2 and 3" rather than the faction's name three times over.
function group(names){const by=new Map(),out=[];for(const n of names){const m=/^(.*) army (\d+)$/.exec(n);if(!m){out.push([n]);continue}if(!by.has(m[1])){const x=[m[1]];by.set(m[1],x);out.push(x)}by.get(m[1]).push(m[2])}return list(out.map(([n,...k])=>k.length?n+(k.length>1?" armies ":" army ")+list(k.sort((a,b)=>a-b)):n))}
// Every name when they fit on a line, else the first ten and how many more.
const some=(ids,army)=>ids.length>12?group(ids.slice(0,10).map(army))+", and "+(ids.length-10)+" more":group(ids.map(army));
const present=(s,g)=>E.context().S.present(s,g);
function names(b,model){const M=root.EVSMapModel.make(b,E.context().S);return {army:id=>{const n=M.armyName(id);return n===id&&model?model.armyName(id):n},place:M.placeName}}
// The first word of a siege says who besieges whom; after that it only goes on.
const begun=(b,n,x)=>"The defenders have shut the gates of "+n.place(x.site.hex)+", and "+short(x.siege.attacker)+root.EVSMapModel.verb(x.siege.attacker," besieges"," besiege")+" it. ";
function days(s,g){const d=E.context().S.demand(s,g);return d>0?Math.floor(g.stock/d):null}
const soldiers=(s,g)=>{const c=new Map(s.roster.cohorts.map(c=>[c.id,c.domain]));return s.roster.lots.reduce((n,l)=>n+(l.place==="group:"+g.id&&l.status==="ready"&&c.get(l.cohortId)==="personnel"?l.quantity:0),0)};
// Prisoners freed because the side that held them was beaten: how many of each people.
function freedBy(s,events,before=new Map()){
 const sites=new Map(s.sites.map(d=>[d.id,d])),out=new Map();
 for(const e of events)for(const m of e.freed??[]){const id=m.place.slice(m.place.indexOf(":")+1),home=m.place.startsWith("group:")?before.get(id)??s.groups.find(g=>g.id===id):sites.get(id);if(home)out.set(home.owner,(out.get(home.owner)??0)+m.quantity)}
 return out;
}
const freedText=by=>{const n=[...by.values()].reduce((a,x)=>a+x,0);return plural(n,"prisoner")+" of "+[...by.keys()].map(short).join(" and ")+(n===1?" was freed and is on the way home.":" were freed and are on the way home.")};
// The proposal that brought a people into the war against another.
const callsIn=(e,foe,mine)=>e.kind==="diplomacy"&&e.request==="join-war"&&!!e.result?.agreement&&e.b===foe&&e.opponent===mine;
// The orders and movements between two states of the same campaign.
// quiet: factions not played by hand; their marches are counted, not told. busy: armies the report already places.
function changes(a,b,model,{fell="",food=true,arrived=[],quiet=new Set(),busy=[],told=false,sieges=[],foes=[]}={}){
 const s=b.state,n=names(b,model),had=names(a,model),out=[],marched=new Map(),other=[],before=new Map(a.state.groups.map(g=>[g.id,g])),sites=new Map(s.sites.map(d=>[d.id,d]));let freight=0,loaded=new Set(),fit=new Map(),freed=new Map(),rescued=new Map(),granted=new Map(),domains=new Map(s.roster.cohorts.map(c=>[c.id,c.domain]));
 for(const e of s.events.slice(a.state.events.length)){
  if(e.freed)for(const [f,n] of freedBy(s,[e],before))rescued.set(f,(rescued.get(f)??0)+n);
  if(e.kind==="march")marched.set(e.group,e);
  else if(e.kind==="repatriate"){for(const m of e.moves){const id=m.place.slice(m.place.indexOf(":")+1),home=m.place.startsWith("group:")?before.get(id)??s.groups.find(g=>g.id===id):sites.get(id);if(home)freed.set(home.owner,(freed.get(home.owner)??0)+m.quantity)}}
  else if(e.kind==="schedule"){if(!e.plans.every(p=>p.id.startsWith(root.EVSPlay?.AUTO)))other.push("Recovery planned for "+plural(e.plans.length,"group")+" of troops.");for(const p of e.plans)if(p.to==="ready"&&p.place&&domains.get(p.cohortId)==="personnel")fit.set(p.place,(fit.get(p.place)??0)+p.quantity)}
  else if(e.kind==="freight")freight+=e.quantity??0;
  else if(["load","train-load"].includes(e.kind))loaded.add(e.group);
  else if(e.kind==="relation")other.push({hostile:short(e.a)+" and "+short(e.b)+" are at war.",allied:short(e.a)+" and "+short(e.b)+" are allied.",neutral:short(e.a)+" and "+short(e.b)+" are neutral."}[e.relation]);
  else if(e.kind==="permission"&&quiet.has(e.actor))continue;
  // Leave to cross several lands is one sentence, with every land named.
  else if(e.kind==="permission"&&e.transit){const k=e.actor+"|"+!!e.supply,x=granted.get(k);if(x){if(!x.lands.includes(e.owner))x.lands.push(e.owner);other[x.at]=x.say()}else{const y={at:other.length,lands:[e.owner],say:()=>short(e.actor)+" may cross the land of "+list(y.lands.map(short))+(e.supply?" and use the supplies there":"")+"."};granted.set(k,y);other.push(y.say())}}
  else if(e.kind==="permission")other.push(short(e.actor)+" may no longer cross the land of "+short(e.owner)+".");
  // Between two sides nobody plays, only what changes something is news.
  else if(e.kind==="diplomacy"&&quiet.has(e.a)&&quiet.has(e.b)&&e.action==="negotiate"&&!e.result?.agreement)continue;
  // An ally called into a war against the side being played is told first, with what it means.
  else if(e.kind==="diplomacy"&&foes.some(([foe,mine])=>callsIn(e,foe,mine)))continue;
  // An agreement replaced by a new one is no news by itself. The end of one names it by number, so the peoples come from its beginning.
  else if(e.kind==="diplomacy"&&e.action==="end"){const x=s.events.find(y=>y.id===e.agreement);if(x&&!/superseded/.test(e.evidence??"")&&!(quiet.has(x.a)&&quiet.has(x.b)))other.push(root.EVSDiplomacy?.describe?.({...e,a:x.a,b:x.b})??"An agreement ended.")}
  else if(e.kind==="diplomacy")other.push(root.EVSDiplomacy?.describe?.(e)??"A diplomatic decision was recorded.");
  else if(e.kind==="depot"&&quiet.has(before.get(e.group)?.owner??sites.get(e.site??e.id)?.owner))continue;
  else if(e.kind==="depot")other.push("A new depot stands at "+n.place(sites.get(e.site??e.id)?.hex??e.hex??before.get(e.group)?.hex)+".");
  else if(e.kind==="recruit")other.push(plural(e.moves.reduce((x,m)=>x+m.quantity,0),"recruit")+" mustered at "+n.place(sites.get(e.site)?.hex)+".");
  else if(e.kind==="landing")for(const x of e.landings){const g=s.groups.find(g=>g.id===x.group);if(g)other.push(n.army(g.id)+(x.assault?" attacks from the sea at ":" landed at ")+n.place(sites.get(x.at)?.hex)+" with "+plural(soldiers(s,g),"soldier")+" and food for "+days(s,g)+" days.")}
  else if(e.kind==="unload")other.push(n.army(e.group)+" stored "+count(e.quantity)+" food at the depot.");
  else if(e.kind==="aid")other.push("Allied food is on its way.");
  else if(e.kind==="retreat"){if(!fell.includes(n.army(e.group)+" falls back to ")&&![n,had].some(x=>fell.includes(" fall back to "+x.place(e.to)+" and their orders")))other.push(n.army(e.group)+" falls back to "+n.place(e.to)+".")}
  else if(e.kind==="scatter")other.push(n.army(e.group)+" had nowhere to fall back. Its survivors slip away to "+n.place(e.to)+", and some are lost on the way.");
  else if(e.kind==="capitulate"){if(!told)other.push(had.army(e.group)+" surrenders to "+had.army(e.to)+". Its soldiers are prisoners until their captors are beaten, or peace comes.")}
  else if(e.kind==="join-ally"){const f=before.get(e.group)?.owner;if(!told&&f)other.push(e.ally?"The armies of "+short(f)+" join "+short(e.ally)+", which feeds and commands them.":"The armies of "+short(f)+" are their own again.")}
  else if(e.kind==="capture-site"&&e.returnTo)other.push(n.army(e.group)+" freed "+n.place(sites.get(e.site)?.hex)+". It goes back to "+short(e.returnTo)+", who held it when the war began.");
  else if(e.kind==="end-month"&&e.robbed)for(const x of e.robbed)other.push("Raiders of "+short(x.by)+" lived off the land of "+short(x.of)+(x.war?".":", who are not at war with them and think less of them for it."));
  else if(e.kind==="lift-siege"||e.kind==="siege"&&e.reason===root.EVSPlay.BACK){const at=n.place(sites.get(e.site??s.sieges.find(z=>z.id===e.siege)?.site)?.hex);other.push(e.kind==="siege"?"The beaten garrison of "+at+" went back inside the walls, and the siege goes on.":e.reason===root.EVSPlay.SALLY?"The garrison of "+at+" came out to fight the besiegers.":e.reason===root.EVSPlay.RELIEF?"The garrison of "+at+" fought beside the relief army.":"The siege of "+at+" is over.")}
  else if(e.kind==="siege"&&sieges.includes(e.site))continue;
  else if(DONE[e.kind]&&!["capture-site","surrender-site"].includes(e.kind)&&quiet.has(before.get(e.group??e.newGroup)?.owner??s.groups.find(g=>g.id===(e.newGroup??e.group))?.owner))continue;
  // Places are named after their holder: a town just taken is told by the name it had.
  else if(e.kind==="form"&&/^New soldiers/.test(e.reason??""))other.push(n.army(e.group)+" was raised at "+n.place(sites.get(e.site)?.hex)+" from new soldiers.");
  else if(e.kind==="form"&&/had come home/.test(e.reason??""))other.push(n.army(e.group)+" was formed at "+n.place(sites.get(e.site)?.hex)+" from soldiers who had come home.");
  else if(DONE[e.kind])other.push(n.army(e.newGroup??e.group)+" "+DONE[e.kind]+(["capture-site","surrender-site"].includes(e.kind)?" "+had.place(sites.get(e.site)?.hex):"")+".");
  else if(!["end-month","supply-trains","supply-raids","hunger-losses","captured-output","campaign-dice","peace-terms","garrison-food","ally-trials","replacements","great-rivers","winter","camp-sickness","tidy","battle","settle","schedule","repatriate","overrun"].includes(e.kind))other.push("Order carried out: "+e.kind.replaceAll("-"," ")+".");
 }
 // A people driven from its last settlement has nowhere left to draw food or recruits: that comes first.
 const holders=x=>new Set(x.state.sites.map(d=>d.owner)),still=holders(b);for(const f of holders(a))if(f&&!still.has(f))out.push(short(f)+root.EVSMapModel.verb(f," has"," have")+" lost the last of "+root.EVSMapModel.verb(f,"its","their")+" settlements.");
 out.push(...cap([...new Set(other.filter(Boolean))],"change"));
 // Armies that ended in the same place share a sentence.
 const ended=new Map();for(const [id,e] of marched){const g=s.groups.find(g=>g.id===id);if(!g||busy.includes(id)||quiet.has(g.owner))continue;const d=food?days(s,g):null,k=g.hex+"|"+!!e.halted+"|"+d;ended.set(k,[...(ended.get(k)??[]),{id,hex:g.hex,halted:e.halted,d}])}
 const paces=[...ended.values()].filter(xs=>!xs.every(x=>arrived.includes(x.id))),met=paces.filter(xs=>xs[0].halted),on=paces.filter(xs=>!xs[0].halted);
 // Where each army is after part of a month is for the map: more than two places are counted. An order's own preview (food) names them all.
 const many=!food&&on.length>2;
 out.push(...cap((many?met:paces).map(xs=>group(xs.map(x=>n.army(x.id)))+" marched to "+n.place(xs[0].hex)+(xs[0].halted?" and met the enemy there":"")+(xs[0].d===null?"":", with "+plural(xs[0].d,"day")+" of food")+"."),"march"));
 if(many)out.push(on.reduce((k,xs)=>k+xs.length,0)+" armies marched on.");
 if(rescued.size)out.push(freedText(rescued));
 out.push(...cap([...freed].map(([f,q])=>plural(q,"prisoner")+(q===1?" has":" have")+" come home to "+short(f)+" after the peace."),"homecoming"));
 const back=new Map();for(const [place,q] of fit){const id=place.slice(place.indexOf(":")+1),owner=(place.startsWith("group:")?s.groups.find(g=>g.id===id)??before.get(id):sites.get(id))?.owner;if(owner&&!quiet.has(owner))back.set(owner,[...(back.get(owner)??[]),{place,id,q}])}
 out.push(...cap([...back].map(([f,xs])=>{const q=xs.reduce((n,x)=>n+x.q,0);return plural(q,"scattered or wounded soldier")+(q===1?" is":" are")+" fit to fight again in "+(xs.length>1?xs.length+" "+(xs.every(x=>x.place.startsWith("group:"))?short(f)+" armies":"places of "+short(f)):xs[0].place.startsWith("group:")?n.army(xs[0].id):n.place(sites.get(xs[0].id)?.hex))+"."}),"recovery"));
 if(freight&&!quiet.size)out.push(count(freight)+" food moved between depots.");
 const only=[...loaded].filter(id=>!marched.has(id)&&!quiet.has(s.groups.find(g=>g.id===id)?.owner));if(only.length)out.push(only.length>2?only.length+" armies took on food.":group(only.map(n.army))+" took on food.");
 return out;
}
// Enemies that marched up close to the side being played: 2 hexes is about a week's march. Only what that side has seen.
const CLOSE=2;
function beside(a,b,model,quiet){
 if(!quiet.size)return {lines:[],ids:new Set()};
 const s=b.state,n=names(b,model),D=root.EVSCommand.distance,was=new Map(a.state.groups.map(g=>[g.id,g.hex])),by=new Map(),ids=new Set(),war=(x,y)=>s.relations.some(r=>r.kind==="hostile"&&(r.a===x&&r.b===y||r.a===y&&r.b===x));
 for(const g of s.groups){
  if(!quiet.has(g.owner)||!was.has(g.id)||was.get(g.id)===g.hex||!present(s,g))continue;
  const mine=x=>!quiet.has(x.owner)&&war(x.owner,g.owner)&&b.recon?.intel?.[x.owner]?.[g.id]?.where.hex===g.hex,close=xs=>xs.filter(x=>mine(x)&&D(x.hex,g.hex)<=CLOSE).sort((x,y)=>D(x.hex,g.hex)-D(y.hex,g.hex)||x.id.localeCompare(y.id))[0];
  const army=close(s.groups.filter(x=>present(s,x))),near=army??close(s.sites);if(!near||near.hex===g.hex||D(near.hex,was.get(g.id))<=CLOSE)continue;
  const k=g.hex+"|"+near.hex,x=by.get(k)??{hex:g.hex,near:army?n.army(near.id):n.place(near.hex),ids:[]};x.ids.push(g.id);ids.add(g.id);by.set(k,x)}
 return {ids,lines:cap([...by.values()].map(x=>group(x.ids.map(n.army))+(x.ids.length>1?" have":" has")+" come up to "+n.place(x.hex)+", close to "+x.near+"."),"enemy approach","enemy approaches")}
}
// How far an enemy stands from the observer's nearest settlement or army: 12 miles a hex, to the nearest ten.
function whereabouts(b,observer,hex,n,known){
 const D=root.EVSCommand.distance,s=b.state,near=[...s.sites.filter(d=>d.owner===observer),...s.groups.filter(g=>g.owner===observer&&present(s,g))].map(x=>[x.hex,D(x.hex,hex)]).sort((x,y)=>x[1]-y[1])[0],far=near?near[1]:Infinity;
 return {far,text:!far?"at "+n.place(hex):!near||s.sites.some(d=>d.hex===hex)?(known?"at ":"near ")+n.place(hex):"about "+count(Math.max(10,Math.round(far*1.2)*10))+" miles from "+n.place(near[0])};
}
// out: enemies known before that have now set out from their own land.
function sightings(a,b,model,quiet,told,out=[]){
 const seen=(root.EVSPlay?.spotted?.(a,b)??[]).filter(x=>x.hostile&&(x.first||out.includes(x.target))&&!quiet.has(x.observer)&&!told.has(x.target)),by=new Map(),n=names(b,model);for(const x of seen){const k=x.observer+"|"+x.owner;by.set(k,[...(by.get(k)??[]),x])}
 return cap([...by.values()].map(xs=>{const away=x=>{const r=b.recon.intel[x.observer][x.target].where;return whereabouts(b,x.observer,r.hex??r.estimate??r.near,n,!!r.hex)};xs.sort((x,y)=>away(x).far-away(y).far);const x=xs[0],r=b.recon.intel[x.observer][x.target],at=away(x).text;
  return "Spotted by "+short(x.observer)+": "+(xs.length>1?xs.length+" "+short(x.owner)+" forces, the nearest ":x.level>=2?n.army(x.target)+" ":"one "+short(x.owner)+" force of "+r.size.replace("-"," to ")+" people ")+at+"."}),"sighting");
}
function meetings(b,model,only=null){
 const n=names(b,model),s=b.state,out=[];for(const c of root.EVSPlay?.contacts?.(b)??E.context().S.contacts(s)){if(only&&c.hex!==only)continue;const at=root.EVSPlay?.involved?.(s,c)??c.groups,gs=s.groups.filter(g=>g.hex===c.hex&&at.includes(g.id)&&present(s,g));out.push([c.hex,gs.map(g=>g.id)])}
 const by=new Map();for(const [h,ids] of out)by.set(h,new Set([...(by.get(h)??[]),...ids]));return [...by].map(([h,ids])=>group([...ids].map(n.army))+" have met at "+n.place(h)+".");
}
function hungry(b,model,was,quiet){const n=names(b,model),old=new Set(was.state.groups.filter(g=>g.lastSupply?.deficit>0).map(g=>g.id)),ids=b.state.groups.filter(g=>g.lastSupply?.deficit>0&&!old.has(g.id)&&!quiet.has(g.owner)).map(g=>g.id);return ids.length?[some(ids,n.army)+" went short of food."]:[]}
function underWay(b,model,quiet,busy){
 const n=names(b,model),out=[];for(const o of b.command?.operations??[]){if(o.paused||o.kind==="mobilize"||o.target?.type!=="hex")continue;const p=root.EVSPlay.status(b,o);if(!p||p.arrived===p.total)continue;const ids=p.rows.filter(r=>!r.arrived).map(r=>r.id);if(o.members.every(m=>quiet.has(m.owner)))continue;busy.push(...ids);const at=new Set(ids.map(id=>b.state.groups.find(g=>g.id===id)?.hex));out.push(some(ids,n.army)+(ids.length>1?" are":" is")+" on the way to "+n.place(o.target.id)+(at.size===1?", now at "+n.place([...at][0]):"")+".")}
 return cap(out,"march under way","marches under way");
}
// An order waiting for approval.
function order(a,b,model,e){
 const lines=changes(a,b,model),old=new Set(E.context().S.contacts(a.state).map(c=>c.hex));
 for(const h of new Set(E.context().S.contacts(b.state).map(c=>c.hex)))if(!old.has(h))lines.push(...meetings(b,model,h));
 // What a declaration of war brings, and how such a war can end.
 const wars=b.state.events.slice(a.state.events.length).filter(e=>e.kind==="relation"&&e.relation==="hostile");
 if(wars.length)lines.push("Each may then enter the other's land and attack its towns, but not draw food from its depots.");
 for(const e of wars){const D=E.module("./diplomacy.cjs"),x=D.terms(b.state,e.a,e.b),y=D.terms(b.state,e.b,e.a),gives=f=>short(f)+root.EVSMapModel.verb(f," gives in"," give in");
  if(x!=="peace")lines.push(x||y?"This war can end only if "+[x&&e.a,y&&e.b].filter(Boolean).map(gives).join(" or ")+".":"No peace can end this war.")}
 return lines.length?lines.join("\n"):"Nothing visible changes.";
}
// Approved suggestions given up because they could no longer be carried out. Each order gets one sentence.
const REASONS=[[/Military passage (?:denied by (.*?) at |needed from (.*?)\. )/,m=>{const all=(m[1]??m[2]).split(", ").map(short);return "the way there crosses the land of "+list(all.length>3?[...all.slice(0,2),all.length-2+" other peoples"]:all)+", and passage has not been allowed"}],[/explicit hostile relationship with (.*?)[,.]/,(m,d)=>m[1]===d.owner?"it is in "+short(d.owner)+"'s own hands again":"it now lies in the land of "+short(m[1])+", which is not an enemy"],[/no longer exists/,()=>"the target is gone"],[/No permitted route/,()=>"there is no way there"],[/No safe retreat hex/,()=>"there is nowhere safe to fall back to"],[/missing or changed ownership/,()=>"the army is gone"]];
function dropped(r,n,skip=()=>false){
 const by=new Map();for(const d of r.monthly.flatMap(m=>m.dropped??[])){if(d.ids.every(skip))continue;let why="it can no longer be carried out";for(const [re,say] of REASONS){const m=re.exec(d.reason);if(m){why=say(m,d);break}}
  const k=d.name+"|"+d.owner+"|"+why,x=by.get(k)??{name:d.name,why,ids:new Set()};d.ids.forEach(id=>x.ids.add(id));by.set(k,x)}
 return cap([...by.values()].map(x=>"Suggested order dropped: "+x.name+" ("+group([...x.ids].map(n.army))+"), because "+x.why+"."),"dropped order");
}
// An army nobody of which can fight may be caught and fall back several times in a season: that is one sentence.
// Another side's losing fewer than TRIFLE men that way is left to the full log.
const TRIFLE=100;
function condensed(fights,own=null){
 const out=[],by=new Map();for(const x of fights){const m=/^The armies at .+? met, but .+? had nobody fit to fight\. (?:([\d,]+) (?:person is|people are) taken prisoner\. )?(.+?) falls? back to (.+?) and (?:its|their) orders are paused\.$/.exec(x);
  if(!m){out.push(x);continue}const lost=Number((m[1]??"0").replaceAll(",","")),was=by.get(m[2]);
  if(was){was.n++;was.lost+=lost;out[was.at]=m[2]+(/ armies /.test(m[2])?" were":" was")+" caught "+was.n+" times with nobody fit to fight, "+(was.lost?"lost "+count(was.lost)+" as prisoners ":"")+"and fell back to "+m[3]+"."}else{by.set(m[2],{n:1,lost,at:out.length,...(own&&!own.some(f=>m[2].startsWith(f+" "))?{minor:true}:{})});out.push(x)}}
 const less=new Set([...by.values()].filter(x=>x.minor&&x.lost<TRIFLE).map(x=>x.at));return out.filter((_,i)=>!less.has(i))}
// A battle between other sides, in one line: who won, and what each side lost. The full account is in the full log.
function brief(text){
 const held=/(?:^|\. ?)([^.]+?) held the field at ([^.]+)\./.exec(text),losses=[...text.matchAll(/(?:^|\. ?)([^.]+?) lost ([^.]*?) of ([\d,]+) soldiers?\b/g)];
 if(!/estimated, not played|^The computer fought/.test(text)||!held||losses.length!==2)return text;
 const total=x=>(x.match(/[\d,]+/g)??[]).reduce((n,y)=>n+Number(y.replaceAll(",","")),0),won=losses.find(x=>x[1]===held[1]),beaten=losses.find(x=>x!==won);if(!won)return text;
 return held[1]+(/Neither army broke/.test(text)?" held the field against ":" beat ")+beaten[1]+" at "+held[2]+". Killed, wounded or missing: "+[beaten,won].map(x=>x[1]+" "+count(total(x[2]))+" of "+x[3]).join(", ")+"."+(/^The computer/.test(text)?" (Lost Battles, played by the computer)":" (Warhammer fight, estimated, not played)");
}
// What Continue did, or why it stopped.
function run(a,r,model){
 const b=r.next,k=r.event.kind,n=names(b,model),lines=[],arrived=[],busy=[];
 // A new enemy comes before everything else: who called them in, and what the side being played loses by it.
 const foes=[...(r.event.foes??[])],warLine=([foe,mine])=>{const e=b.state.events.slice(a.state.events.length).find(e=>callsIn(e,foe,mine)),fed=b.state.permissions.some(p=>p.actor===mine&&p.owner===foe&&p.supply);
  return short(foe)+root.EVSMapModel.verb(foe," is"," are")+" now at war with "+short(mine)+(e?", called in by "+short(e.a):"")+"."+(fed?" "+short(mine)+" can no longer draw food from "+root.EVSMapModel.verb(foe,"its","their")+" depots.":"")};
 lines.push(...foes.map(warLine));
 if(foes.length)lines.push("Look to the towns within their reach, then continue.");
 // Playing a side: what the others did is in the full log. With every side suggesting, or none, all of it is told.
 const on=root.EVSSuggest?.handed(b)??[],quiet=new Set(on.length&&b.state.groups.some(g=>!on.includes(g.owner))?on:[]);
 // Fights settled on the way. The played side's own come first; the others follow what made the campaign stop.
 const own=quiet.size?b.state.factions.filter(f=>!quiet.has(f)&&b.state.groups.some(g=>g.owner===f)).map(short):[],elsewhere=[];
 if(r.fights?.length){const told=condensed(r.fights.map(x=>x.replace(/\n/g," ").replace(/ The armies that fought together are separate again: [^.]*\./,"").replace(/ Another [\d,]+ are scattered[^.]*\./g,"")),quiet.size?b.state.factions.filter(f=>!quiet.has(f)).map(short):null).map(brief),ours=x=>!quiet.size||own.some(f=>x.includes(f));lines.push(...cap(told.filter(ours),"battle"));elsewhere.push(...cap(told.filter(x=>!ours(x)),"battle"));if(r.fights.some(x=>/estimated, not played|^The computer fought/.test(x)))(elsewhere.length?elsewhere:lines).push("To play the last of them yourself, press Undo.")}
 if(k==="contact"){arrived.push(...b.state.groups.filter(g=>g.hex===r.contact.hex).map(g=>g.id));lines.push(...meetings(b,model,r.contact.hex),"Decide how the battle is fought on the battle desk.")}
 if(k==="arrival"){const now=new Map((b.command?.operations??[]).map(o=>[o.id,o]));for(const o of [...now.values(),...(a.command?.operations??[]).filter(o=>!now.has(o.id))]){const old=a.command?.operations?.find(x=>x.id===o.id);if(o.paused&&(!old||old.paused)||o.kind==="mobilize"||o.target?.type!=="hex"||o.members.every(m=>quiet.has(m.owner)))continue;const was=old?root.EVSPlay.status(a,old):null,p=now.has(o.id)?root.EVSPlay.status(b,o):{total:o.members.length,arrived:o.members.filter(m=>b.state.groups.find(g=>g.id===m.id)?.hex===o.target.id).length};
  if(p.total&&p.arrived===p.total&&(!was||was.arrived<was.total||old&&!old.paused&&(o.paused||!now.has(o.id)))){arrived.push(...o.members.map(m=>m.id));lines.push(group(o.members.map(m=>n.army(m.id)))+(o.members.length>1?" have":" has")+" reached "+n.place(o.target.id)+".")}}if(!lines.length)lines.push("The new army has arrived.")}
 if(k==="shortage"&&/would run out/.test(r.event.text)){const ids=(r.event.ids??[]).filter(id=>b.state.groups.some(g=>g.id===id));
  lines.push((ids.length?some(ids,n.army):"Some forces")+" would run out of food before the next month ends.")}
 if(r.event.walls){
  const rel=(x,y)=>b.state.relations.some(z=>z.kind==="hostile"&&(z.a===x&&z.b===y||z.a===y&&z.b===x)),held=new Set(b.state.sieges.filter(z=>z.status==="active").map(z=>z.site)),at=[];
  for(const d of b.state.sites)if(d.owner&&d.fort>0&&!held.has(d.id)){const gs=b.state.groups.filter(g=>g.hex===d.hex&&present(b.state,g)&&rel(g.owner,d.owner));if(gs.length)at.push([d,gs])}
  for(const [d,gs] of at){const many=gs.length>1;lines.push(group(gs.map(g=>n.army(g.id)))+(many?" stand":" stands")+" before "+n.place(d.hex)+", which nobody defends. "+(many?"They":"It")+" must take it, besiege it or march off before the month can end."+(on.length&&!root.EVSSuggestUI?.unasked?.()&&gs.every(g=>on.includes(g.owner))?" Approve "+(many?"their":"its")+" orders on the Campaign tab.":""))}
  if(!at.length)lines.push(r.event.text)}
 else if(k==="decision"||k==="blocker"){const all=r.monthly.at(-1)?.issues??[],why=(k==="decision"?all.filter(root.EVSPlay.needsRuling).at(-1):null)??all.at(-1)??r.event.text;lines.push("The campaign cannot go on yet: "+why.replace(/;.*$/,"").replace(/\.$/,"").replace(/^\w+ - [^·]*· /,"").replace(/[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+/g,id=>b.state.groups.some(g=>g.id===id)?n.army(id):id)+".")}
 if(k==="suggestion"&&quiet.size){const mail=root.EVSSuggest.list(b,n).filter(x=>x.kind==="talk"&&!quiet.has(x.b)&&!on.includes(x.b));
  if(mail.length)lines.push(...mail.map(x=>{const is=(one,many)=>root.EVSMapModel.verb(x.faction,one,many);return short(x.faction)+" "+(x.request==="truce"&&x.submits?is("offers","offer")+" to submit to "+short(x.b):x.request==="truce"?is("asks","ask")+" "+short(x.b)+" for peace":x.request==="alliance"?is("offers","offer")+" "+short(x.b)+" an alliance":x.request==="supply"?is("asks","ask")+" "+short(x.b)+" to feed "+(is("its","their"))+" armies":x.request==="join-war"?is("asks","ask")+" "+short(x.b)+" to join the war against "+short(x.opponent):is("has","have")+" a proposal for "+short(x.b))+". Your answer is on the Campaign tab."}));if(!mail.length||!root.EVSSuggestUI?.unasked?.())lines.push("The other sides have new orders for you to approve.")}
 else if(k==="suggestion"||k==="landing"&&(r.event.assault||/cannot land/.test(r.event.text)))lines.push(r.event.text);
 if(k==="ending")lines.push(r.event.text);
 if(k==="townless")lines.push(r.event.text.replace(/[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+(?:,-?\d+)?/g,id=>{const d=b.state.sites.find(d=>d.id===id);return d?n.place(d.hex):[...a.state.groups,...b.state.groups].some(g=>g.id===id)?names(a,model).army(id):id}));
 if(k==="lastfood")lines.push("The garrison of "+n.place(r.event.hex)+" has less than a month of food left. It can wait for help or come out and fight. Decide on the battle desk.");
 if(k==="siege"){const x=root.EVSPlay.siegeStatus(b,r.event.hex);lines.push(group(x.inside.map(g=>n.army(g.id)))+(x.inside.length>1?" have":" has")+" starved for a whole month in "+n.place(r.event.hex)+" and"+(x.inside.length>1?" are":" is")+" ready to surrender. Decide on the battle desk.")}
 else if(r.months)for(const x of root.EVSPlay.sieges?.(b)??[])if(x.quiet)(quiet.size&&[x.siege.attacker,...x.attackers.map(g=>g.owner),x.site.owner,...x.inside.map(g=>g.owner)].every(f=>quiet.has(f))?elsewhere:lines).push((a.state.sieges.some(z=>z.id===x.siege.id)?"The siege of "+n.place(x.site.hex)+" goes on. ":begun(b,n,x))+(x.days?"There is food inside for "+(x.days>=730?"about "+Math.floor(x.days/365)+" years":x.days>=365?"more than a year":"about "+x.days+(x.days===1?" day":" days"))+".":"The food inside has run out."));
 if(k==="loss")for(const id of r.event.sites){const d=b.state.sites.find(d=>d.id===id),was=a.state.sites.find(d=>d.id===id);if(was)lines.push(short(was.owner)+root.EVSMapModel.verb(was.owner," has"," have")+" lost "+names(a,model).place(was.hex)+(d?" to "+short(d.owner):"")+".")}
 if(k==="idle")lines.push(b.command?.operations?.some(o=>!o.paused)?"Every order is complete.":"A quiet month. No orders are under way.");
 if(k==="limit"){const idle=quiet.size&&!(b.command?.operations??[]).some(o=>!o.paused&&o.members.some(m=>!quiet.has(m.owner)));lines.push((r.months===1?"A month passed":r.months+" months passed")+(idle?". None of your armies has orders.":r.event.still?". None of your armies has marched for "+r.event.still+" months.":r.months===1?".":" and nothing needs you yet."))}
 // An order the player approved for them is accounted for; one they gave without asking is not.
 lines.push(...dropped(r,n,id=>!!root.EVSSuggestUI?.unasked?.()&&quiet.has(b.state.groups.find(g=>g.id===id)?.owner)));
 // New wars of the played side that were too far off to stop for: told here, in the next report.
 if(quiet.size){const was=new Set(a.state.relations.filter(x=>x.kind==="hostile").flatMap(x=>[x.a+"|"+x.b,x.b+"|"+x.a])),far=b.state.relations.filter(x=>x.kind==="hostile"&&quiet.has(x.a)!==quiet.has(x.b)&&!was.has(x.a+"|"+x.b)).map(x=>quiet.has(x.a)?[x.a,x.b]:[x.b,x.a]).filter(x=>!foes.some(y=>y[0]===x[0]&&y[1]===x[1]));
  lines.push(...far.map(warLine));foes.push(...far)}
 const going=!r.months||k==="arrival"||k==="contact"?[]:underWay(b,model,quiet,busy);
 const close=beside(a,b,model,quiet);lines.push(...close.lines,...sightings(a,b,model,quiet,close.ids,r.event.targets),...hungry(b,model,a,quiet),...elsewhere,...going,...changes(a,b,model,{food:false,arrived,quiet,busy,foes,fell:(r.fights??[]).join(" "),told:k==="townless",sieges:k==="siege"||!r.months?[]:(root.EVSPlay.sieges?.(b)??[]).filter(x=>x.quiet&&!a.state.sieges.some(z=>z.id===x.siege.id)).map(x=>x.site.id)}));
 // A landing is the reason the campaign stopped, so it is told first.
 if(k==="landing"){const sea=lines.filter(x=>/ landed at | attacks from the sea at /.test(x));lines.splice(0,lines.length,...sea,...lines.filter(x=>!sea.includes(x)))}
 lines.push(r.months?"It is now "+r.to+".":"It is still "+r.to+".");return [...new Set(lines)].join("\n");
}
root.EVSReport=Object.freeze({order,run,changes,group,freedBy,freedText,brief});
})(globalThis);
