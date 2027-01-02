/* EVS campaign command workspace; previews use the shared transactional tray. */
(function(root){
"use strict";
const C=root.EVSCommand,M=root.EVSMapModel,realm=f=>M.realm(f);
function create(host,ctx){
 let w=null,locked=true,pending=false,form={kind:"assemble",name:"",filter:"all",target:"hex:76,19",custom:"76,19",radius:0,region:"",regionRadius:12,recruits:1000,autoLoad:true,ids:new Set()},coalitionName="",coalitionId="",coalitionFactions=new Set(),analysis=null,cache=null,quick={scope:"",kind:"march",target:"",radius:0,recruits:1000,excluded:new Set()},quickAnalysis=null,quickReport=null,quickRoutes=null,quickSupply=null;
 const node=(tag,text,cls)=>{let n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;return n},btn=(text,fn,cls)=>{let b=node("button",text,cls);b.type="button";b.disabled=locked;b.addEventListener("click",()=>safe(fn));return b},safe=fn=>{try{fn()}catch(e){ctx.message("Error: "+e.message)}};
 const fmt=M.fmt,append=(p,...c)=>{p.append(...c);return p};
 function label(text,control){return append(node("label",undefined,"command-field"),node("span",text),control)}
 function select(id,values,current,change){let e=node("select");e.id=id;e.disabled=locked;for(let [v,t] of values){let o=node("option",t);o.value=v;e.append(o)}e.value=values.some(x=>x[0]===current)?current:values[0]?.[0]??"";e.addEventListener("change",()=>{change(e.value);render()});return e}
 function input(id,value,change,type="text"){let e=node("input");e.id=id;e.type=type;e.value=String(value);e.disabled=locked; e.addEventListener("change",()=>change(e.value));return e}
 function check(text,checked,change){let b=node("input");b.type="checkbox";b.checked=checked;b.disabled=locked;b.addEventListener("change",()=>change(b.checked));return append(node("label",undefined,"command-check"),b,node("span",text))}
 function refreshPlan(next,msg){ctx.replace(next,msg);analysis=null;cache=null}
 function selection(){
  const s=w.state,p=C.data(w);let factions=[];
  if(form.filter.startsWith("faction:"))factions=[form.filter.slice(8)];
  if(form.filter.startsWith("coalition:"))factions=p.coalitions.find(c=>c.id===form.filter.slice(10))?.factions??[];
  const region=form.region.trim(),radius=Number(form.regionRadius);if(region&&(!s.hexes.some(h=>h.id===region)||!Number.isSafeInteger(radius)||radius<0))return [];
  return C.participants(w,{kind:form.kind,factions,center:region||null,radius:region&&Number.isInteger(radius)&&radius>=0?radius:null});
 }
 function chooseAll(){for(let a of selection())form.ids.add(a.id);render()}
 function run(id=null){const r=root.EVSLogistics?root.EVSLogistics.run(w,{only:id,policies:!id,stopOnContact:!!root.EVSPlay}):C.execute(w,id);analysis=r;cache=null;if(r.commands||r.next!==w){ctx.preview(r.next,C.summary(r),r.contact);return}if(r.contact&&ctx.contact){ctx.contact(r.contact);return}ctx.message(r.issues.length?"No orders executed — review the holds below.":"No further orders needed.");render()}
 // Army card: the everyday loop. Select an army on the map, choose where it goes, and approve the march together
 // with any passage or war it needs. Everything below still ends in ordinary engine orders and one shared preview.
 const O=root.EVSOrders,E=root.EVS,opOf=id=>C.data(w).operations.find(o=>!o.paused&&o.kind!=="mobilize"&&o.members.some(m=>m.id===id))??null;
 const mdl=()=>ctx.model?.()??null,nameOf=id=>mdl()?.armyName(id)??id,placeOf=hex=>mdl()?.placeName(hex)??hex,days=n=>fmt(n)+(n===1?" day":" days");
 const inOrder=xs=>xs.slice().sort((a,b)=>nameOf(a.id).localeCompare(nameOf(b.id),undefined,{numeric:true}));
 // Who is with the army but cannot fight, and when they can again.
 function unfit(g){
  const co=new Map(w.state.roster.cohorts.map(c=>[c.id,c])),n={regrouping:0,wounded:0},heroes=[],rule=root.EVSLogistics?.recovery?.(w);
  for(const l of w.state.roster.lots){if(l.place!=="group:"+g.id||!(l.status in n)||l.owner!==g.owner)continue;const c=co.get(l.cohortId);if(c.domain!=="personnel")continue;if(c.kind==="hero")heroes.push(root.EVSMapModel.troopName(c).replace(/\s*[([].*$/,"")+(l.status==="wounded"?" is wounded.":" was driven off and is on the way back."));else n[l.status]+=l.quantity}
  const back=k=>rule?.auto?", back after "+rule[k]+(rule[k]===1?" full month":" full months")+" with food":"",say=[n.regrouping?fmt(n.regrouping)+" scattered"+back("scattered"):"",n.wounded?fmt(n.wounded)+" wounded"+back("wounded"):""].filter(Boolean);
  return [say.length?"Not fit to fight: "+say.join("; ")+".":"",...heroes].filter(Boolean).join(" ");
 }
 const readyOf=id=>mdl()?.tally("group:"+id).readyPersonnel??0;
 const goalOf=o=>o.target.type==="group"?nameOf(o.target.id):placeOf(o.target.id);
 function hardware(ids){const cs=new Map(w.state.roster.cohorts.map(c=>[c.id,c])),places=new Set(ids.map(id=>"group:"+id));return w.state.roster.lots.some(l=>places.has(l.place)&&!["inactive","dead","destroyed","missing","unassessed"].includes(l.status)&&cs.get(l.cohortId)?.domain==="hardware")}
 const freshMove=()=>({lead:null,with:new Set(),pick:false,to:"",way:null,supply:false,attack:false,depot:null,plan:null,fail:null});
 let mv=freshMove(),listFaction="",listedFor="",moreOpen=false;
 const members=()=>[mv.lead,...mv.with].filter(id=>w.state.groups.some(g=>g.id===id));
 function follow(id){if(mv.lead===id)return;mv=freshMove();mv.lead=id;ctx.pickMode?.(false);ctx.route?.([])}
 function picking(on){mv.pick=on;ctx.pickMode?.(on)}
 function setDestination(hex){
  mv.to=hex;mv.frame=true;mv.withOpen=false;mv.join=true;mv.way=null;mv.attack=false;mv.supply=false;mv.plan=null;mv.fail=null;picking(false);render()
 }
 // Armies of the same people already on their way to attack the same place: by default the new ones join them, so that
 // the whole force goes in together instead of piecemeal.
 const allies=()=>{const g=w.state.groups.find(x=>x.id===mv.lead),mine=new Set(members());return w.actor!==null?[]:C.data(w).operations.filter(o=>!o.paused&&o.kind==="attack"&&o.radius===0&&o.target.type==="hex"&&o.target.id===mv.to).flatMap(o=>o.members).filter(m=>m.owner===g.owner&&!mine.has(m.id)&&w.state.groups.some(x=>x.id===m.id)).map(m=>m.id)};
 const joined=p=>p.attack&&mv.join!==false?allies():[];
 // Places where a depot is already about to be built.
 const planned=()=>{const g=w.state.groups.find(x=>x.id===mv.lead),built=new Set(w.state.sites.map(d=>d.hex));return [...new Set(C.data(w).operations.filter(o=>!o.paused&&o.base&&o.members.some(m=>m.owner===g.owner)).map(o=>o.target.id))].filter(h=>!built.has(h))};
 // What the chosen destination needs. "open" uses rights the army already has; "direct" is the shorter way that needs passage.
 function planMove(){
  const s=w.state,S=E.context().S,g=s.groups.find(x=>x.id===mv.lead),to=mv.to,h=s.hexes.find(x=>x.id===to);
  if(!h)return {error:"There is no hex "+to+" on this map."};
  if(to===g.hex)return {error:"The army is already there."};
  if(s.rules.terrainCost[h.terrain]==null)return {error:placeOf(to)+" is impassable ("+h.terrain+"). Choose a land hex."};
  const rel=(a,b)=>mdl().relation(a,b),others=s.groups.filter(x=>x.hex===to&&x.owner!==g.owner&&rel(g.owner,x.owner)!=="allied"),towns=[...new Set(s.sites.filter(d=>d.hex===to&&d.owner!==g.owner&&rel(g.owner,d.owner)!=="allied").map(d=>d.owner))],hostile=[...others.map(x=>x.owner),...towns].some(o=>rel(g.owner,o)==="hostile");
  // Marching on an enemy town is an attack even when no army is seen there: it is taken on arrival.
  const attack=hostile||mv.attack&&others.length+towns.length>0,war=attack?[...new Set([...others.map(x=>x.owner),...towns])].filter(o=>rel(g.owner,o)!=="hostile"):[];
  let view=s;if(war.length)view={...s,relations:[...s.relations.filter(r=>!(war.includes(r.a)&&r.b===g.owner||war.includes(r.b)&&r.a===g.owner)),...war.map(o=>({a:g.owner,b:o,kind:"hostile"}))]};
  const open=S.route(view,g.owner,g.hex,to),owners=O.passageOwners(view,g.owner,g.hex,to);let direct=null;
  if(owners.length){const granted={...view,permissions:[...view.permissions.filter(p=>!(p.actor===g.owner&&owners.includes(p.owner))),...owners.map(o=>({...view.permissions.find(p=>p.actor===g.owner&&p.owner===o),actor:g.owner,owner:o,transit:true,supply:false}))]},r=S.route(granted,g.owner,g.hex,to);if(r?.edges&&(!open?.edges||r.cost<open.cost))direct={...r,owners}}
  if(!open?.edges&&!direct)return {error:O.routeDiagnosis(view,g.owner,g.hex,to),others,towns,hostile};
  return {open:open?.edges?open:null,direct,others,towns,hostile,attack,war,view}
 }
 // Can the force be fed once it is there? If not, one army of several can stop short of it and build a depot.
 function staying(p){
  const L=root.EVSLogistics,ids=[...members(),...joined(p)],way=chosenWay(p),rights=way==="direct"&&mv.supply?p.direct.owners:[],k=JSON.stringify([ids,way,rights]);if(p.stay?.k===k)return p.stay;
  const at=p.view===w.state?w:{...w,state:p.view}; // a war this order declares already counts
  const out=L.outlook(at,ids,mv.to,{rights,sites:planned()}),short=!!out&&out.months<3,plan=short&&ids.length>1&&w.actor===null?L.supplyBase(at,ids,mv.to,{path:(way==="direct"?p.direct:p.open).path,rights}):null;
  const men=id=>readyOf(id),builder=plan?(members().length>1?members():ids).slice().sort((a,b)=>men(a)-men(b)||a.localeCompare(b))[0]:null;const extra=plan?plan.rights.filter(o=>!(way==="direct"&&p.direct.owners.includes(o)&&mv.supply)):[];return p.stay={k,out,short,plan,builder,extra}
 }
 const monthsText=n=>n>=root.EVSLogistics.OUTLOOK_MONTHS?"for as long as they stay":"for about "+n+(n===1?" month":" months");
 // Offered ticked for a march on the enemy, unticked elsewhere.
 const wantsDepot=p=>mv.depot??(p.attack||mdl().relation(w.state.groups.find(x=>x.id===mv.lead).owner,w.state.hexes.find(h=>h.id===mv.to)?.owner)==="hostile");
 // Would marching on without food take the army farther this month than the food it carries?
 function farther(g){const s=w.state,left=Math.min(s.rules.movement-g.spent,s.rules.monthDays-g.marchDays),cost=(chosenWay(mv.plan)==="direct"?mv.plan.direct:mv.plan.open).cost;return g.stock<E.context().S.demand(s,g)*Math.min(left,cost)}
 const chosenWay=p=>p.direct&&(!p.open||mv.way==="direct")?"direct":"open";
 function march(kind){
  const p=mv.plan,friends=joined(p),all=[...members(),...friends],stay=staying(p),depot=kind!=="now"&&stay.plan&&wantsDepot(p)?stay:null,ids=depot?all.filter(id=>id!==depot.builder):all,g=w.state.groups.find(x=>x.id===mv.lead),passage=chosenWay(p)==="direct"?p.direct.owners:[],supply=mv.supply&&passage.length>0,to=mv.to;
  const evidence=hardware(ids)?"Referee: engines and other hardware move broken down with the army's own draught teams and crews":undefined;
  if(kind==="now"||kind==="hungry"){ctx.marchNow({ids:members(),to,war:p.war,passage,supply,evidence,hungry:kind==="hungry"});return}
  const names=root.EVSReport.group(ids.map(nameOf)),steps=[(p.attack?"Attack at ":"March to ")+placeOf(to)+": "+names,...p.war.map(o=>"Declares war: "+g.owner+" on "+o),...(passage.length?["Grants "+g.owner+" military passage"+(supply?" and supplies":"")+" through "+passage.map(realm).join(", ")+" (your ruling, not a negotiated agreement)"]:[]),...(depot?[nameOf(depot.builder)+" stops at "+placeOf(depot.plan.hex)+" to build a supply depot."+(depot.extra.length?" This grants "+g.owner+" passage and supplies through "+depot.extra.join(", ")+" (your ruling).":"")+" Once it is ready, about a month later, the others can be fed "+monthsText(depot.plan.outlook.months)+"."]:[])];
  ctx.busy("Working out the march and its food…",()=>{
   const freed=C.release(ctx.prepare({owner:g.owner,war:p.war,passage,supply,why:"Campaign panel: "+names+" to "+to}),all);let cur=freed.next;
   for(const n of root.EVSLogistics.data(cur).networks??[])if(freed.changed.includes(n.operation))cur=root.EVSLogistics.cancelNetwork(cur,n.id);
   // The builder sets out first, so that the forecast counts on the depot it makes.
   if(depot)cur=root.EVSLogistics.sendBuilder(cur,{id:depot.builder,hex:depot.plan.hex,rights:depot.plan.rights,name:"Supply depot for "+placeOf(to),transportEvidence:hardware([depot.builder])?"Referee: engines and other hardware move broken down with the army's own draught teams and crews":undefined,evidence:"Referee ruling with the march order (not a negotiated agreement)"});
   const r=root.EVSPlay.previewObjective(cur,{scope:"faction:"+g.owner,ids,sites:[],target:to,radius:0,kind:p.attack?"attack":"march",together:friends.length>0,transportEvidence:evidence}),f=r.forecast;
   if(!r.canCommit){mv.fail={reason:plainReason(f?.reason??r.issue,f),detail:r.summary,show:true};ctx.message("That march can't be confirmed. The reason is in the panel; nothing was ordered.");return}
   const same=new Map();for(const x of f.rows){const met=f.outcome==="contact"&&/Hostile contact/.test(x.detail),k=x.arrivalDate?"arrive|"+x.arrivalDate+"|"+x.arrivalDay+"|"+x.elapsedDays:met?"meet":x.detail;same.set(k,[...(same.get(k)??[]),x])}
   const rows=[...same].map(([k,xs])=>{const x=xs[0],one=xs.length===1,food=xs.map(x=>x.rationDays).filter(n=>n!==null),least=Math.min(...food);
    return root.EVSReport.group(xs.map(x=>nameOf(x.id)))+": "+(k.startsWith("arrive|")?(one?"arrives ":"arrive ")+x.arrivalDate+", day "+x.arrivalDay+" ("+days(x.elapsedDays)+" after today)":k==="meet"?(one?"meets":"meet")+" the enemy":x.detail)+(food.length?", "+(food.some(n=>n!==least)?"at least ":"")+days(least)+" of food left":"")});
   if(stay.short&&!depot)rows.push(stay.out.months?"After that they can be fed there "+monthsText(stay.out.months)+".":"Nothing can feed them there after that: no friendly depot is within supply train range.");
   const next=r.next;
   mv.fail=null;ctx.preview(next,[...steps,...(f.outcome==="contact"?["Expected to meet the enemy in "+f.date+"."]:[]),...rows,"","Full forecast",r.summary].join("\n"))
  })
 }
 // Why a march was refused, in the words of the panel rather than the planner.
 function plainReason(reason,f){
  if(!reason)return "No arrival could be confirmed.";
  if(/Projected ration shortages/.test(reason)){const ids=(f?.risk??[]).map(x=>x.id).filter(id=>w.state.groups.some(g=>g.id===id)),mine=members().filter(id=>ids.includes(id)),others=ids.filter(id=>!mine.includes(id));
   return mine.length?(mine.length===members().length&&mine.length>1?"These armies":mine.map(nameOf).slice(0,3).join(", ")+(mine.length>3?" and "+(mine.length-3)+" more":""))+" would run out of food on the way, and no depot on the route can feed "+(mine.length>1?"them":"it")+".":others.length?"This march would take the food of "+others.map(nameOf).slice(0,3).join(", ")+(others.length>3?" and "+(others.length-3)+" more":"")+".":"The march would leave someone without food."}
  if(/^Forecast limit reached/.test(reason))return "They would not get there within a year. Most often that is because the food runs out on the way.";
  const text=reason.replace(/^A strategic decision is required[^.]*\.\s*/,"").replace(/^[^·]*· [^:]*: /,"");return (text||reason).replace(/[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+/g,id=>w.state.groups.some(g=>g.id===id)?nameOf(id):id)
 }
 // An enemy settlement the army stands in: take it, or besiege it when it is fortified.
 function seizure(g){
  const s=w.state,d=s.sites.find(d=>d.hex===g.hex&&mdl()?.relation(g.owner,d.owner)==="hostile");if(!d||E.context().S.contacts(s).some(c=>c.hex===g.hex))return null;
  const active=s.sieges.find(z=>z.site===d.id&&z.status==="active"),name=placeOf(d.hex),siege=d.fort>0&&!active;
  // The engine invests a fortress before taking it. With nobody inside, both happen in the one click.
  const take=x=>E.order(x,{kind:"capture-site",group:g.id,site:d.id,evidence:"Referee: no enemy force holds "+(d.name??d.id),reason:"Campaign panel: capture"});
  // A plain supply depot (no walls, no town) can also have its stores burnt rather than taken.
  let burn=null;if(!siege&&!d.fort&&!d.production&&!d.recruitCap&&d.stock>0)try{burn=E.order(w,{kind:"burn-depot",group:g.id,site:d.id,evidence:"Referee: no enemy force holds "+(d.name??d.id),reason:"Campaign panel: burn the stores"})}catch{}
  try{if(!siege)return {next:take(w),name,siege,owner:d.owner,burn,stock:d.stock};
   const around=E.order(w,{kind:"siege",group:g.id,site:d.id,siege:"siege-"+(s.events.length+1),reason:"Campaign panel: siege"});try{return {next:take(around),name,siege:false,owner:d.owner}}catch{return {next:around,name,siege,owner:d.owner}}}
  catch(x){return {name,owner:d.owner,problem:active?nameOf(g.id)+" is besieging "+name+".":/active defender/.test(x.message)?"Soldiers of "+d.owner+" still hold "+name+" from inside. Form them into a garrison under Advanced, then fight them.":"It cannot be taken now: "+x.message+"."}}
 }
 function seize(g,z){refreshPlan(opOf(g.id)?C.release(z.next,[g.id]).next:z.next,z.siege?nameOf(g.id)+" besieges "+z.name+".":z.name+" now belongs to "+g.owner+".")}
 function clearButton(){const x=btn("Cancel move",()=>{const id=mv.lead;mv=freshMove();mv.lead=id;ctx.route?.([]);render()});x.disabled=pending;return x}
 function moveBox(g){
  const box=node("div",undefined,"move-box"),referee=w.actor===null;
  if(mv.pick)box.append(append(node("p",undefined,"pick-hint"),node("strong","Click the destination on the map."),node("span"," Drag to pan, scroll to zoom.")));
  else if(!mv.to){const n=members().length,row=node("div",undefined,"command-actions-row"),settled=x=>{const o=opOf(x.id);return !o||o.target.type==="hex"&&o.target.id===x.hex};
   const b=btn(n>1?"Move "+n+" armies":settled(g)?"Move army":"Change destination",()=>{picking(true);render()},"primary big");b.id="move-army";b.disabled=pending;row.append(b);
   // A stack usually leaves as one: the armies here that are not on their way elsewhere can go along in one press.
   const own=w.state.groups.filter(x=>x.hex===g.hex&&x.id!==g.id&&x.owner===g.owner),idle=own.filter(settled);
   if(n===1&&idle.length){const all=btn(idle.length<own.length?"Move with the "+idle.length+" waiting here":own.length>1?"Move all "+(own.length+1)+" together":"Move both together",()=>{mv.with=new Set(idle.map(x=>x.id));picking(true);render()},"big");all.id="move-all";all.disabled=pending;row.append(all)}
   box.append(row)}
  if(mv.pick||mv.to){
   const opts=[["","Or choose a named place"],...C.objectives(w.state).map(x=>[x.id,x.name])];if(mv.to&&!opts.some(x=>x[0]===mv.to))opts.push([mv.to,placeOf(mv.to)]);
   const place=select("move-place",opts,mv.to,v=>{if(v)setDestination(v)});place.disabled=pending;box.append(label("Destination",place));
  }
  if(mv.pick){const b=btn("Cancel",()=>{mv.with=new Set();picking(false);render()});b.disabled=pending;box.append(b);return box}
  if(!mv.to)return box;
  const p=mv.plan??=planMove();
  if(mv.frame){mv.frame=false;ctx.frame?.(p.error?[mv.to]:(chosenWay(p)==="direct"?p.direct:p.open).path)}
  if(p.error){box.append(node("p",p.error,"notice"));ctx.route?.([])}
  else{
   const way=chosenWay(p),r=way==="direct"?p.direct:p.open;ctx.route?.(r.path);
   box.append(node("p",fmt(r.nominalMiles)+" miles, about "+days(r.cost)+" of marching.","move-summary"));
   const pickOne=(name,value,text,on,change)=>{const i=node("input");i.type="radio";i.name=name;i.checked=on;i.disabled=pending;i.addEventListener("change",()=>{change(value);mv.plan=null;mv.fail=null;render()});return append(node("label",undefined,"command-check"),i,node("span",text))};
   if(p.others.length||p.towns.length){const foes=[...new Set([...p.others.map(x=>x.owner),...p.towns])],who=[...new Set(p.others.map(x=>x.owner))].map(f=>{const n=p.others.filter(x=>x.owner===f);return n.length===1?nameOf(n[0].id):f+" ("+n.length+" armies)"}).join(", "),town=p.others.length?"":"town of "+p.towns.join(", ")+", no army seen there";
    if(p.hostile)box.append(node("p",(p.others.length?"Enemy there: "+who:"An enemy "+town)+". This is an attack.","notice"));
    else box.append(pickOne("move-intent",false,"March there peacefully. "+(p.others.length?"Neutral army there: "+who:"It is a "+town),!mv.attack,v=>mv.attack=v),pickOne("move-intent",true,"Attack and declare war on "+foes.join(", "),mv.attack,v=>mv.attack=v))}
   const more=p.attack?allies():[];if(more.length){const c=check("Go in together with "+root.EVSReport.group(more.map(nameOf))+", already on the way",mv.join!==false,v=>{mv.join=v;mv.fail=null;render()});c.id="move-join";c.children[0].disabled=pending;box.append(c)}
   if(p.direct&&p.open)box.append(pickOne("move-way","open","Stay on land already open to "+g.owner+": "+days(p.open.cost),way==="open",v=>mv.way=v),pickOne("move-way","direct","Shorter way through "+p.direct.owners.map(realm).join(", ")+": "+days(p.direct.cost)+", needs passage",way==="direct",v=>mv.way=v));
   if(way==="direct"){
    const card=node("div",undefined,"passage");card.append(node("strong","Needs passage through "+p.direct.owners.map(realm).join(", ")));
    if(referee){const c=check("Also let the army draw supplies there",mv.supply,v=>{mv.supply=v;mv.fail=null;render()});card.append(node("p","Marching grants it as your ruling. To play it out instead, negotiate first; the destination is kept.","subtle"),c);
     for(const o of p.direct.owners.slice(0,4)){const b=btn("Negotiate with "+realm(o),()=>ctx.negotiate(g.owner,o));b.disabled=pending;card.append(b)}}
    else card.append(node("p","Set Control to Referee to allow or negotiate it.","subtle"));box.append(card)}
   const stay=staying(p);if(stay.short){const c=node("div",undefined,"passage");c.id="move-food";c.append(node("strong",stay.out.months?"They can be fed there "+monthsText(stay.out.months):"Nothing can feed them once they are there"),node("p",(stay.out.months?"":"They would have only the food they carry. ")+(stay.plan?"":"A friendly depot within supply train range would keep them fed."),"subtle"));
    if(stay.plan)c.append(check("Have "+nameOf(stay.builder)+" stop at "+placeOf(stay.plan.hex)+" and build a supply depot. The rest can then be fed "+monthsText(stay.plan.outlook.months)+".",wantsDepot(p),v=>{mv.depot=v;render()}),...(stay.extra.length?[node("p","Needs passage and supplies through "+stay.extra.join(", ")+", granted as your ruling.","subtle")]:[]));box.append(c)}
   if(hardware(members()))box.append(node("p","The army's engines travel broken down, pulled by its own draught teams.","subtle"));
   const blocked=pending||way==="direct"&&!referee||p.war.length>0&&!referee,row=node("div",undefined,"command-actions-row");
   const verb=p.attack?(p.war.length?"Declare war and attack":"Attack"):way==="direct"?"Allow passage and march":"March";
   // Head counts only: how the troops compare is worked out when the armies meet.
   if(p.attack&&referee){const sum=ids=>ids.reduce((n,id)=>n+readyOf(id),0),ours=[...members(),...joined(p)].filter(id=>!(stay.plan&&wantsDepot(p)&&id===stay.builder)),n=node("p",fmt(sum(ours))+" of yours against "+(p.others.length?fmt(sum(p.others.map(x=>x.id)))+" there now.":"no army seen there."));n.id="move-odds";box.append(n)}
   const go=btn(verb,()=>march(referee?"plan":"now"),"primary big");go.id="move-go";go.disabled=blocked;row.append(go);
   const other=btn("Pick another destination",()=>{mv.to="";mv.plan=null;mv.fail=null;ctx.route?.([]);picking(true);render()});other.disabled=pending;row.append(other,clearButton());box.append(row);
   if(mv.fail){const f=node("div",undefined,"move-fail");f.id="move-fail";f.append(node("strong","This march can't be confirmed"),node("p",mv.fail.reason));
    if(way==="direct"&&!mv.supply&&referee){const feed=btn("Let it draw supplies there too",()=>{mv.supply=true;march("plan")},"primary");feed.id="move-supply";feed.disabled=blocked;f.append(feed,node("p","Tries the march again with food from "+p.direct.owners.map(realm).join(", ")+", granted as your ruling.","subtle"))}
    const now=btn("March as far as this month allows",()=>march("now"));now.id="move-now";now.disabled=blocked;f.append(now,node("p","This moves the army once, using the food it carries, without a plan to feed it afterwards.","subtle"));
    if(farther(g)){const more=btn("March hungry",()=>march("hungry"));more.id="move-hungry";more.disabled=blocked;f.append(more,node("p","Goes on without food for the rest of the month. More soldiers drop out than if it stayed put.","subtle"))}
    const d=node("details");d.append(node("summary","Full forecast"),append(node("div",undefined,"command-result"),node("pre",mv.fail.detail)));f.append(d);box.append(f);if(mv.fail.show){mv.fail.show=false;(root.requestAnimationFrame??(x=>x()))(()=>f.scrollIntoView?.({block:"nearest"}))}}
  }
  if(p.error){const row=node("div",undefined,"command-actions-row"),b=btn("Pick another destination",()=>{mv.to="";mv.plan=null;picking(true);render()},"primary");b.disabled=pending;row.append(b,clearButton());box.append(row)}
  return box
 }
 function armyRow(g,here=false){
  const o=opOf(g.id),st=mdl()?.armySupply?.(g.id),b=btn("",()=>ctx.select({type:"army",id:g.id}),"row-link");b.disabled=false;
  return append(b,node("span",nameOf(g.id)),node("span",fmt(readyOf(g.id))+" ready · "+(o&&!(o.target.type==="hex"&&o.target.id===g.hex)?(here?"":"at "+placeOf(g.hex)+", ")+"to "+goalOf(o):here?"no orders":"at "+placeOf(g.hex))+(st&&["low","out"].includes(st.level)?" · "+({low:"food running low",out:"short of food"})[st.level]:"")))
 }
 function armyCard(s){
  const id=ctx.selectedArmy?.(),g=s.groups.find(x=>x.id===id),box=node("section",undefined,"command-editor army-card");box.id="army-card";
  if(!g){if(mv.lead){mv=freshMove();ctx.pickMode?.(false)}
   const owners=s.factions.filter(f=>s.groups.some(x=>x.owner===f)&&(!w.actor||f===w.actor));const run=root.EVSSuggest?.handed(w)??[];
   // Show the side being played, when the others suggest their own orders.
   if(run.join()!==listedFor){listedFor=run.join();if(run.length)listFaction=owners.find(f=>!run.includes(f))??listFaction}
   if(!owners.includes(listFaction))listFaction=owners[0]??"";
   box.append(node("h3","Armies"));
   const f=select("army-faction",owners.map(o=>[o,o+" ("+s.groups.filter(x=>x.owner===o).length+")"]),listFaction,v=>listFaction=v);f.disabled=false;box.append(label("Faction",f));
   const list=node("div",undefined,"army-list");for(const x of inOrder(s.groups.filter(x=>x.owner===listFaction)))list.append(armyRow(x));if(!list.children.length)list.append(node("p","No armies.","empty"));box.append(list);return box}
  follow(g.id);listFaction=g.owner;
  const mine=!w.actor||w.actor===g.owner,o=opOf(g.id),st=mdl()?.armySupply?.(g.id),here=s.groups.filter(x=>x.hex===g.hex&&x.id!==g.id),left=Math.max(0,s.rules.movement-(g.spent??0));
  const back=btn("All armies",()=>ctx.select(null));back.disabled=false;back.id="army-back";
  box.append(append(node("div",undefined,"army-head"),append(node("div"),node("h3",nameOf(g.id)),node("p",g.owner+" · at "+placeOf(g.hex),"subtle")),back));
  const there=o?.target.type==="hex"&&o.target.id===g.hex&&!E.context().S.contacts(w.state).some(c=>c.hex===g.hex);
  // A town or depot to take comes before the army's own figures.
  if(mine&&w.actor===null&&(!o||o.target.type==="hex"&&o.target.id===g.hex)){const z=seizure(g);if(z){const p=node("div",undefined,"passage");p.append(node("strong",z.next?(z.siege?z.name+" is fortified":"Nobody defends "+z.name):z.name+" belongs to "+z.owner));
   if(z.next){const b=btn((z.siege?"Besiege ":"Take ")+z.name,()=>seize(g,z),"primary");b.id="army-seize";p.append(b);if(z.burn){const f=btn("Burn the stores",()=>refreshPlan(o?C.release(z.burn,[g.id]).next:z.burn,nameOf(g.id)+" burns the "+fmt(z.stock)+" rations stored at "+z.name+"."));f.id="army-burn";p.append(f)}}else p.append(node("p",z.problem,"subtle"));box.append(p)}}
  // A people with no town left (owner 2026-12-23): its armies may join an ally, or surrender rather than starve.
  if(mine&&w.actor===null){const P=root.EVSPlay,x=P?.townless?.(w,g.owner);if(x&&!g.command){const p=node("div",undefined,"passage");p.append(node("strong",g.owner+" holds no town"));
   if(x.ally){const b=btn("Join "+x.ally,()=>refreshPlan(P.joinAlly(w,g.owner,x.ally),"The armies of "+g.owner+" join "+x.ally+", which now feeds and commands them. They are given back when one of their towns is freed."),"primary");b.id="army-join";p.append(b)}
   else{if(x.town)p.append(node("p","No ally holds a town. You can try to retake "+(placeOf(x.town.hex))+", whatever the odds, or surrender.","subtle"));const r=P.giveIn(w,g);if(r){const b=btn("Surrender to "+r.to.owner,()=>refreshPlan(r.next,nameOf(g.id)+" surrenders to "+r.to.owner+". Its soldiers are prisoners until their captors are beaten, or peace comes."));b.id="army-surrender";p.append(b)}}
   box.append(p)}
   if(g.command)box.append(node("p","Fights under "+g.command+" until one of "+g.owner+"'s towns is freed.","subtle"))}
  const m=node("div",undefined,"metrics");for(const [k,v] of [["Ready troops",fmt(readyOf(g.id))],["Food",({ok:"Fed",low:"Running low",out:"Short",none:"Not needed",unknown:"Unknown"})[st?.level]??"Unknown"],["Marching days left this month",left]])if(!mv.to)m.append(append(node("div",undefined,"metric"),node("strong",v),node("span",k)));if(!mv.to)box.append(m);
  if(!mv.to){const t=unfit(g);if(t)box.append(node("p",t,"subtle"))}
  if(!mv.to&&st&&["low","out"].includes(st.level))box.append(node("p",st.label,"notice"));
  if(o){const p=append(node("p",undefined,"army-order"),node("strong",(there?"Holding ":o.kind==="attack"?"Attacking ":o.kind==="defend"?"Defending ":"Marching to ")+goalOf(o)),node("span",there?" The order is carried out. ":" Continue to carry it out. "));if(w.actor===null)p.append(btn("Stop",()=>{const freed=C.release(w,[g.id]);let cur=freed.next;for(const n of root.EVSLogistics?.data(cur).networks??[])if(freed.changed.includes(n.operation))cur=root.EVSLogistics.cancelNetwork(cur,n.id);refreshPlan(cur,nameOf(g.id)+" stops and awaits orders.")}));box.append(p)}
  const own=here.filter(x=>x.owner===g.owner),rest=here.filter(x=>x.owner!==g.owner);
  if(own.length&&mine){const d=node("details",undefined,"army-stack"),n=node("summary",mv.with.size?members().length+" armies move together":own.length+" more "+(own.length>1?"armies":"army")+" here");d.open=mv.withOpen===true;d.addEventListener("toggle",()=>{mv.withOpen=d.open});d.append(n);
   const changed=()=>{mv.withOpen=true;mv.fail=null;render()},rows=node("div",undefined,"stack-list");d.append(rows);for(const x of inOrder(own)){const c=check("Move together",mv.with.has(x.id),v=>{if(v)mv.with.add(x.id);else mv.with.delete(x.id);changed()});c.children[0].disabled=pending;rows.append(append(node("div",undefined,"stack-row"),armyRow(x,true),c))}box.append(d)}
  if(rest.length){const d=node("details",undefined,"army-stack");d.append(node("summary",rest.length+" other "+(rest.length>1?"armies":"army")+" here"));for(const x of rest)d.append(armyRow(x,true));box.append(d)}
  if(mine&&root.EVSPlay)box.append(moveBox(g));else if(!mine)box.append(node("p","Switch Control to "+g.owner+" or Referee to give it orders.","notice"));
  const more=btn("Troops and details",()=>ctx.inspect({type:"army",id:g.id}));more.disabled=false;box.append(more);return box
 }
 function quickPanel(s){
  const P=root.EVSPlay;if(!P)return null;let box=node("section",undefined,"command-editor quick-objective"),scopes=P.scopes(w,{reserves:true}).map(([k,t])=>[k,k.startsWith("army:")?nameOf(k.slice(5))+" ("+k.slice(5)+")":t]);box.append(node("h3","Order several armies, a faction or a coalition"));
  if(!scopes.length){box.append(node("p","No unassigned available armies or eligible reserves. Pause or remove existing assignments, or resolve reserved battles.","subtle"));return box}
  if(!scopes.some(a=>a[0]===quick.scope)){quick.scope=scopes.find(x=>x[0]==="army:"+ctx.selectedArmy?.())?.[0]??scopes.find(x=>x[0].startsWith("army:"))?.[0]??scopes[0][0];quick.excluded.clear()}
  const armies=P.eligible(w,quick.scope),sites=P.reserveSites(w,quick.scope),recallable=(()=>{try{const fs=new Set(P.scopeFactions?.(w,quick.scope)?.factions??[]);return P.reserves(w).some(p=>fs.has(p.owner)&&p.canRecall)}catch{return false}})();if(!armies.length&&sites.length)quick.kind="mobilize-march";else if(quick.kind==="mobilize-march"&&!sites.length)quick.kind="march";const muster=quick.kind==="mobilize-march",intents=[...(armies.length?[["march","March to exact location"],["assemble","Concentrate (sustained supply)"],["defend","Defend"],["attack","Attack"]]:[]),...(sites.length?[["mobilize-march","Mobilise reserves & march"]]:[]),...(recallable?[["recall-march","Recall stood-down reserves & march"]]:[])];
  let opts=[["","Choose a named shortcut (optional)"],...C.objectives(s).map(x=>[x.id,x.name+" ("+x.id+")"])];let inspected=ctx.location();if(inspected&&!opts.some(x=>x[0]===inspected))opts.push([inspected,"Inspected hex "+inspected]);if(quick.target&&!opts.some(x=>x[0]===quick.target)&&s.hexes.some(h=>h.id===quick.target))opts.push([quick.target,"Hex "+quick.target]);
  let grid=node("div",undefined,"command-form-grid"),radius=input("quick-radius",quick.radius,v=>{quick.radius=Number(v);quickReport=null},"number"),hex=input("quick-hex",quick.target,v=>{quick.target=v.trim();quickReport=null;quickRoutes=null;quickSupply=null}),recruits=input("quick-recruits",quick.recruits,v=>{quick.recruits=Number(v);quickReport=null},"number");radius.min=0;radius.max=12;radius.disabled=locked||quick.kind==="march"||muster;recruits.min=1;hex.placeholder="q,r";
  append(grid,label("Command",select("quick-scope",scopes,quick.scope,v=>{quick.scope=v;quick.excluded.clear();quickReport=null;if(P.eligible(w,v).length&&quick.kind==="mobilize-march")quick.kind="march"})),label("Intent",select("quick-kind",intents,quick.kind,v=>{quick.kind=v;if(v==="march"||v==="mobilize-march")quick.radius=0;quickReport=null})),label("Destination hex (q,r)",hex),label("Named shortcuts",select("quick-target",opts,quick.target,v=>{quick.target=v;quickReport=null})),label("Staging radius (hexes)",radius));if(muster)grid.append(label("Most ordinary foot soldiers raised at each settlement",recruits));
  // Formations carrying siege engines, chariots or other hardware need a stated way to move them (engine rule); the statement is kept on the order.
  const cohortOf=new Map(s.roster.cohorts.map(c=>[c.id,c])),heavy=armies.filter(g=>!quick.excluded.has(g.id)&&s.roster.lots.some(l=>l.place==="group:"+g.id&&!["inactive","dead","destroyed","missing","unassessed"].includes(l.status)&&cohortOf.get(l.cohortId)?.domain==="hardware"));
  if(heavy.length){const ev=input("quick-transport",quick.transport??"",v=>{quick.transport=v.trim();quickReport=null});ev.placeholder="e.g. engines broken down and carried by the army's own draught teams";grid.append(label(heavy.length+" of these armies have engines or other equipment: how is it moved?",ev))}
  box.append(grid,btn("Use inspected map hex",()=>{const h=ctx.location();if(!h)throw Error("Inspect a map hex first");quick.target=h;quickReport=null;render()}));
  const count=node("strong"),picked=()=>armies.filter(a=>!quick.excluded.has(a.id)).length+" formations"+(muster?" / "+sites.filter(a=>!quick.excluded.has(a.id)).length+" muster sites":"")+" selected",pick=node("details");count.textContent=picked();pick.open=muster;pick.append(node("summary","Choose the armies, or the settlements that raise them"));const list=node("div",undefined,"command-picker"),change=id=>v=>{if(v)quick.excluded.delete(id);else quick.excluded.add(id);quickReport=null;count.textContent=picked()};for(let g of armies)list.append(check(nameOf(g.id)+" - "+g.id,!quick.excluded.has(g.id),change(g.id)));if(muster)for(let d of sites)list.append(check(`${d.owner} - ${d.id}: ${fmt(C.reserveCapacity(s,d))} eligible foot; ${fmt(d.stock)} food, ${fmt(d.production)}/month`,!quick.excluded.has(d.id),change(d.id)));pick.append(list);box.append(count,pick,node("p",muster?"Each new army needs 60 days of food, from its own settlement or sent along open roads. This allows no new passage.":"Food, new depots and departure times are worked out for you. This makes no alliances and allows no new passage. If depots are needed, leave an army free to build them.","subtle"));
  let b=btn(muster?"Forecast raising, food and arrival":"Forecast arrival and food",()=>{quick.target=hex.value.replace(/\s/g,"");const r=P.previewObjective(w,{scope:quick.scope,ids:armies.filter(g=>!quick.excluded.has(g.id)).map(g=>g.id),sites:muster?sites.filter(d=>!quick.excluded.has(d.id)).map(d=>d.id):[],recruits:Number(recruits.value),target:quick.target,radius:quick.radius,kind:quick.kind,transportEvidence:quick.transport||undefined});if(r.canCommit){quickReport=null;ctx.preview(r.next,r.summary)}else{quickReport=r.summary;ctx.message("No arrival could be confirmed, so nothing was ordered. See the forecast below.");render()}},"primary");b.id="quick-create";box.append(b);
  if(!muster){const rb=btn("Compare routes",()=>{quick.target=hex.value.replace(/\s/g,"");const R=root.EVS.module("./route_options.cjs"),chosen=armies.filter(g=>!quick.excluded.has(g.id));if(!chosen.length)throw Error("Choose at least one army");if(!s.hexes.some(h=>h.id===quick.target))throw Error("Enter a destination hex (q,r)");
    const byOrigin=new Map();for(const g of chosen){const k=g.owner+"|"+g.hex;byOrigin.set(k,[...(byOrigin.get(k)??[]),g])}
    quickRoutes=[...byOrigin.values()].slice(0,4).map(gs=>R.options(s,{actor:gs[0].owner,from:gs[0].hex,to:quick.target,groups:gs.map(g=>g.id)}));quickSupply=null;render()});rb.id="quick-routes";box.append(rb);
   const sb=btn("Plan supply line",()=>{quick.target=hex.value.replace(/\s/g,"");const SS=root.EVS.module("./supply_schedule.cjs"),chosen=armies.filter(g=>!quick.excluded.has(g.id));if(!chosen.length)throw Error("Choose at least one army");if(!s.hexes.some(h=>h.id===quick.target))throw Error("Enter a destination hex (q,r)");
    const byOrigin=new Map();for(const g of chosen){const k=g.owner+"|"+g.hex;byOrigin.set(k,[...(byOrigin.get(k)??[]),g])}
    quickSupply=SS.planMany(s,[...byOrigin.values()].slice(0,4).map(gs=>({actor:gs[0].owner,from:gs[0].hex,to:quick.target,groups:gs.map(g=>g.id)})));render()});sb.id="quick-supply";box.append(sb)}
  if(quickRoutes){const out=node("div",undefined,"command-result route-options");out.append(node("h4","Route options to "+quickRoutes[0].to+" (read-only; nothing is ordered)"));
   for(const r of quickRoutes){out.append(node("p",r.actor+" from "+r.from+" · "+r.groups.join(", ")+(r.destination.hostileHeld?" · destination held by hostile forces":""),"subtle"));
    const rows=[...r.candidates,...r.permissionRoutes];
    for(const c of rows){const card=node("div",undefined,"route-option"+(c.lawful?"":" blocked")),name=c.lawful?c.id.replace("route-","Option "):(c.shortcut?"Shortcut needing passage":"Needs passage")+" ("+c.needs.join(", ")+")";
     card.append(node("strong",name+" · "+fmt(c.days)+" days · "+c.edges+" hexes"),node("div",(c.transit.ok?"Transit OK on carried food":"The march needs a depot on the way, or food sent ahead")+" · longest stretch "+c.longestUnsupportedDays+" days · sustain at destination: "+(c.staging.shortfall?fmt(c.staging.shortfall)+"/month short":"OK")),node("div","Through "+c.territory.map(x=>x.owner+" ("+x.hexes+")").join(" → ")+" · supply stops: "+(c.forwardStops.map(x=>x.site).join(", ")||"none"),"subtle"));out.append(card)}
    for(const x of r.blockers)out.append(node("p",x.text,"notice"));for(const c of rows)for(const x of c.blockers.slice(0,3))out.append(node("p",(c.lawful?c.id:"Blocked "+c.id)+": "+x.text,"subtle"))}
   out.append(node("p",quickRoutes[0].notes.join(" "),"subtle"));box.append(out)}
  if(quickSupply){const out=node("div",undefined,"command-result supply-plan"),mo=m=>m===0?"this month":m===1?"next month":"in "+m+" months";out.append(node("h4","Supply line plan to "+quickSupply[0].to+" (read-only; nothing is built or shipped)"));
   for(const p of quickSupply){const l=p.lines.find(x=>x.route===p.best);out.append(node("p",p.actor+" from "+p.from+" · "+p.groups.join(", "),"subtle"));
    if(!l){for(const x of p.blockers)out.append(node("p",x.text,"notice"));for(const c of p.lines)for(const x of c.problems.slice(0,2))out.append(node("p",c.route+": "+x.text,"subtle"));continue}
    const card=node("div",undefined,"route-option"),relays=l.stops.filter(x=>!x.existing);
    card.append(node("strong",l.route.replace("route-","Option ")+" · leaves "+mo(l.departure.protected)+" · arrives "+mo(l.arrival.protected)+(l.departure.staged<l.departure.protected?" (or leaves "+mo(l.departure.staged)+" if relays are stocked just in time)":"")),
     node("div",relays.length?relays.length+" relay depot"+(relays.length>1?"s":"")+" to build ("+fmt(l.constructionSP)+" SP): "+relays.map(x=>x.hex+" by "+x.builder.builder+", "+fmt(x.capacity)+" rations, open "+mo(x.openMonth)+", stocked "+mo(x.commissionedMonth)).join("; "):"No new depots needed"),
     node("div",l.freight.length?"Freight: "+fmt(l.freight.reduce((a,m)=>a+m.quantity,0))+" rations in "+new Set(l.freight.map(m=>m.month)).size+" monthly shipments under the "+fmt(p.assumptions.edgeFreight)+"/month edge cap"+(l.sharedBottleneck?" · shares a corridor with a line above":""):"No freight needed","subtle"));out.append(card)}
   out.append(node("p",quickSupply[0].notes.join(" "),"subtle"));box.append(out)}if(quickReport)box.append(node("h4","This order can't go ahead yet"),append(node("div",undefined,"command-result"),node("pre",quickReport)));return box;
 }
 // What needs the player now, with a button that goes there. Teaching the first steps is hints.js.
 let deciding=false;
 function nextStep(s,p){
  deciding=false;
  const E=root.EVS,S=E?.context?.().S;if(!S)return null;
  const reserved=s.engagements.filter(e=>e.status==="reserved"),contacts=S.waiting(s),active=p.operations.filter(o=>!o.paused);
  const now=s.turn*s.rules.monthDays+(w.recon?.cursor??0),hostile=(a,b)=>s.relations.some(r=>(r.a===a&&r.b===b||r.a===b&&r.b===a)&&r.kind==="hostile");
  // Factions that suggest their own orders look after their own armies.
  const theirs=new Set(root.EVSSuggest?.handed(w)??[]),sighted=[];for(const [f,known] of Object.entries(w.recon?.intel??{}))if(!theirs.has(f))for(const [id,x] of Object.entries(known))if(hostile(f,x.owner)&&now-x.abs<=7&&s.groups.some(g=>g.id===id))sighted.push(f+" sees "+(x.level>=2?nameOf(id):"a force of "+x.owner));
  // An army that already went hungry last month is under Alerts, and one falling back to food is seen to.
  const seeking=root.EVSPlay?.toFood(w)??new Set(),hungry=mdl()?.armySupply?s.groups.filter(g=>!theirs.has(g.owner)&&!(g.lastSupply?.deficit>0)&&!seeking.has(g.id)&&mdl().armySupply(g.id)?.level==="out"):[];
  // An army standing in an enemy settlement it can take or besiege, unless it is only passing through.
  let claim=null;const hexes=new Set(s.sites.map(d=>d.hex));for(const g of s.groups)if(!claim&&!theirs.has(g.owner)&&hexes.has(g.hex)&&S.present(s,g)){const o=opOf(g.id);if(o&&!(o.target.type==="hex"&&o.target.id===g.hex))continue;const z=seizure(g);if(z?.next)claim={g,z}}
  let stage,text,action=null,second=null;
  if(reserved.length){stage="Result";text="A battle is set up at "+reserved.map(e=>placeOf(e.hex)).join(", ")+". Play it, then enter the result on the battle desk.";if(ctx.battles)action=["Open battle desk",ctx.battles]}
  else if(contacts.length){stage="Battle";text="Armies are facing each other at "+[...new Set(contacts.map(c=>placeOf(c.hex)))].join(", ")+". The battle desk takes you through it in three steps.";action=["Open battle desk",()=>ctx.contact(contacts[0])]}
  else if(sighted.length){stage="Spotted";text="Enemy spotted: "+sighted.slice(0,3).join("; ")+(sighted.length>3?"; and "+(sighted.length-3)+" more":"")+". Give your armies new orders, or continue.";if(ctx.intel)action=["Respond in Intelligence",ctx.intel]}
  else if(hungry.length){stage="Run";text=(hungry.length===1?nameOf(hungry[0].id)+" will":hungry.length+" armies will")+" run out of food this month. See why, and what to do about it.";action=["Open Supply",ctx.logistics]}
  else if(claim){stage="Result";text=nameOf(claim.g.id)+(claim.z.siege?" stands before the walls of ":" holds undefended ")+claim.z.name+". "+(claim.z.siege?"Besiege it?":"Take it for "+claim.g.owner+"?");if(ctx.selectedArmy?.()===claim.g.id)return null;action=[(claim.z.siege?"Besiege ":"Take ")+claim.z.name,()=>seize(claim.g,claim.z)];second=["Show the army",()=>ctx.select({type:"army",id:claim.g.id})]}
  // Only a reminder for the first month, and Continue is always at the top: an army being given its orders matters more.
  else if(active.length&&(s.turn>0||ctx.selectedArmy?.()))return null;
  else if(active.length){stage="Run";text=(active.length===1?"1 order is":active.length+" orders are")+" under way. Continue until something happens (an arrival, a sighting, contact with the enemy or a food shortage), or give more orders first.";if(ctx.advance)action=["Continue",ctx.advance]}
  else return null;
  deciding=stage!=="Run"||hungry.length>0;
  const box=node("section",undefined,"next-step");box.id="next-step";box.append(node("p",text));if(action){const b=btn(action[0],action[1],"primary");b.id="next-step-action";b.disabled=locked&&stage!=="Spotted"&&stage!=="Battle"&&stage!=="Result";box.append(b)}if(second){const b=btn(...second);b.disabled=locked;box.append(b)}return box;
 }
 function render(){
  host.replaceChildren();ctx.needs?.replaceChildren();if(!w){host.append(node("p","Start or import a campaign to issue commands.","empty"));return}
  const s=w.state,p=C.data(w),referee=w.actor===null;
  if(!referee){host.append(armyCard(s),node("p","Set Control to Referee to run the campaign or allow passage.","subtle"));return}
  // What needs a decision comes before the suggested orders; a reminder to continue comes after them.
  const nx=nextStep(s,p);if(nx)(deciding&&ctx.needs?ctx.needs:host).append(nx);
  host.append(armyCard(s));
  const active=p.operations.filter(o=>!o.paused),outer=host,orders=node("section",undefined,"standing-orders"),more=node("details",undefined,"more-orders");
  more.id="more-orders";more.open=moreOpen;more.addEventListener("toggle",()=>{moreOpen=more.open});more.append(node("summary","More orders: groups of armies, reserves, supply lines, coalitions"));
  outer.append(orders,more);renderMore(s,p,active,orders,more)
 }
 function renderMore(s,p,active,orders,host){
  const qp=quickPanel(s);if(qp)host.append(qp);
  const ready=node("div",undefined,"command-overview");append(ready,node("div",active.length+" orders under way","command-stat"),node("div",p.operations.reduce((n,o)=>n+o.members.length,0)+" assignments","command-stat"),node("div","Turn "+s.turn,"command-stat"));host.append(ready);
  const actions=node("div",undefined,"command-actions-row"),runAll=btn("Check this month's orders",()=>run(),"primary");runAll.id="cc-preview";runAll.disabled=locked||!active.length;
  append(actions,runAll,btn("See routes and what is in the way",()=>{cache={state:s,command:w.command,rows:C.report(w)};quickAnalysis=root.EVSPlay?new Map(p.operations.filter(o=>o.kind!=="mobilize"||o.deployment).map(o=>[o.id,root.EVSPlay.status(w,o,{routes:true})])):null;render()}));host.append(actions);
  host.append(node("p","Orders stay in force month after month, and Continue carries them out.","subtle"));
  if(analysis&&!locked){let a=node("details",undefined,"command-result");a.open=true;a.append(node("summary","What happened last, and what is waiting"),node("pre",C.summary(analysis)));host.append(a)}
  if(p.operations.length){let list=node("div",undefined,"command-operations"),old=node("details",undefined,"finished-orders"),far=node("details",undefined,"finished-orders"),given=new Set(root.EVSSuggest?.handed(w)??[]),byOthers=o=>given.size>0&&s.groups.some(g=>!given.has(g.owner))&&o.members.every(m=>given.has(m.owner)),reached=o=>!!root.EVSPlay&&o.kind!=="mobilize"&&!o.autoNetwork&&root.EVSPlay.status(w,o).rows.every(x=>x.arrived),shelf=o=>byOthers(o)?far:o.paused||reached(o)?old:list;for(let o of p.operations){
    let card=node("article",undefined,"command-card"),head=node("div",undefined,"command-card-head"),title=node("div"),plainOrder=!!root.EVSPlay&&o.kind!=="mobilize"&&!o.autoNetwork&&!root.EVSLogistics?.requiresInfrastructure(w,o);append(title,node("strong",plainOrder?(o.kind==="attack"?"Attack ":o.kind==="defend"?"Defend ":"March to ")+goalOf(o):o.name),node("span",plainOrder?(o.paused?"Paused":root.EVSPlay.status(w,o).rows.every(x=>x.arrived)?"Arrived":"Under way"):(o.deployment?"Mobilise & march":o.finiteMarch?"March":C.labels[o.kind])+(o.paused?" · Paused":" · Active"),"subtle"));append(head,title,btn(o.paused?"Resume":"Pause",()=>refreshPlan(C.pause(w,o.id,!o.paused),o.paused?"Order resumed":"Order paused")),btn("Remove",()=>{if(root.confirm("Remove this order? The armies stay where they are.")){let next=w;for(let n of root.EVSLogistics?.data(w).networks??[])if(n.operation===o.id)next=root.EVSLogistics.cancelNetwork(next,n.id);refreshPlan(C.remove(next,o.id),"Order removed, with its supply line") }}));card.append(head);
    let t=o.deployment?"Mobilise up to "+fmt(o.recruits)+" foot/site and march to "+o.deployment.target:o.kind==="mobilize"?"Up to "+fmt(o.recruits)+" ordinary foot per selected site; once only":o.target.type==="group"?"Reinforce "+o.target.id:(C.objectives(s).find(x=>x.id===o.target.id)?.name??o.target.id)+" · "+(o.radius?o.radius+"-hex staging radius":"Exact hex");if(plainOrder){const q=root.EVSPlay.status(w,o);let into=card;if(o.members.length>2){into=node("details");into.append(node("summary",root.EVSReport.group(o.members.map(m=>nameOf(m.id)))));card.append(into)}
     for(const m of inOrder(o.members)){const a=s.groups.find(x=>x.id===m.id),b=btn(nameOf(m.id)+" · "+(a?q.rows.find(x=>x.id===m.id)?.arrived?"arrived":"at "+placeOf(a.hex):"gone"),()=>{if(a)ctx.select({type:"army",id:m.id})},"row-link");b.disabled=!a;into.append(b)}shelf(o).append(card);continue}
    card.append(node("p",t,"command-target"));if(root.EVSPlay&&(o.kind!=="mobilize"||o.deployment)){const q=quickAnalysis?.get(o.id)??root.EVSPlay.status(w,o);card.append(node("p",q.arrived+" / "+q.total+" armies there — "+q.network,"command-target"));if(!quickAnalysis?.has(o.id)&&q.arrived<q.total)card.append(node("p","ETA: select See routes and what is in the way for a route-only estimate.","subtle"));if(quickAnalysis?.has(o.id))card.append(node("p",q.eta===null?(q.arrived===q.total?"All armies have arrived":"Arrival unknown: the route or the food is not settled"):"Earliest route-only ETA: "+q.etaDate+" ("+q.eta+" campaign month(s)); construction, food and traffic may delay arrival.","subtle"));if(q.pendingNetwork){const retry=btn("Retry automatic supply survey",()=>{const r=root.EVSPlay.prepareNetwork(w,o.id);if(r.next!==w)ctx.preview(r.next,r.summary);else {analysis={commands:0,results:[],issues:[r.issue??r.summary]};ctx.message(r.issue??r.summary);render()}});card.append(retry)}}const log=root.EVSLogistics;if(log?.requiresInfrastructure(w,o)){let d=log.deploymentStatus(w,o);card.append(node("p",(d.ready?(d.fullyReady===false?"Partial departure clearance: ":d.commissioning?.length?"Food stores ready: ":"Infrastructure cleared: "):"Waiting for a depot: ")+d.reason,d.ready?"subtle":"notice"),btn("Review deployment supply",ctx.logistics))}
    const details=node("div",undefined,"command-members");for(let m of o.members){let a=(o.kind==="mobilize"?s.sites:s.groups).find(x=>x.id===m.id),r=cache?.state===s&&cache?.command===w.command?cache.rows.find(x=>x.op===o.id&&x.id===m.id):null,c=o.kind==="mobilize"?o.completed.find(x=>x.id===m.id):null,goal=o.kind!=="mobilize"?(o.target.type==="group"?s.groups.find(g=>g.id===o.target.id)?.hex:o.target.id):null,arr=a&&goal&&C.distance(a.hex,goal)<=o.radius;
      let row=node("div",undefined,"command-member"),link=btn((o.kind==="mobilize"?a?.name??m.id:nameOf(m.id))+" · "+m.owner,()=>{if(a)ctx.inspect({type:o.kind==="mobilize"?"site":"army",id:m.id})},"row-link");link.disabled=!a;
      let status=r?.status??(c?"Complete":!a?"Missing":arr?"Arrived":o.paused?"Paused":"Assigned");let sub=quickAnalysis?.get(o.id)?.rows.find(x=>x.id===m.id)?.detail??r?.detail??(c?fmt(c.quantity)+" formed into "+c.group:a?("Hex "+a.hex+(o.kind==="mobilize"?" · "+fmt(a.stock)+" food":" · "+Math.max(0,s.rules.movement-a.spent)+" MP · "+Math.floor(a.stock/Math.max(1,root.EVS.context().S.demand(s,a)))+" days of food")):"Not present");append(row,link,node("span",status,"command-state"),node("p",sub,"subtle"));details.append(row)}
    card.append(details);let b=btn("Check this order",()=>run(o.id));b.disabled=locked||o.paused;card.append(b);shelf(o).append(card)
   }if(list.children.length)orders.append(node("h3","Current orders ("+list.children.length+")"),list);if(old.children.length){old.append(node("summary","Finished or paused orders ("+old.children.length+")"));orders.append(old)}if(far.children.length){far.append(node("summary","Orders of the other sides ("+far.children.length+")"));orders.append(far)}
  }
  let editor=node(root.EVSPlay?"details":"section",undefined,"command-editor"),heading=node(root.EVSPlay?"summary":"h3","New order with every setting");editor.append(heading);
  let grid=node("div",undefined,"command-form-grid"),kind=select("cc-kind",Object.entries(C.labels),form.kind,v=>{form.kind=v;form.ids.clear();form.name="";if(v!=="reinforce"&&form.target.startsWith("group:"))form.target="hex:76,19"}),name=input("cc-name",form.name,v=>form.name=v);append(grid,label("Order",kind),label("Order name",name));
  if(form.kind!=="mobilize"){
   const opts=C.objectives(s).map(p=>["hex:"+p.id,p.name+" ("+p.id+")"]);if(form.kind==="reinforce")opts.push(...s.groups.map(g=>["group:"+g.id,"Army: "+nameOf(g.id)+" · "+g.id]));opts.push(["custom","Custom hex"]);
   if(!opts.some(x=>x[0]===form.target))form.target=opts[0]?.[0]??"custom";
   const objective=select("cc-target",opts,form.target,v=>form.target=v);
   const radius=input("cc-radius",form.radius,v=>form.radius=Number(v),"number");radius.min=0;radius.max=12;
   append(grid,label("Destination",objective),label("Staging radius (hexes; 0 = exact)",radius));if(form.target==="custom"){append(grid,label("Axial hex (q,r)",input("cc-custom",form.custom,v=>form.custom=v)),btn("Use inspected hex",()=>{let h=ctx.location();if(!h)throw Error("Inspect a map location first");form.custom=h;render()}))}
  }else{let r=input("cc-recruits",form.recruits,v=>form.recruits=Number(v),"number");r.min=1;append(grid,label("Maximum recruits per site (one-time)",r),node("p","Ordinary foot only. Recruitment is capped by available inactive lots, local capacity and 60 days of actual stock.","subtle"))}
  editor.append(grid);
  if(form.kind!=="mobilize")editor.append(check("Load food at depots on the spot",form.autoLoad,v=>form.autoLoad=v));
  let filters=node("div",undefined,"command-form-grid"),f=select("cc-filter",[["all","All factions"],...p.coalitions.map(c=>["coalition:"+c.id,c.name]),...s.factions.map(x=>["faction:"+x,x])],form.filter,v=>form.filter=v);
  let center=input("cc-region",form.region,v=>{form.region=v;render()}),rr=input("cc-region-radius",form.regionRadius,v=>{form.regionRadius=Number(v);render()},"number");rr.min=0;
  append(filters,label("Filter participants",f),label("Region centre (optional q,r)",center),label("Region radius (hexes)",rr),btn("Use inspected region",()=>{let h=ctx.location();if(!h)throw Error("Inspect a map location first");form.region=h;render()}));editor.append(filters);
  let count=node("strong",form.ids.size+" selected"),toolbar=node("div",undefined,"command-actions-row");append(toolbar,btn("Select visible",chooseAll),btn("Clear selection",()=>{form.ids.clear();render()}),count);editor.append(toolbar);
  const chosen=selection(),members=node("div",undefined,"command-picker");for(let a of chosen){const text=form.kind==="mobilize"?(a.name??a.id)+" · "+a.owner+" · "+fmt(a.recruitCap-a.recruited)+" capacity · "+fmt(a.stock)+" food":a.owner+" · "+a.id+" @ "+a.hex;members.append(check(text,form.ids.has(a.id),v=>{if(v)form.ids.add(a.id);else form.ids.delete(a.id);count.textContent=form.ids.size+" selected"}))}
  if(!chosen.length)members.append(node("p","No matching participants.","empty"));editor.append(members);
  const add=btn("Give this order",()=>{
    const ids=[...form.ids],target=form.target==="custom"?{type:"hex",id:form.custom.trim()}:{type:form.target.split(":")[0],id:form.target.slice(form.target.indexOf(":")+1)};
    const op=C.labels[form.kind],objective=target.type==="hex"?C.objectives(s).find(x=>x.id===target.id)?.name??target.id:target.id;
    const next=C.add(w,{name:form.name.trim()||op+(form.kind==="mobilize"?" reserves":" — "+objective),kind:form.kind,ids,target,radius:Number(form.radius),autoLoad:form.autoLoad,recruits:Number(form.recruits)});form.ids.clear();form.name="";refreshPlan(next,"Order given. Continue carries it out.")
   },"primary");add.id="cc-create";editor.append(add);host.append(editor);
  const co=node("details",undefined,"command-editor");co.append(node("summary","Configure coalitions (planning groups, not alliances)"));
  const cf=select("cc-coalition",[["","New coalition"],...p.coalitions.map(c=>[c.id,c.name])],coalitionId,v=>{coalitionId=v;let c=p.coalitions.find(x=>x.id===v);coalitionName=c?.name??"";coalitionFactions=new Set(c?.factions??[])});
  append(co,label("Edit coalition",cf),label("Coalition name",input("cc-coalition-name",coalitionName,v=>coalitionName=v)));
  let pick=node("div",undefined,"command-picker");for(let f of s.factions)pick.append(check(f,coalitionFactions.has(f),v=>{if(v)coalitionFactions.add(f);else coalitionFactions.delete(f)}));co.append(pick);
  co.append(btn("Save planning coalition",()=>{let next=C.createCoalition(w,coalitionName,[...coalitionFactions],coalitionId||undefined);coalitionId="";coalitionName="";coalitionFactions.clear();refreshPlan(next,"Coalition saved; no diplomatic relationship changed.")}));host.append(co)
 }
 function update(next,disabled){if(next&&w&&next.state.genesis!==w.state.genesis&&next.state.turn===0&&next.state.events.length< w.state.events.length){form.ids.clear();analysis=null;cache=null}if(w!==next){analysis=null;cache=null;quickAnalysis=null;quickReport=null;mv.plan=null;mv.fail=null;if(next&&w&&mv.lead){const was=opOf(mv.lead)?.id;w=next;const now=opOf(mv.lead);if(now&&now.id!==was||!next.state.groups.some(g=>g.id===mv.lead)){const id=mv.lead;mv=freshMove();mv.lead=id}}}w=next;pending=!!disabled;locked=disabled||!w||w.actor!==null;render()}
 // A suggested order opened for changes: the same armies and destination in the ordinary move form.
 function planFor(ids,hex){follow(ids[0]);mv.with=new Set(ids.slice(1));mv.withOpen=ids.length>1;setDestination(hex);mv.supply=true;render()}
 return {update,setDestination,planFor,picking:()=>mv.pick,moving:()=>mv.pick||!!mv.to,deciding:()=>deciding,startMove:id=>{follow(id);mv.to="";mv.plan=null;mv.fail=null;picking(true);render()},cancelPick:()=>{if(mv.pick){picking(false);render()}},report:r=>{analysis=r;render()},reset:()=>{mv=freshMove();ctx.pickMode?.(false);form.ids.clear();analysis=null;cache=null;quickAnalysis=null;quickReport=null;quick={scope:"",kind:"march",target:"",radius:0,recruits:1000,excluded:new Set()}}}
}
root.EVSCommandUI=Object.freeze({create});
})(globalThis);
