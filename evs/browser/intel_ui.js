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
 const place=hex=>ctx.placeName?.(hex)??hex,miles=n=>n*12,plural=(n,one,many)=>n.toLocaleString("en-CA")+" "+(n===1?one:many),list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a.at(-1);
 // One hex is 12 miles across. An army not seen from close by is only roughly placed.
 function where(x){return x.where.hex?"at "+place(x.where.hex):x.where.estimate?"about "+miles(x.where.within)+" miles from "+place(x.where.near)+", near "+place(x.where.estimate):"within "+miles(x.where.within)+" miles of "+place(x.where.near)}
 // The soldiers of a report by troop name, the largest first, then who leads them. Reports name a troop by its codes
 // (reconnaissance.cjs), so its name is looked up among the troops of its people.
 function rosterText(s,x){
  const names=new Map(),M=root.EVSMapModel,bare=t=>t.replace(/\s*\[[^\]]*\]/g,"").replace(/ · .*$/,"").replace(/ — .*$/,"").replace(" existing support crew"," crew").trim(),rank={Captain:["captain","captains"],"Banner bearer":["banner bearer","banner bearers"],Musician:["musician","musicians"]};
  for(const c of s.roster.cohorts){const label=c.label&&!/remainder/i.test(c.label)?c.label:"",key=(label?label+" - ":"")+(c.profile??c.kind)+" "+(c.code??c.kind);if(!names.has(key)||c.faction===x.owner)names.set(key,{c,label})}
  const troops=new Map(),leaders=new Map(),heroes=[],add=(m,k,n)=>m.set(k,(m.get(k)??0)+n);
  for(const r of x.roster){const found=names.get(r.name);if(!found){add(troops,bare(r.name),r.quantity);continue}
   const {c,label}=found;if(c.kind==="hero")heroes.push(bare(label||r.name));else if(rank[label])add(leaders,label,r.quantity);else add(troops,bare(M?.troopName?M.troopName(c):r.name),r.quantity)}
  const most=m=>[...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  const all=most(troops),few=all.length>8?all.slice(0,7):all,rest=all.slice(few.length);
  return few.map(([k,n])=>n.toLocaleString("en-CA")+" "+k).join(", ")+(rest.length?", and "+rest.reduce((t,[,n])=>t+n,0).toLocaleString("en-CA")+" of "+rest.length+" other kinds":"")+(leaders.size?". With "+list(most(leaders).map(([k,n])=>plural(n,...rank[k]))):"")+(heroes.length?". Led by "+list(heroes):"");
 }
 // The side with something to answer: whoever last saw an enemy, else the selected army's side, else the side played.
 // With a side played, only its own sightings count.
 function newest(){const mine=ctx.played?.()??[];let best=null;for(const [f,known] of Object.entries(w.recon?.intel??{}))if(!mine.length||mine.includes(f))for(const x of Object.values(known))if(w.state.relations.some(r=>r.kind==="hostile"&&(r.a===f&&r.b===x.owner||r.a===x.owner&&r.b===f))&&(!best||x.abs>best.abs))best={side:f,abs:x.abs};return best}
 function reportList(s,faction){
  const box=node("section",undefined,"command-editor");box.append(node("h3","What "+faction+" knows"));
  const rows=R().reports(w,faction);
  if(!rows.length){box.append(node("p","No reports. Enemy and neutral armies are spotted when they come within scouting range (2 to 8 hexes, by size).","subtle"));return box}
  for(const x of rows){const card=node("section",undefined,"command-card intel-report"),seen=x.level>=2;card.id="intel-"+x.id;
   card.append(node("strong",(seen?name(x.id,x.name):"Army not identified yet")+(seen&&name(x.id,x.name).includes(x.owner)?"":" ("+x.owner+")")),
    node("p",x.owner+" has "+x.size.replace("-"," to ")+" soldiers "+where(x)+", "+date(s,x.turn,x.day)+(x.stale?". Old news: "+x.ageDays+" days ago":"")+"."));
   const told=[x.roster?rosterText(s,x):x.types?"Seen: "+x.types.join(", "):"",x.note?"Creatures are not counted in its size":""].filter(Boolean);
   if(told.length)card.append(node("p",told.join(". ")+".","subtle"));
   const td=node("div",undefined,"command-actions-row");td.append(btn("Show on map",()=>ctx.inspect({type:"hex",id:x.where.hex??x.where.estimate??x.where.near})));
   // P11: the referee answers a sighting for the observing side with ordinary orders.
   if(w.actor===null&&root.EVSPlay?.respond){const at=x.where.hex??x.where.estimate??x.where.near,own=s.groups.filter(g=>g.owner===faction&&E.context().S.present(s,g)).sort((a,b)=>root.EVSCommand.distance(a.hex,at)-root.EVSCommand.distance(b.hex,at)||a.id.localeCompare(b.id));
    if(own.length){const pick=select("Respond with",own.map(g=>[g.id,name(g.id,g.name)+" ("+(root.EVSCommand.distance(g.hex,at)?"about "+miles(root.EVSCommand.distance(g.hex,at))+" miles away":"there")+")"]),choice[x.id]??own[0].id,v=>{choice[x.id]=v},locked);pick.querySelector?.("select")?.setAttribute("id","intel-respond-"+x.id);td.append(pick);
     for(const [c,label] of [["intercept","Intercept"],["evade","Evade"],["hold","Hold"]])td.append(btn(label,()=>{const r=root.EVSPlay.respond(w,{group:choice[x.id]??own[0].id,target:x.id,choice:c});ctx.replace(r.next,r.summary)},locked||c==="intercept"&&x.stale))}}
   card.append(td);box.append(card);
  }
  return box;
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
  const how=node("details");how.append(node("summary","How armies are spotted"),node("p","One D6 with modifiers is rolled when an army comes within scouting range (2 to 8 hexes of 12 miles, by its size), when it comes closer, and after 7 days in range. A 4 or more learns one level, a 6 or more two: its people and rough size, then which army it is, then its troops.","subtle"));host.append(how);
  if(!referee)host.append(node("p","You see only your own reports.","subtle"));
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
