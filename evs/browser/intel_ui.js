/* EVS P10: intelligence pane. Each side sees only its own reconnaissance reports; the referee can
   look at any side's reports and the full roll log, and sets formation stance, scouting and screening. */
(function(root){
"use strict";
const E=root.EVS,R=()=>E.module("./reconnaissance.cjs");
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
function date(s,turn,day){const a=s.genesis.calendarStart;const d=day?` day ${day}`:"";if(!a)return `turn ${turn}${d}`;const i=a.month-1+turn;return `${MONTHS[i%12]} ${a.era??"S.A."} ${a.year+Math.floor(i/12)}${d}`}
function create(host,ctx){
 let w=null,locked=true,side=null,chosen=-1,army="",choice={},last=null,lastLock=null,lastPreview=null,preview=false,playing="";
 const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;return n};
 const btn=(text,fn,disabled=false)=>{const b=node("button",text);b.type="button";b.disabled=disabled;b.addEventListener("click",()=>{try{fn()}catch(e){ctx.message("Intelligence: "+e.message)}});return b};
 function select(label,values,current,change,disabled=false){const l=node("label",undefined,"command-field"),x=node("select");x.setAttribute("aria-label",label);x.disabled=disabled;for(const [v,t] of values){const o=node("option",t);o.value=v;x.append(o)}x.value=values.some(v=>v[0]===current)?current:values[0]?.[0]??"";x.addEventListener("change",()=>change(x.value));l.append(node("span",label),x);return l}
 const name=(id,other)=>ctx.armyName?.(id)??other??id;
 function where(x){return x.where.hex?"at "+x.where.hex:(x.where.estimate?"around "+x.where.estimate+", ":"")+"within "+x.where.within+" hexes of "+x.where.near}
 // The side with something to answer: whoever last saw an enemy, else the selected army's side, else the side played.
 // With a side played, only its own sightings count.
 function newest(){const mine=ctx.played?.()??[];let best=null;for(const [f,known] of Object.entries(w.recon?.intel??{}))if(!mine.length||mine.includes(f))for(const x of Object.values(known))if(w.state.relations.some(r=>r.kind==="hostile"&&(r.a===f&&r.b===x.owner||r.a===x.owner&&r.b===f))&&(!best||x.abs>best.abs))best={side:f,abs:x.abs};return best}
 function reportList(s,faction){
  const box=node("section",undefined,"command-editor");box.append(node("h3","What "+faction+" knows"));
  const rows=R().reports(w,faction);
  if(!rows.length){box.append(node("p","No reports. Enemy and neutral armies are spotted when they come within scouting range (2 to 8 hexes, by size).","subtle"));return box}
  const table=node("table","","intel-table");const head=node("tr");for(const h of ["Army","Owner","Level","Last report","Where","Size"])head.append(node("th",h));table.append(head);
  for(const x of rows){const tr=node("tr");tr.id="intel-"+x.id;
   tr.append(node("td",x.level>=2?name(x.id,x.name):"Unidentified army"),node("td",x.owner),node("td",x.label),node("td",date(s,x.turn,x.day)+(x.stale?" (stale, "+x.ageDays+" days old)":"")),node("td",where(x)),node("td",x.size));
   table.append(tr);
   if(x.types||x.roster||x.note){const d=node("tr"),td=node("td");td.colSpan=6;td.className="subtle";
    td.textContent=[x.types?"Seen: "+x.types.join(", "):"",x.roster?"Roster: "+x.roster.map(r=>r.quantity.toLocaleString("en-CA")+" "+r.name).join("; "):"",x.note??""].filter(Boolean).join(". ");d.append(td);table.append(d)}
   const act=node("tr"),td=node("td");td.colSpan=6;td.append(btn("Show on map",()=>ctx.inspect({type:"hex",id:x.where.hex??x.where.estimate??x.where.near})));
   // P11: the referee answers a sighting for the observing side with ordinary orders.
   if(w.actor===null&&root.EVSPlay?.respond){const at=x.where.hex??x.where.estimate??x.where.near,own=s.groups.filter(g=>g.owner===faction&&E.context().S.present(s,g)).sort((a,b)=>root.EVSCommand.distance(a.hex,at)-root.EVSCommand.distance(b.hex,at)||a.id.localeCompare(b.id));
    if(own.length){const pick=select("Respond with",own.map(g=>[g.id,name(g.id,g.name)+" ("+root.EVSCommand.distance(g.hex,at)+" hexes)"]),choice[x.id]??own[0].id,v=>{choice[x.id]=v},locked);pick.querySelector?.("select")?.setAttribute("id","intel-respond-"+x.id);td.append(pick);
     for(const [c,label] of [["intercept","Intercept"],["evade","Evade"],["hold","Hold"]])td.append(btn(label,()=>{const r=root.EVSPlay.respond(w,{group:choice[x.id]??own[0].id,target:x.id,choice:c});ctx.replace(r.next,r.summary)},locked||c==="intercept"&&x.stale))}}
   act.append(td);table.append(act);
  }
  box.append(table);return box;
 }
 function postureEditor(s){
  const box=node("section",undefined,"command-editor");box.append(node("h3","Army stance, scouts and screens"));
  const groups=s.groups.filter(g=>E.context().S.present(s,g)).sort((a,b)=>a.owner.localeCompare(b.owner)||name(a.id).localeCompare(name(b.id),undefined,{numeric:true}));
  if(!groups.some(g=>g.id===army))army=ctx.selectedArmy?.()??(groups.find(g=>g.owner===side)??groups[0])?.id??"";
  box.append(select("Army",groups.map(g=>[g.id,name(g.id,g.owner+" - "+(g.name??g.id))]),army,v=>{army=v;render()}));
  const g=groups.find(g=>g.id===army);if(!g)return box;
  const cohorts=new Map(s.roster.cohorts.map(c=>[c.id,c])),info=R().profile(s,g,cohorts),p=w.recon?.postures?.[g.id]??{},st=R().stance(w,g.id);
  const edit=patch=>ctx.replace(R().posture(w,g.id,patch),"Posture updated for "+g.id);
  box.append(select("Stance",[["","Automatic: "+st.stance+" ("+st.source+")"],["offensive","Offensive: seek battle"],["defensive","Defensive: fight if challenged"],["evasive","Evasive: avoid battle"]],p.stance??"",v=>edit({stance:v||null}),locked));
  const mounted=info.mounted>0;
  for(const [k,text] of [["scout","Scouting order (+1 to its spotting rolls)"],["screen","Screen (-1 to enemy rolls against it)"]]){const l=node("label",undefined,"command-check"),c=node("input");c.type="checkbox";c.id="intel-"+k;c.checked=!!p[k];c.disabled=locked||!mounted&&!p[k];c.addEventListener("change",()=>{try{edit({[k]:c.checked})}catch(e){ctx.message("Intelligence: "+e.message)}});l.append(c,node("span",text));box.append(l)}
  box.append(node("p",(mounted?info.mounted.toLocaleString("en-CA")+" mounted troops can scout and screen.":"No mounted troops: scouting and screening need them.")+" "+info.people.toLocaleString("en-CA")+" people; "+(info.fighters&&info.mounted*2>info.fighters?"cavalry majority (+1 when spotting).":"no cavalry majority."),"subtle"));
  return box;
 }
 function rollLog(s,faction){
  const d=node("details",undefined,"command-editor");d.append(node("summary","Spotting rolls"));
  const rows=(w.recon?.log??[]).filter(x=>!faction||x.observer===faction).slice(-60).reverse();
  if(!rows.length){d.append(node("p","No rolls yet.","subtle"));return d}
  d.append(node("pre",rows.map(x=>`${date(s,x.turn,x.day)} · ${x.observer} (${x.by}) on ${x.target}, ${x.distance} hexes, ${x.trigger}: D6 ${x.roll}${x.mods.map(m=>(m.value>0?" +":" ")+m.value+" "+m.label).join("")} = ${x.total} -> ${x.gain?"+"+x.gain+" level"+(x.gain>1?"s":"")+" ("+R().LEVELS[x.level]+")":"nothing learned"}`).join("\n")));
  return d;
 }
 function render(){
  host.replaceChildren();if(!w){host.append(node("p","No campaign loaded.","subtle"));return}
  const s=w.state,referee=w.actor===null;
  if(preview)host.append(node("p","Showing the plan you have not confirmed yet.","subtle"));
  host.append(node("p","Spotting rolls use one D6 with modifiers: 4+ learns one level, 6+ two (Contact, Identified, Observed). Rolls happen when an army comes within range, closes in, or after 7 days in range. "+(referee?"You can look at any side.":"You see only your own reports."),"subtle"));
  const factions=s.factions.filter(f=>s.groups.some(g=>g.owner===f));
  if(referee){const seen=newest(),own=s.groups.find(g=>g.id===ctx.selectedArmy?.())?.owner;const mine=(ctx.played?.()??[]).join();if(chosen<(seen?.abs??0)||!factions.includes(side)||mine!==playing)side=factions.includes(seen?.side)?seen.side:factions.includes(own)?own:ctx.played?.()[0]??factions[0]??null;playing=mine;host.append(select("Side",factions.map(f=>[f,f]),side,v=>{side=v;chosen=newest()?.abs??0;render()}))}else side=w.actor;
  if(side)host.append(reportList(s,side));
  if(referee){host.append(postureEditor(s),rollLog(s,side))}
 }
 function update(workspace,pending,isPreview=false){w=workspace;locked=pending;preview=isPreview;if(last===w&&lastLock===locked&&lastPreview===preview)return;last=w;lastLock=locked;lastPreview=preview;render()}
 return {update,reset:()=>{side=null;chosen=-1;army=""}};
}
root.EVSIntelUI=Object.freeze({create,date});
})(globalThis);
