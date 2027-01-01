/* v58a: form-driven strategic orders. All legality and execution delegated to EVS.order. */
(function(root){
"use strict";
const E=root.EVS,M=root.EVSMapModel;
const specs={
 march:"March army",retreat:"Retreat army",occupy:"Occupy cleared hex",form:"Form army",recruit:"Recruit local reserves",transfer:"Move troops or equipment",split:"Split army",merge:"Merge armies",disband:"Disband army",demobilize:"Stand down into reserve","remobilize-package":"Recall reserve package",aid:"Send allied aid","supply-trains":"Supply train settings","captured-output":"Captured settlement output","forward-depots":"Depots on enemy land","garrison-food":"Food kept for garrisons","hunger-losses":"Losses to hunger","great-rivers":"Crossing great rivers",winter:"Marching in winter","camp-sickness":"Sickness in camps","supply-raids":"Raids on supplies","peace-terms":"Peace between Good and Evil","burn-depot":"Burn a depot's stores",load:"Load supplies",unload:"Unload supplies",freight:"Send freight",depot:"Build a supply depot",garrison:"Form emergency garrison",siege:"Begin siege","lift-siege":"Lift siege","surrender-site":"Rule on a surrender","capture-site":"Capture cleared settlement",relation:"Set basic relationship",permission:"Grant transit / supply",draft:"Register external draft animals",disposition:"Change the condition of troops or equipment",prisoner:"Resolve captive custody",schedule:"Schedule recovery","cancel-plan":"Cancel recovery plan",deploy:"Initial placement (setup)",seal:"Seal initial setup","cancel-battle":"Cancel a battle set up"
};
const groupsOfOrders={
 "Movement and control":["march","retreat","occupy","siege","lift-siege","capture-site","surrender-site"],
 "Recruit and organize":["recruit","form","transfer","split","merge","disband","demobilize","remobilize-package","garrison"],
 "Logistics":["load","unload","freight","aid","depot","draft","supply-trains","captured-output","forward-depots","burn-depot","peace-terms","garrison-food","hunger-losses","great-rivers","winter","camp-sickness","supply-raids"],
 "Diplomacy and rulings":["relation","permission","disposition","prisoner","cancel-battle"],
 "Recovery and setup":["schedule","cancel-plan","deploy","seal"]
};
const orderHelp={"great-rivers":"Referee setting. When on, an army needs 7 days more to cross the Anduin, Lune, Gwathló or Isen, except at a town or a ford. New campaigns have it on.",winter:"Referee setting. When on, armies march on 20 days of the month instead of 30 from December to February. They eat on every day. New campaigns have it on.","supply-raids":"Referee setting. When on, soldiers without wagons can raid the enemy's supply roads. From 50 men up, each raider stops 400 days' rations a month on roads within 2 hexes, unless as many guards stand near. Fewer than 50 can't stop food, take a place or burn a depot. Suggested orders send raiders, scouts and guards. New campaigns have it on.","camp-sickness":"Referee setting. When on, armies fall sick where 10,000 or more of one side stand still for a month away from their own towns: a tenth of the fit soldiers fall ill, and a tenth of those die. The rest come back after a month with food. Elves and Dwarves stay well. New campaigns have it on.","hunger-losses":"Referee setting. When on, an army in the field that gets no food for a month loses 12% of its fit soldiers, and 6% if it misses half its food. Half of these are lost for good; the rest are scattered and come back once it is fed. Garrisons, and armies shut in a besieged fortress, lose 2%. New campaigns have it on.","garrison-food":"Referee setting. When on, a fortress keeps a quarter of what its storehouse can hold for its garrison: its owner's armies there, smallest first, as many as that feeds for a year. Other armies, supply trains and convoys get only what is left over. Once the gates are shut, everybody inside shares all of it. New campaigns have it on.","peace-terms":"Referee setting. When on, Good and Evil never negotiate. A people of Men that is losing, the Númenóreans excepted, can still submit: the war ends, and the victor's armies may cross its land and are fed there. Suggested orders for Sauron's side may then also declare war on peoples who take no side, and those for the good side seek allies among them. New campaigns have it on.","forward-depots":"Referee setting. When on, an army standing on enemy land with no enemy army there may build a supply depot, and so occupies that hex. Neutral land still needs its owner's permission. An enemy army that reaches an undefended depot may take it with its stores or burn them. New campaigns have it on.","burn-depot":"An army at an undefended enemy supply depot (no walls, no town) destroys the food stored there.","captured-output":"Referee setting. A captured settlement gives its new owner this share of its normal monthly food, starting the month after its capture. It gives nothing while besieged, and full output again once its first owner retakes it. New campaigns use half (500). 0 = nothing.","supply-trains":"Referee setting. When on, each army is fed at month end by a supply train from friendly depots within range along its route (nearest first, its own hex first) and keeps its carried food as a reserve. The train eats a share of the cargo per 100 km. Approved baseline: 100 km and 10% per 100 km. Range 0 switches trains off.",demobilize:"Stand a ready army down at its own depot in the same hex. Its people and equipment go inactive and stop eating; its animals stay with the reserve package and keep eating at the depot. Carried food goes back into the depot. The package can be recalled one month later.","remobilize-package":"Recall a reserve package at its depot as a new army. The depot must hold a 60-day carry for it. Mixed packages (riders and mounts, crews and equipment) are recalled whole; ordinary foot can be recalled in part.",aid:"Ship provisions from your depot to another faction's depot. The donor authorises it; the donor keeps a reserve for its own garrison and local armies. Uses the ordinary freight route, range and edge limits. Each authorisation can be used once.",march:"Click any hex, settlement or army on the map to set the destination; the route is drawn at once. Shortcut: select your army, then right-click a hex to march there (Undo takes it back). Movement and food already spent this month are retained. Hostile contacts stop a march.",retreat:"Leave a hostile contact or siege for a safe adjacent hex.",occupy:"Claim an unoccupied enemy or unassigned hex. Settlements require a separate capture order.",form:"Form ready troops at a safe settlement into a new army, with food from the settlement.",recruit:"Activate existing inactive lots at this settlement, within its remaining monthly capacity. Troops stay at the site.",transfer:"Move explicit asset quantities between secure co-located groups or settlements.",split:"Send some of the troops, food and transport off as a new army.",merge:"Combine two armies of the same faction in the same hex.",freight:"Send food from one depot to another along an open route.",depot:"Create a storage-only site in a secure controlled hex using carried food; foreign sites require explicit construction rights and remain host-owned.",garrison:"Organize existing troops at a threatened settlement when no battle is reserved.",schedule:"Set when wounded or scattered troops, or damaged equipment, return.",permission:"Grant directional transit or supply rights to another faction. Use the diplomacy panel for negotiated agreements."};
const fieldHelp={to:"Enter axial coordinates (q,r), or click the destination hex on the map.",steps:"0 chooses the maximum affordable steps; enter a smaller number to stop sooner.",capacity:"Maximum food storage, not a soldier count.",stock:"Food units transferred from the origin; no food is created.",quantity:"Enter a whole number.",evidence:"Note why, for the record.",newGroup:"Unique army or detachment identifier used in subsequent orders.",transportEvidence:"Explain feasible transport for hardware aboard the army."};
const mobile=["ready","regrouping","wounded","damaged","disabled"],referee=new Set(["peace-terms","garrison-food","hunger-losses","great-rivers","winter","camp-sickness","supply-raids","supply-trains","captured-output","forward-depots","relation","surrender-site","capture-site","prisoner","seal","cancel-battle"]);
const assert=(x,m)=>{if(!x)throw Error(m)},num=(n,min=0)=>{let v=Number(n);assert(n!==""&&Number.isSafeInteger(v)&&v>=min,"Enter a whole number of at least "+min);return v};
const directions=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]];
// The answer depends only on the state, so it is worked out once per finished state, faction and kind of access.
// Callers treat it as read-only. Unfinished drafts (hexes not yet frozen) are always worked out afresh.
const accessMemo=new WeakMap(),hexIx=new WeakMap();
function hexIndex(hexes,trusted){if(!trusted)return new Map(hexes.map(h=>[h.id,h]));let ix=hexIx.get(hexes);if(!ix)hexIx.set(hexes,ix=new Map(hexes.map(h=>[h.id,h])));return ix}
function accessDiagnostic(s,actor,freight=false){
 const trusted=E.context().S.trustedImmutable(s.hexes)&&E.context().S.trustedImmutable(s.roster);if(!trusted)return accessNow(s,actor,freight,false);
 let m=accessMemo.get(s);if(!m)accessMemo.set(s,m=new Map());const k=actor+"|"+freight;let z=m.get(k);if(!z)m.set(k,z=accessNow(s,actor,freight,true));return z;
}
function accessNow(s,actor,freight,trusted){
 const ix=hexIndex(s.hexes,trusted),rel=new Map(),permissions=new Map(),blocked=new Set(s.blocked.map(p=>p.slice().sort().join("|")));
 for(const x of s.relations){rel.set(x.a+"|"+x.b,x.kind);rel.set(x.b+"|"+x.a,x.kind)}
 for(const x of s.permissions)if(x.actor===actor)permissions.set(x.owner,x);
 const relation=owner=>owner===actor?"allied":rel.get(actor+"|"+owner)??"neutral";
 const denied=h=>h.owner===null?freight:relation(h.owner)!=="allied"&&(!(relation(h.owner)==="hostile"&&!freight))&&!permissions.get(h.owner)?.[freight?"supply":"transit"];
 const cohort=new Map(s.roster.cohorts.map(c=>[c.id,c])),occupied=new Set(),defended=new Set(),contacts=new Set();
 for(const l of s.roster.lots){
  if(l.place?.startsWith("group:")&&!["inactive","dead","destroyed","missing","unassessed","captured"].includes(l.status))occupied.add(l.place.slice(6));
  if(l.place?.startsWith("site:")&&l.status==="ready"&&["personnel","creature"].includes(cohort.get(l.cohortId)?.domain))defended.add(l.place.slice(5)+"|"+l.owner);
 }
 for(const g of s.groups)if(relation(g.owner)==="hostile"&&occupied.has(g.id))contacts.add(g.hex);
 for(const d of s.sites)if(relation(d.owner)==="hostile"&&(d.fort||defended.has(d.id+"|"+d.owner)))contacts.add(d.hex);
 const sieges=new Set(s.sieges.filter(z=>z.status==="active").map(z=>s.sites.find(d=>d.id===z.site)?.hex));
 return {ix,denied,imp:h=>!h||s.rules.terrainCost[h.terrain]==null,contacts,sieges,blocked};
}
function routeDiagnosis(s,actor,from,to,freight=false){
 const z=accessDiagnostic(s,actor,freight),a=z.ix.get(from),b=z.ix.get(to),verb=freight?"Supply access":"Military passage";
 if(!b)return "Destination "+to+" is not a map hex. Select a hex or enter axial coordinates (q,r).";
 if(from===to)return "The destination is already the current hex ("+from+"). Choose a different hex.";
 if(z.imp(b))return "Destination "+to+" is impassable ("+b.terrain+"). Choose a traversable land hex.";
 if(z.imp(a))return "Origin is impassable ("+(a?.terrain??"outside the map")+").";
 if(z.denied(b))return verb+" denied by "+(b.owner??"unassigned territory")+" at "+to+". "+(b.owner?"Negotiate "+(freight?"supply access":"military passage")+" with that faction, or choose another destination.":"Freight requires an authorized supply corridor.");
 function path(ignoreEdges){
  const prev=new Map([[from,null]]),queue=[from];
  for(let i=0;i<queue.length;i++){let k=queue[i],h=z.ix.get(k);if(k===to){let p=[];for(let n=k;n!==null;n=prev.get(n))p.unshift(n);return p}
   for(const [dq,dr] of directions){let n=(h.q+dq)+","+(h.r+dr),v=z.ix.get(n);if(prev.has(n)||z.imp(v)||!ignoreEdges&&z.blocked.has([k,n].sort().join("|")))continue;prev.set(n,k);queue.push(n)}
  }return null
 }
 const p=path(false)??path(true);
 if(!p)return "No continuous traversable land connection from "+from+" to "+to+". Water, map limits or other impassable terrain separate them.";
 const owners=new Set(),opposition=[],edges=[];
 for(let i=1;i<p.length;i++){const h=z.ix.get(p[i]);if(z.denied(h))owners.add(h.owner??"unassigned territory");if((i<p.length-1||freight)&&z.contacts.has(h.id)||freight&&z.sieges.has(h.id))opposition.push(h.id);if(z.blocked.has([p[i-1],h.id].sort().join("|")))edges.push(p[i-1]+" → "+h.id)}
 const why=[];if(owners.size)why.push(verb+" needed from "+[...owners].join(", ")+".");if(opposition.length)why.push("Hostile contact or siege obstructs "+opposition.slice(0,5).join(", ")+".");if(edges.length)why.push("Archived blocked edge(s): "+edges.slice(0,5).join("; ")+".");
 return why.length?"No permitted route. One otherwise connected land path has these obstacles: "+why.join(" ")+" Negotiate access, resolve contact, or choose another destination.":"No permitted route under the current access and contact rules. Inspect the destination and choose a nearer waypoint.";
}
// Factions whose land blocks military passage from one hex to another: the destination's owner
// if denied, plus every denying owner on one connected land path (blocked edges ignored if needed).
// Used only to offer the referee a playtest passage grant; the engine still decides legality.
function passageOwners(s,actor,from,to){
 const z=accessDiagnostic(s,actor),b=z.ix.get(to);if(!b||!z.ix.get(from)||z.imp(b)||from===to)return [];
 function path(ignoreEdges){const prev=new Map([[from,null]]),queue=[from];
  for(let i=0;i<queue.length;i++){let k=queue[i],h=z.ix.get(k);if(k===to){let p=[];for(let n=k;n!==null;n=prev.get(n))p.unshift(n);return p}
   for(const [dq,dr] of directions){let n=(h.q+dq)+","+(h.r+dr),v=z.ix.get(n);if(prev.has(n)||z.imp(v)||!ignoreEdges&&z.blocked.has([k,n].sort().join("|")))continue;prev.set(n,k);queue.push(n)}}return null}
 const p=path(false)??path(true)??[];return [...new Set(p.slice(1).map(id=>z.ix.get(id)).filter(h=>h.owner&&z.denied(h)).map(h=>h.owner))];
}
// hungry: march on past the food the army carries, at the engine's price in soldiers.
function planMarch(w,group,to,{hungry=false}={}){
 const s=w.state,S=E.context().S,g=s.groups.find(x=>x.id===group);assert(g,"Choose an army");
 const z=accessDiagnostic(s,g.owner);if(!z.ix.has(to)||g.hex===to||z.imp(z.ix.get(to))||z.denied(z.ix.get(to)))throw Error(routeDiagnosis(s,g.owner,g.hex,to));
 if(z.contacts.has(g.hex)||z.sieges.has(g.hex))throw Error("Army at "+g.hex+" is in hostile contact or a siege. Resolve contact or use Retreat army first.");
 const r=S.route(s,g.owner,g.hex,to);if(!r?.edges)throw Error(routeDiagnosis(s,g.owner,g.hex,to));
 let path=[],cost=0,demand=S.demand(s,g),budget=Math.min(s.rules.movement-g.spent,s.rules.monthDays-g.marchDays);
 for(let i=1;i<r.path.length;i++){let n=S.edge(s,r.path[i-1],r.path[i]);if(cost+n>budget||!hungry&&(cost+n)*demand>g.stock)break;cost+=n;path.push(r.path[i])}
 if(!path.length){const first=S.edge(s,r.path[0],r.path[1]);throw Error(budget<first?"Not enough movement: first hex costs "+first+" MP; "+budget+" remain this month.":"Not enough carried food: first hex needs "+M.fmt(first*demand)+" units; army carries "+M.fmt(g.stock)+". Load supplies at a permitted depot.")}
 return {route:r,path,cost,hungry:cost*demand>g.stock,food:cost*demand,demand,budget};
}
function routeFreight(w,a,b){
 const s=w.state,S=E.context().S,r=S.route(s,a.owner,a.hex,b.hex,{freight:true});if(!r?.edges)throw Error(routeDiagnosis(s,a.owner,a.hex,b.hex,true));assert(r.edges<=s.rules.freightRange,"Route exceeds freight range ("+s.rules.freightRange+" hexes)");return r
}
function summarize(w,next){
 const a=w.state,b=next.state,e=b.events.at(-1),lines=[specs[e.kind]??e.kind,"Turn "+a.turn+" · "+e.reason];
 const compare=(before,after,fields,label)=>{for(const x of after){let old=before.find(y=>y.id===x.id);if(!old){lines.push(label+" "+x.id+" created at "+(x.hex??"—"));old={}}const delta=fields.filter(k=>old[k]!==x[k]).map(k=>k+" "+(old[k]??"—")+" → "+(x[k]??"—"));if(delta.length)lines.push(label+" "+x.id+": "+delta.join("; "))}for(const x of before)if(!after.some(y=>y.id===x.id))lines.push(label+" "+x.id+" removed")};
 compare(a.groups,b.groups,["hex","stock","capacity","spent","marchDays","shortage"],"Army");compare(a.sites,b.sites,["owner","stock","capacity","recruited"],"Site");
 if(e.kind==="march")lines.push("Actual march: "+e.traversed.join(" → ")+(e.halted?" (halted by contact)":""));
 if(e.moves?.length){lines.push("Explicit lot quantities: "+M.fmt(e.moves.reduce((n,x)=>n+x.quantity,0))+" across "+e.moves.length+" lots");for(const m of e.moves){const l=a.roster.lots.find(x=>x.id===m.lotId),c=a.roster.cohorts.find(x=>x.id===l?.cohortId);lines.push("  "+m.quantity+" × "+(c?M.troopName(c):m.lotId)+" · "+(l?.status??"")+" @ "+(l?.place??"unplaced")+(m.to?" → "+m.to:""))}}
 if(e.quantity!==undefined)lines.push("Quantity: "+M.fmt(e.quantity));
 for(const k of ["evidence","transportEvidence","relation","a","b","actor","owner","transit","supply","stockId","status","planId","siege","toPlace","newOwner"])if(e[k]!==undefined)lines.push(k+": "+e[k]);
 if(e.plans?.length)for(const p of e.plans)lines.push("Recovery "+p.id+": "+p.quantity+" to "+p.to+" on day "+p.due);
 const totals=s=>{let m={};for(const l of s.roster.lots){let key=l.owner+" / "+l.status;m[key]=(m[key]??0)+l.quantity}return m},x=totals(a),y=totals(b);
 for(const key of new Set([...Object.keys(x),...Object.keys(y)]))if((x[key]??0)!==(y[key]??0))lines.push(key+": "+M.fmt(x[key]??0)+" → "+M.fmt(y[key]??0));
 if(a.sieges.length!==b.sieges.length||JSON.stringify(a.sieges)!==JSON.stringify(b.sieges))lines.push("Sieges: "+b.sieges.map(z=>z.id+" "+z.status).join(", "));
 if(e.kind==="diplomacy"){const D=E.module("./diplomacy.cjs"),r=e.result;lines.push("Diplomatic "+e.action+" · "+(r.outcome??"recorded"));if(r.total!==null&&r.total!==undefined)lines.push("Dice: "+e.dice.join(" + ")+"; modifier "+r.modifier+"; total "+r.total);lines.push("Goodwill → "+D.attitudes[r.attitudeAfter+2]+" ("+r.attitudeAfter+")");if(e.terms)lines.push("Terms: "+e.terms);if(r.agreement)lines.push("Participation: "+D.levels[e.level]+"; review turn "+(e.expires??"unscheduled"));for(const x of b.relations){let old=a.relations.find(y=>[y.a,y.b].includes(x.a)&&[y.a,y.b].includes(x.b));if(old?.kind!==x.kind)lines.push(x.a+" / "+x.b+": "+(old?.kind??"neutral")+" → "+x.kind)}for(const x of b.permissions){let old=a.permissions.find(y=>y.actor===x.actor&&y.owner===x.owner);if(old?.transit!==x.transit||old?.supply!==x.supply)lines.push(x.actor+" in "+x.owner+": transit "+x.transit+", supply "+x.supply)}}
 const contacts=E.context().S.contacts(b);if(contacts.length)lines.push("Hostile contacts: "+contacts.map(c=>c.hex).join(", "));
 return lines.join("\n");
}
function create(panel,hooks){
 const doc=document,el=(tag,text)=>{let n=doc.createElement(tag);if(text!==undefined)n.textContent=text;return n},btn=(text,fn)=>{let n=el("button",text);n.type="button";n.addEventListener("click",fn);return n};
 let base=null,kind="march",form=null,fields={},moves=[],route=null,context=null,showAccess=false,marchRoute=null;
 const fix=el("div");fix.className="order-fix";
 const select=el("select"),body=el("div"),notice=el("p"),routeInfo=el("p"),preview=btn("Check order",submit),reset=btn("Reset form",()=>render());
 select.id="order-kind";body.id="order-fields";notice.id="order-error";notice.setAttribute("role","status");routeInfo.id="route-info";preview.id="order-preview";
 const help=el("p");help.className="order-help";panel.append(select,help,body,routeInfo,notice,fix,preview,reset);
 select.addEventListener("change",()=>{kind=select.value;render()});
 function row(label,input){let l=el("label");l.className="order-field";const title=el("span",label),tip=fieldHelp[input.id?.replace("order-","")];if(tip){title.title=tip;input.title=tip}l.append(title,input);body.append(l);return input}
 function choice(key,label,options,preferred,onChange){
  const s=el("select");s.id="order-"+key;for(const [v,t] of options){let o=el("option",t);o.value=v;s.append(o)}
  if(options.some(x=>x[0]===preferred))s.value=preferred;else s.value=options[0]?.[0]??"";
  fields[key]=s;row(label,s);if(onChange)s.addEventListener("change",onChange);return s
 }
 function input(key,label,value="",type="text",min=0,max){
  const n=el("input");n.id="order-"+key;n.type=type;n.value=String(value);if(type==="number"){n.min=String(min);n.step="1";if(max!==undefined)n.max=String(max)}
  fields[key]=n;row(label,n);return n
 }
 const value=k=>fields[k]?.value??"",quantity=(k,min=0)=>num(value(k),min),required=k=>{let v=value(k).trim();assert(v,"Required: "+k);return v};
 function check(key,label,checked=false){const n=el("input");n.id="order-"+key;n.type="checkbox";n.checked=checked;fields[key]=n;row(label,n);return n}
 function lots(items,label="Choose quantities",cap=null){
  let title=el("h3",label+" ("+items.length+" lots)"),tools=el("div"),table=el("div"),summary=el("p");
  tools.className="lot-tools";table.className="order-lots";summary.className="lot-summary";summary.setAttribute("role","status");
  const search=el("input");search.type="search";search.placeholder="Search troops, roles, pools…";search.setAttribute("aria-label","Filter troops");tools.append(search);
  const domain=el("select");domain.setAttribute("aria-label","Filter by domain");for(const [v,t] of [["","All assets"],["personnel","Personnel"],["creature","Creatures and mounts"],["hardware","Equipment"],["nonfield","Nonfield"]]){let o=el("option",t);o.value=v;domain.append(o)}domain.value="";tools.append(domain);body.append(title,tools,summary,table);moves=[];
  function refreshTotal(){const n=moves.reduce((a,x)=>a+(Number(x.input.value)||0),0);summary.textContent="Selected: "+M.fmt(n)+(cap===null?" assets":" / "+M.fmt(cap)+" remaining recruitment capacity")+(cap!==null&&n>cap?" — exceeds capacity":"");summary.classList.toggle("over-cap",cap!==null&&n>cap)}
  for(const group of ["personnel","creature","hardware","nonfield"]){let section=el("div");section.className="lot-group";section.append(el("h4",({personnel:"Personnel",creature:"Creatures and mounts",hardware:"Equipment",nonfield:"Nonfield"})[group]));
   for(const l of items.filter(x=>x.cohort.domain===group).sort((a,b)=>M.troopName(a.cohort).localeCompare(M.troopName(b.cohort))||a.id.localeCompare(b.id))){let n=el("input");n.type="number";n.min="0";n.max=String(l.quantity);n.step="1";n.value="0";let name=M.troopName(l.cohort);n.setAttribute("aria-label","Quantity for "+name+" "+l.id);
    let line=el("label"),info=el("span");line.className="lot-choice";info.append(el("strong",name),el("small",l.status+" · "+M.fmt(l.quantity)+" available"));line.append(info,n);section.append(line);moves.push({lot:l,input:n,line,section,search:(name+" "+l.id+" "+l.status).toLowerCase()});n.addEventListener("input",refreshTotal);n.addEventListener("change",refreshTotal)}
   if(section.children.length>1)table.append(section)
  }
  function filter(){const q=search.value.toLowerCase().trim();for(const x of moves)x.line.hidden=!!(q&&!x.search.includes(q)||domain.value&&x.lot.cohort.domain!==domain.value);for(const section of table.children)if(section.className==="lot-group")section.hidden=!moves.some(x=>x.section===section&&!x.line.hidden)}
  search.addEventListener("input",filter);domain.addEventListener("change",filter);if(!items.length)table.append(el("p","No eligible lots here. Choose another location or order."));
  const actions=el("div");actions.className="order-actions";actions.append(btn(cap===null?"Select all shown":"Select shown up to capacity",()=>{let left=cap===null?Infinity:Math.max(0,cap-moves.filter(x=>x.line.hidden).reduce((n,x)=>n+(Number(x.input.value)||0),0));for(const x of moves.filter(x=>!x.line.hidden)){const n=Math.min(left,x.lot.quantity);x.input.value=String(n);left-=n}refreshTotal()}),btn("Clear",()=>{for(const x of moves)x.input.value="0";refreshTotal()}));body.append(actions);refreshTotal()
 }
 function selectedMoves(){const a=moves.map(x=>({lotId:x.lot.id,quantity:num(x.input.value||"0")})).filter(x=>x.quantity>0);assert(a.length,"Select at least one lot quantity");for(const m of a)assert(m.quantity<=moves.find(x=>x.lot.id===m.lotId).lot.quantity,"Selected quantity exceeds lot");return a}
 function render(keep={}){
  body.replaceChildren();help.textContent=orderHelp[kind]??"Choose where and what, then check the order before you confirm.";notice.textContent="";fix.replaceChildren();routeInfo.textContent="";fields={};moves=[];route=null;marchRoute=null;hooks.route([],[]);hooks.access?.(null);
  if(!base)return;const s=base.state,C=E.context().C,S=E.context().S,actor=base.actor,own=x=>!actor||x.owner===actor,gs=s.groups.filter(own),ds=s.sites.filter(own);
  const names=root.EVSMapModel?.armyNames(s),labelG=g=>(names?.get(g.id)??g.owner)+" · "+g.id+" @ "+g.hex,labelD=d=>(d.name??d.id)+" · "+d.owner+" @ "+d.hex;
  const opts=(a,label)=>a.map(x=>[x.id,label(x)]),preferred=(key,defaultVal)=>keep[key]??defaultVal;
  const changed=()=>render(Object.fromEntries(Object.entries(fields).map(([k,n])=>[k,n.type==="checkbox"?n.checked:n.value])));
  const group=(key="group",list=gs,label="Army")=>{let n=choice(key,label,opts([...list].sort((a,b)=>a.owner.localeCompare(b.owner)||a.id.localeCompare(b.id,undefined,{numeric:true})),labelG),preferred(key,context?.type==="army"?context.id:undefined),changed);return list.find(x=>x.id===n.value)};
  const site=(key="site",list=ds,label="Settlement")=>{let n=choice(key,label,opts(list,labelD),preferred(key,context?.type==="site"?context.id:undefined),changed);return list.find(x=>x.id===n.value)};
  const places=[...gs.map(g=>({id:"group:"+g.id,hex:g.hex,owner:g.owner,label:labelG(g)})),...ds.map(d=>({id:"site:"+d.id,hex:d.hex,owner:d.owner,label:labelD(d)}))];
  // Copying every lot of a long campaign takes a while, and few orders need them.
  let copied=null;const allLots=()=>copied??=C.lots(base);
  const at=(p,status,owner)=>allLots().filter(l=>l.place===p&&status.includes(l.status)&&!l.package&&(!owner||l.owner===owner));
  const evidence=(label="Reason, for the record")=>input("evidence",label,preferred("evidence",""));
  let g,d,a,b,l,z;
  if(referee.has(kind)&&actor){notice.textContent="Set Control to Referee to give this order.";return}
  if(s.phase!=="setup"&&["deploy","seal"].includes(kind)){notice.textContent="Initial setup is already sealed.";return}
  switch(kind){
   case "march":
    g=group();if(!g)break;const access=check("showAccess","Highlight land where "+g.owner+" lacks passage",showAccess);access.addEventListener("change",()=>{showAccess=access.checked;hooks.access?.(showAccess?g.owner:null)});hooks.access?.(showAccess?g.owner:null);input("to","Destination hex (q,r) — click map or type",preferred("to",g.hex));body.append(btn("Use selected map hex",()=>{let h=hooks.location();if(h)fields.to.value=h;else notice.textContent="Select a hex first."}));
    marchRoute=()=>{fix.replaceChildren();try{notice.textContent="";route=planMarch(base,g.id,value("to").replace(/\s/g,""));fields.steps.max=String(route.path.length);fields.steps.value=String(route.path.length);routeInfo.textContent=route.route.edges+" hexes / "+route.route.nominalMiles+" miles total; "+route.path.length+" affordable this month, "+route.cost+" movement, "+M.fmt(route.food)+" food; "+(route.budget-route.cost)+" MP left after"+(route.path.length<route.route.path.length-1?" (next hex costs more than remains, or food runs short)":"")+".";hooks.route(route.route.path,route.path);return true}catch(e){route=null;notice.textContent=e.message;routeInfo.textContent="";hooks.route([],[]);showAccess=true;access.checked=true;hooks.access?.(g.owner);
     const owners=hooks.grantPassage?passageOwners(base.state,g.owner,g.hex,value("to").replace(/\s/g,"")):[];
     if(owners.length){if(base.actor)fix.append(el("p","Set Control to Referee to allow passage through "+owners.join(", ")+"."));else fix.append(btn("Allow passage through "+owners.join(", "),()=>{try{hooks.grantPassage(g.owner,owners,g.id,value("to").replace(/\s/g,""))}catch(x){notice.textContent=x.message}}))}
     return false}};
    body.append(btn("Calculate route",()=>marchRoute()));fields.to.addEventListener("change",()=>marchRoute());
    input("steps","Hexes to march (0 = maximum affordable)",preferred("steps",0),"number");if(keep.to&&keep.to!==g.hex)marchRoute();
    if(at("group:"+g.id,mobile).some(l=>l.cohort.domain==="hardware"))input("transportEvidence","Feasible hardware transport evidence",preferred("transportEvidence",""));
    break;
   case "retreat":g=group();if(g){const h=s.hexes.find(x=>x.id===g.hex);choice("to","Adjacent retreat hex",opts(s.hexes.filter(x=>S.dist(x,h)===1),x=>x.id+" · "+x.terrain+" · "+(x.owner??"unassigned")),preferred("to"));}break;
   case "occupy":group();break;
   case "form":case "garrison":d=site();if(d){input("newGroup","New army ID",preferred("newGroup","army-"+(s.events.length+1)));input("capacity","Carrying capacity (maximum food units)",preferred("capacity",10000),"number");input("stock","Initial food (transferred from settlement)",preferred("stock",0),"number");lots(at("site:"+d.id,["ready","regrouping","wounded","damaged"],d.owner))}break;
   case "recruit":case "deploy":d=site();if(d){evidence();lots(kind==="deploy"?allLots().filter(l=>!l.place&&l.owner===d.owner&&["inactive","ready"].includes(l.status)):at("site:"+d.id,["inactive"],d.owner),"Choose recruits",kind==="recruit"?d.recruitCap-d.recruited:null);if(kind==="recruit")routeInfo.textContent="Recruitment remaining: "+M.fmt(d.recruitCap-d.recruited)}break;
   case "transfer":{let x=choice("from","Origin",opts(places,p=>p.label),preferred("from",context?.type==="army"?"group:"+context.id:context?.type==="site"?"site:"+context.id:undefined),changed);a=places.find(p=>p.id===x.value);if(a){choice("to","Co-located destination",opts(places.filter(p=>p.id!==a.id&&p.owner===a.owner&&p.hex===a.hex),p=>p.label),preferred("to"));lots(at(a.id,mobile,a.owner))}}break;
   case "split":g=group();if(g){input("newGroup","Detachment ID",preferred("newGroup","detachment-"+(s.events.length+1)));input("capacity","Transferred capacity",preferred("capacity",Math.floor(g.capacity/2)),"number",1,g.capacity);input("stock","Transferred food",preferred("stock",Math.floor(g.stock/2)),"number",0,g.stock);lots(at("group:"+g.id,mobile,g.owner))}break;
   case "merge":g=group();if(g)group("into",gs.filter(x=>x.id!==g.id&&x.hex===g.hex&&x.owner===g.owner),"Merge into");break;
   case "load":case "unload":case "disband":g=group();if(g){d=site("site",ds.filter(x=>x.hex===g.hex),"Co-located site");if(kind!=="disband")input("quantity","Food quantity",preferred("quantity",1),"number",1)}break;
   case "demobilize":g=group();if(g){d=site("site",ds.filter(x=>x.hex===g.hex&&x.owner===g.owner),"Own depot in this hex");input("package","Reserve package ID",preferred("package","reserve-"+g.id+"-t"+s.turn));const whole=check("whole","Stand down the whole army",keep.whole??true);whole.addEventListener("change",()=>changed());
    if(!whole.checked){input("returnSP","Food returned to the depot (blank = the least allowed)",preferred("returnSP",""),"number");lots(at("group:"+g.id,["ready"],g.owner),"Ordinary foot to stand down")}
    const P=root.EVSPlay;if(d&&P?.standDownQuote&&whole.checked){const q=P.standDownQuote(base,{group:g.id,site:d.id});routeInfo.textContent=M.fmt(q.personnel)+" personnel and "+M.fmt(q.hardware)+" equipment go inactive at "+q.siteName+"; "+M.fmt(q.creatures)+" animals stay with the package and eat "+M.fmt(q.animalUpkeepPerMonthSP)+" food a month. "+M.fmt(q.carriedSP)+" food returns to the depot ("+M.fmt(q.depotRoomSP)+" room). Saves "+M.fmt(q.reliefPerMonthSP)+" food a month. Recall possible from "+q.eligibleDate+"."+(q.issue?" Blocked: "+q.issue:"")}
    else routeInfo.textContent="Stand-down happens at a clean month boundary: an army that has marched this month waits for next month."}break;
   case "remobilize-package":{const P=root.EVSPlay,ps=P?.reserves?P.reserves(base,actor):[];const n=choice("package","Reserve package",opts(ps,x=>x.id+" · "+x.siteName+" · "+M.fmt(x.personnel)+" personnel"+(x.canRecall?"":" · "+x.blockers.join("; "))),preferred("package",context?.type==="site"?ps.find(x=>x.site===context.id)?.id:undefined),changed);z=ps.find(x=>x.id===n.value);if(!z)break;
    input("newGroup","New army ID",preferred("newGroup","recalled-"+z.fromGroup));const whole=check("whole","Recall the whole package",keep.whole??true);whole.addEventListener("change",()=>changed());
    if(!whole.checked)lots(allLots().filter(l=>l.package===z.id&&l.place==="site:"+z.site),"Ordinary foot to recall");
    routeInfo.textContent=M.fmt(z.personnel)+" personnel, "+M.fmt(z.creatures)+" animals, "+M.fmt(z.hardware)+" equipment at "+z.siteName+" (stood down "+z.stoodDown+"). Whole recall loads a 60-day carry of "+M.fmt(z.needSP)+" food; the depot holds "+M.fmt(z.depotSP)+". Eligible "+z.eligibleDate+"."}break;
   case "aid":a=site("from",ds.filter(x=>!actor||x.owner===actor),"Depot sending the food");if(a){b=site("to",s.sites.filter(x=>x.owner!==a.owner),"Depot receiving it (another faction)");input("quantity","Food",preferred("quantity",1000),"number",1);input("reserveDays","Donor reserve horizon (days, at least 30)",preferred("reserveDays",30),"number",30);input("committedSP","Food already promised elsewhere",preferred("committedSP",0),"number");input("authorization","Authorisation ID (single use)",preferred("authorization","aid-"+(s.events.length+1)));evidence("Donor consent (who approved this shipment)");
    const P=root.EVSPlay;if(b&&P?.aidQuote)body.append(btn("Check aid",()=>{try{const q=P.aidQuote(base,{from:a.id,to:b.id,quantity:quantity("quantity",1),reserveDays:quantity("reserveDays",30),committedSP:quantity("committedSP"),authorization:value("authorization"),evidence:value("evidence")||"check"});routeInfo.textContent=q.donor+" holds "+M.fmt(q.donorSP)+" food, keeps "+M.fmt(q.protectedSP)+" protected, can give "+M.fmt(q.availableSP)+"; recipient room "+M.fmt(q.recipientRoomSP)+(q.edges!==null?"; "+q.edges+" freight hexes":"")+"."+(q.issue?" Blocked: "+q.issue:"")}catch(e){notice.textContent=e.message}}))}break;
   case "peace-terms":input("enabled","On (1) or off (0)",preferred("enabled",s.peaceTerms?1:0),"number",0,1);evidence("Owner decision for this setting");routeInfo.textContent=s.peaceTerms?"Now: Good and Evil never negotiate.":"Now: any two peoples can make peace.";break;
   case "hunger-losses":input("enabled","On (1) or off (0)",preferred("enabled",s.hunger?1:0),"number",0,1);evidence("Owner decision for this setting");routeInfo.textContent=s.hunger?"Now: an army without food loses "+s.hunger.permille/10+"% of its fit soldiers a month.":"Now: an army without food loses "+s.rules.attritionPermille/10+"% of its fit soldiers a month, and they all come back.";break;
   case "great-rivers":input("enabled","On (1) or off (0)",preferred("enabled",s.rivers?1:0),"number",0,1);evidence("Owner decision for this setting");routeInfo.textContent=s.rivers?"Now: crossing a great river takes "+s.rivers.days+" days more.":"Now: great rivers don't slow armies.";break;
   case "winter":input("enabled","On (1) or off (0)",preferred("enabled",s.winter?1:0),"number",0,1);evidence("Owner decision for this setting");routeInfo.textContent=s.winter?"Now: armies march on "+s.winter.days+" days a month in winter.":"Now: armies march as far in winter as in summer.";break;
   case "supply-raids":input("enabled","On (1) or off (0)",preferred("enabled",s.raids?1:0),"number",0,1);evidence("Owner decision for this setting");routeInfo.textContent=s.raids?"Now: raiders stop food on the road, from "+s.raids.floor+" men up.":"Now: nobody raids supply roads.";break;
   case "camp-sickness":input("enabled","On (1) or off (0)",preferred("enabled",s.camps?1:0),"number",0,1);evidence("Owner decision for this setting");routeInfo.textContent=s.camps?"Now: "+s.camps.sick/10+"% of a crowded camp falls ill each month.":"Now: nobody falls ill in camp.";break;
   case "garrison-food":input("enabled","On (1) or off (0)",preferred("enabled",s.garrisonFood?1:0),"number",0,1);evidence("Owner decision for this setting");routeInfo.textContent=s.garrisonFood?"Now: a fortress keeps a quarter of its storehouse for its garrison.":"Now: any army may empty a fortress's storehouse.";break;
   case "forward-depots":input("enabled","On (1) or off (0)",preferred("enabled",s.forwardDepots?1:0),"number",0,1);evidence("Owner decision for this setting");routeInfo.textContent=s.forwardDepots?"Now: armies may build depots on enemy land.":"Now: depots only on own or permitted land.";break;
   case "captured-output":input("permille","Share of normal output (per thousand; 500 = half)",preferred("permille",s.military?.captured?.permille??500),"number",0,1000);evidence("Owner decision for this setting");routeInfo.textContent=s.military?.captured?"Now: "+s.military.captured.permille/10+"% of normal output.":"Captured settlements give their new owner nothing in this campaign.";break;
   case "supply-trains":input("rangeKm","Direct supply range (km along the route, 0 = off)",preferred("rangeKm",s.trains?.rangeKm??100),"number",0,400);input("lossPermillePer100km","Train consumption per 100 km (per thousand; 100 = 10%)",preferred("lossPermillePer100km",s.trains?.lossPermillePer100km??100),"number",0,1000);input("haulage","Depot freight hauled by trains, no flat edge cap (1 = yes, 0 = old 100k/edge cap)",preferred("haulage",s.trains?.haulage?1:0),"number",0,1);input("enemyLand","Trains may cross enemy land that no enemy army or fortress guards (1 = yes, 0 = no)",preferred("enemyLand",s.trains?.enemyLand?1:0),"number",0,1);evidence("Owner decision for these settings");routeInfo.textContent=s.trains?"Now: "+s.trains.rangeKm+" km, "+s.trains.lossPermillePer100km/10+"% per 100 km; trains have eaten "+M.fmt(s.trains.consumedByTrainsSP)+" food so far.":"Supply trains are off in this campaign.";break;
   case "freight":a=site("from",ds,"From depot");if(a){b=site("to",ds.filter(x=>x.id!==a.id),"To depot");input("quantity","Food quantity",preferred("quantity",1),"number",1,a.stock);if(b)body.append(btn("Calculate freight route",()=>{try{let r=routeFreight(base,a,b);routeInfo.textContent=r.edges+" hexes · "+r.cost+" route cost";hooks.route(r.path,r.path.slice(1))}catch(e){notice.textContent=e.message}}))}break;
   case "depot":g=group();if(g){input("newSite","New depot ID",preferred("newSite","depot-"+(s.events.length+1)));input("capacity","Capacity",preferred("capacity",10000),"number",1);input("stock","Initial food",preferred("stock",0),"number");evidence()}break;
   case "siege":case "capture-site":case "surrender-site":case "burn-depot":g=group();if(g){d=site("site",s.sites.filter(x=>x.hex===g.hex),"Local settlement");if(kind==="siege")input("siege","Siege ID",preferred("siege","siege-"+(s.events.length+1)));else evidence();if(kind==="surrender-site"&&d){let local=new Set([...s.groups.filter(x=>x.hex===d.hex).map(x=>"group:"+x.id),...s.sites.filter(x=>x.hex===d.hex).map(x=>"site:"+x.id)]);lots(allLots().filter(l=>local.has(l.place)&&l.owner===d.owner&&[...mobile,"inactive"].includes(l.status)&&l.cohort.domain!=="nonfield"&&l.cohort.kind!=="administrative"))}}break;
   case "lift-siege":choice("siege","Active siege",opts(s.sieges.filter(x=>x.status==="active"&&(!actor||actor===x.attacker)),x=>x.id+" · "+x.site),preferred("siege"));break;
   case "relation":choice("a","Faction A",s.factions.map(x=>[x,x]),preferred("a",context?.type==="faction"?context.id:undefined),changed);choice("b","Faction B",s.factions.filter(x=>x!==value("a")).map(x=>[x,x]),preferred("b"));choice("relation","Relationship",["hostile","neutral","allied"].map(x=>[x,x]),preferred("relation","neutral"));evidence();break;
   case "permission":choice("owner","Granting faction",(actor?[actor]:s.factions).map(x=>[x,x]),preferred("owner"),changed);choice("actor","Receiving faction",s.factions.filter(x=>x!==value("owner")).map(x=>[x,x]),preferred("actor"),changed);{let prior=s.permissions.find(p=>p.owner===value("owner")&&p.actor===value("actor"));check("transit","Allow military transit",prior?.transit??false);check("supply","Allow supply",prior?.supply??false);check("construction","Allow depots to be built there (needs passage and supplies)",prior?.construction??false);}evidence();break;
   case "draft":d=site();if(d){input("stockId","External stock ID",preferred("stockId","draft-"+(s.events.length+1)));input("quantity","Draft animals",preferred("quantity",1),"number",1);evidence("Where the animals come from")}break;
   case "disposition":case "prisoner":case "schedule":{
    const eligible=allLots().filter(l=>l.place&&(kind==="prisoner"?l.status==="captured":own(l)&&(kind==="schedule"?["wounded","regrouping","damaged"].includes(l.status):!["committed","captured","dead","destroyed"].includes(l.status))));
    const n=choice("lotId","Troops or equipment",opts(eligible,l=>M.troopName(l.cohort)+" · "+l.owner+" · "+l.status+" · "+l.quantity+" @ "+l.place),preferred("lotId"),changed);l=eligible.find(x=>x.id===n.value);if(!l)break;
    input("quantity","Quantity",preferred("quantity",l.quantity),"number",1,l.quantity);evidence();
    if(kind==="schedule"){input("planId","Recovery plan ID",preferred("planId","recovery-"+(s.events.length+1)));input("due","Due campaign day",preferred("due",s.day+30),"number",s.day);routeInfo.textContent="Recovery to "+({wounded:"regrouping",regrouping:"ready",damaged:"ready"})[l.status]}
    else{const allowed=E.module("./battle_components.cjs").allowed(l.cohort.domain).filter(x=>x!=="captured"&&x!==l.status&&(kind!=="prisoner"||x!=="unassessed"));choice("status","Resulting status",(kind==="disposition"?["inactive",...allowed].filter(x=>x!==l.status):allowed).map(x=>[x,x]),preferred("status"));
     if(kind==="prisoner"){if(l.cohort.domain==="hardware"&&l.custodian!=="unknown")check("appropriation","Take captured equipment into use (your ruling)");choice("toPlace","Local custody destination",opts(places,p=>p.label),preferred("toPlace"))}
    }break}
   case "cancel-plan":choice("planId","Pending recovery plan",opts(s.roster.plans.filter(p=>p.status==="pending"&&(!actor||s.roster.lots.find(l=>l.id===p.lotId)?.owner===actor)),p=>p.id+" · "+p.quantity+" due "+p.due),preferred("planId"));break;
   case "cancel-battle":choice("battleId","Reserved battle",opts(s.engagements.filter(x=>x.status==="reserved"),x=>x.id+" @ "+x.hex),preferred("battleId"));break;
  }
  if(!body.children.length&&kind!=="seal"&&!notice.textContent)notice.textContent="No eligible location or stock. Select another order or faction.";
 }
 function build(){
  const s=base.state,e={kind,reason:"Browser strategic order: "+specs[kind]},g=s.groups.find(x=>x.id===value("group")),d=s.sites.find(x=>x.id===value("site"));
  const pick=(...keys)=>{for(const k of keys)e[k]=required(k)},quant=(...keys)=>{for(const k of keys)e[k]=quantity(k)},evidence=()=>{e.evidence=required("evidence")};
  switch(kind){
   case "march":pick("group");{const p=planMarch(base,g.id,required("to").replace(/\s/g,"")),n=quantity("steps")||p.path.length;assert(n<=p.path.length,"Requested steps exceed affordable route");e.path=p.path.slice(0,n);if(fields.transportEvidence)e.transportEvidence=required("transportEvidence");hooks.route(p.route.path,e.path)}break;
   case "retreat":pick("group","to");break;case "occupy":pick("group");break;
   case "form":case "garrison":pick("site");e.group=required("newGroup");quant("capacity","stock");e.moves=selectedMoves();break;
   case "recruit":case "deploy":pick("site");evidence();e.moves=selectedMoves();if(kind==="recruit")assert(e.moves.reduce((n,m)=>n+m.quantity,0)<=d.recruitCap-d.recruited,"That is more than can be recruited here. Choose fewer.");break;
   case "transfer":pick("from","to");e.moves=selectedMoves();break;
   case "split":pick("group","newGroup");quant("capacity","stock");e.moves=selectedMoves();break;
   case "merge":pick("group","into");break;
   case "disband":case "load":case "unload":pick("group","site");if(kind!=="disband")e.quantity=quantity("quantity",1);break;
   case "demobilize":pick("group","site","package");if(!fields.whole.checked){e.moves=selectedMoves();if(value("returnSP").trim())e.returnSP=quantity("returnSP")}e.policy="p03-owner-2026-12-20";{const ops=root.EVSCommand?.data?root.EVSCommand.data(base).operations.filter(o=>!o.paused&&o.kind!=="mobilize"&&o.members.some(m=>m.id===e.group)):[];assert(!ops.length,"Remove or pause "+ops.map(o=>o.name).join(", ")+" first: the army is carrying out an order")}break;
   case "remobilize-package":{pick("package");e.group=required("newGroup");e.site=s.packages.find(p=>p.id===e.package).site;if(!fields.whole.checked)e.moves=selectedMoves();e.policy="p03-owner-2026-12-20"}break;
   case "aid":{pick("from","to","authorization");e.quantity=quantity("quantity",1);e.reserveDays=quantity("reserveDays",30);e.committedSP=quantity("committedSP");const a=s.sites.find(x=>x.id===e.from);e.consent={donor:a.owner,evidence:required("evidence")};e.path=routeFreight(base,a,s.sites.find(x=>x.id===e.to)).path;e.policy="p03-owner-2026-12-20";hooks.route(e.path,e.path.slice(1))}break;
   case "peace-terms":e.policy="good-and-evil-2026-12-24";e.enabled=quantity("enabled")===1;evidence();break;
   case "hunger-losses":e.policy="hunger-losses-2026-12-28";e.enabled=quantity("enabled")===1;if(e.enabled){e.permille=120;e.gone=500}evidence();break;
   case "great-rivers":if(quantity("enabled")===1)Object.assign(e,root.EVSPlay.riverOrder(base));else{e.policy="great-rivers-2026-12-28";e.enabled=false}evidence();break;
   case "winter":e.policy="winter-2026-12-28";e.enabled=quantity("enabled")===1;evidence();break;
   case "supply-raids":e.policy="supply-raids-2026-12-30";e.enabled=quantity("enabled")===1;if(e.enabled){e.floor=50;e.perMan=400}evidence();break;
   case "camp-sickness":e.policy="camp-sickness-2026-12-28";e.enabled=quantity("enabled")===1;evidence();break;
   case "garrison-food":e.policy="garrison-food-2026-12-28";e.enabled=quantity("enabled")===1;evidence();break;
   case "forward-depots":e.policy="forward-depots-2026-12-23";e.enabled=quantity("enabled")===1;evidence();break;
   case "captured-output":e.policy="captured-output-2026-12-22";e.permille=quantity("permille");evidence();break;
   case "supply-trains":e.policy="supply-trains-2026-12-20";e.rangeKm=quantity("rangeKm");e.lossPermillePer100km=quantity("lossPermillePer100km");e.haulage=quantity("haulage")===1;if(quantity("enemyLand")===1)e.enemyLand=true;evidence();break;
   case "freight":pick("from","to");e.quantity=quantity("quantity",1);e.path=routeFreight(base,s.sites.find(x=>x.id===e.from),s.sites.find(x=>x.id===e.to)).path;hooks.route(e.path,e.path.slice(1));break;
   case "depot":pick("group");e.site=required("newSite");quant("capacity","stock");evidence();break;
   case "siege":pick("group","site","siege");break;
   case "capture-site":case "surrender-site":case "burn-depot":pick("group","site");evidence();if(kind==="surrender-site")e.moves=selectedMoves();break;
   case "lift-siege":pick("siege");e.actor=s.sieges.find(x=>x.id===e.siege).attacker;break;
   case "relation":pick("a","b","relation");evidence();break;
   case "permission":pick("owner","actor");e.transit=fields.transit.checked;e.supply=fields.supply.checked;e.construction=fields.construction.checked;evidence();break;
   case "draft":pick("site","stockId");e.faction=d.owner;e.quantity=quantity("quantity",1);evidence();break;
   case "disposition":e.moves=[{lotId:required("lotId"),quantity:quantity("quantity",1),to:required("status")}];evidence();break;
   case "prisoner":pick("lotId","status","toPlace");e.quantity=quantity("quantity",1);if(fields.appropriation?.checked)e.newOwner=s.roster.lots.find(l=>l.id===e.lotId).custodian;evidence();break;
   case "schedule":{const id=required("lotId"),l=s.roster.lots.find(x=>x.id===id);e.plans=[{id:required("planId"),lotId:id,quantity:quantity("quantity",1),to:({wounded:"regrouping",regrouping:"ready",damaged:"ready"})[l.status],due:quantity("due",s.day),evidence:required("evidence")}];break}
   case "cancel-plan":pick("planId");break;case "cancel-battle":pick("battleId");break;case "seal":break;
   default:throw Error("Unsupported order");
  }return e
 }
 function submit(){try{notice.textContent="";assert(base&&!hooks.pending(),"Confirm or cancel the plan below the map first.");const e=build();hooks.preview(e)}catch(e){notice.textContent=e.message}}
 function update(w,sel,pending){
  const changed=w!==base;if(changed){let priorGroup=value("group");base=w;context=sel;select.replaceChildren();if(w)for(const [label,keys] of Object.entries(groupsOfOrders)){const group=el("optgroup");group.label=label;for(const k of keys){if(["deploy","seal"].includes(k)&&w.state.phase!=="setup")continue;const n=el("option",specs[k]);n.value=k;group.append(n)}if(group.children.length)select.append(group)}select.value=kind;if(!select.value){kind="march";select.value=kind}render(kind==="march"&&priorGroup&&w?.state.groups.some(g=>g.id===priorGroup&&(!w.actor||g.owner===w.actor))?{group:priorGroup}:{})}
  const locked=!w||pending;select.disabled=locked;preview.disabled=locked;reset.disabled=locked;for(const n of body.querySelectorAll("input,select,button"))n.disabled=locked;
 }
 return {update,march:()=>kind==="march"&&fields.group?value("group"):null,routeReady:()=>kind==="march"&&!!route?.path?.length,selection(sel,hex){context=sel;if(kind==="march"&&fields.to&&hex&&hex!==base?.state.groups.find(x=>x.id===value("group"))?.hex){fields.to.value=hex;marchRoute?.()}},use(sel){context=sel;if(kind==="march"&&sel?.type==="army")showAccess=true;hooks.route([],[]);render()},setKind(k,values={}){if(specs[k]){kind=k;if(k==="march")showAccess=true;select.value=k;render(values)}},build,submit};
}
root.EVSOrders=Object.freeze({specs,passageOwners,planMarch,routeFreight,routeDiagnosis,accessDiagnostic,summarize,create});
})(globalThis);
