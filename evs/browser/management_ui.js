/* v61a: campaign management over the authoritative workspace. No gameplay rules here. */
(function(root){
"use strict";
const E=root.EVS,fmt=n=>Number(n??0).toLocaleString("en-US"),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),J=x=>JSON.stringify(x,null,2);
const months=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const date=(s,t=s.turn)=>{let x=s.genesis.calendarStart;if(!x)return "Turn "+t;let n=x.month-1+t;return months[n%12]+" "+(x.era??"S.A.")+" "+(x.year+Math.floor(n/12))};
function model(w){
 const s=w.state,{S}=E.context(),D=E.module("./diplomacy.cjs"),co=new Map(s.roster.cohorts.map(c=>[c.id,c])),lots=s.roster.lots.map(l=>({...l,cohort:co.get(l.cohortId)})),factions=new Map(),places=new Map();
 function add(m,k,l){let a=m.get(k)??{};let d=l.cohort.domain;let b=a[d]??{};b[l.status]=(b[l.status]??0)+l.quantity;a[d]=b;m.set(k,a)}
 for(let l of lots){add(factions,l.owner,l);add(places,l.place,l)}
 let counts=(m,k,d,status)=>m.get(k)?.[d]?.[status]??0,ready=(p,d="personnel")=>counts(places,p,d,"ready"),home=new Map((s.genesis.sites??[]).map(d=>[d.id,d.owner]));
 const names=root.EVSMapModel?.armyNames(s),armyName=id=>names?.get(id)??id;
 let battles=s.engagements.map(b=>{let r=s.roster.battles.find(x=>x.id===b.id);return {...b,record:r,draft:w.drafts.find(x=>x.id===b.id),sides:r.sides,system:r.manifest.scopes[0].system,day:r.manifest.day}});
 let contacts=S.contacts(s),sieges=s.sieges.filter(z=>z.status==="active"),pendingPlans=s.roster.plans.filter(p=>p.status==="pending");
 let reviews=D.reviews(s),alerts=[];
 for(let b of battles.filter(b=>b.status==="reserved"))alerts.push({kind:"Battle",text:b.id+" requires settlement or cancellation",target:{type:"hex",id:b.hex}});
 for(let c of contacts){let covered=sieges.some(z=>s.sites.find(d=>d.id===z.site)?.hex===c.hex);alerts.push({kind:covered?"Siege contact":"Field contact",text:c.hex+" · "+c.groups.map(armyName).join(", ")+(covered?" · siege active":" · resolve or disengage before month end"),target:{type:"hex",id:c.hex}})}
 for(let z of sieges)alerts.push({kind:"Siege",text:z.site+" · "+z.attacker+" · "+z.months+" months",target:{type:"site",id:z.site}});
 for(let g of s.groups)if(g.shortage>0||g.lastSupply?.deficit>0)alerts.push({kind:"Supply",text:armyName(g.id)+" · shortage "+fmt(g.shortage||g.lastSupply.deficit),target:{type:"army",id:g.id}});
 for(let d of s.sites)if(d.lastSupply?.deficit>0)alerts.push({kind:"Supply",text:d.id+" · last deficit "+fmt(d.lastSupply.deficit),target:{type:"site",id:d.id}});
 for(let p of pendingPlans.filter(p=>p.due<=s.day+s.rules.monthDays))alerts.push({kind:"Recovery",text:p.id+" · "+fmt(p.quantity)+" due day "+p.due});
 for(let [f,t] of Object.entries(s.genesis.releaseTurn??{}))if(t>=s.turn&&t<=s.turn+1)alerts.push({kind:"Release",text:f+" · "+date(s,t)});
 for(let r of reviews)alerts.push({kind:"Diplomacy",text:r.text});
 return {s,armyName,lots,factions,places,counts,ready,home,battles,contacts,sieges,pendingPlans,reviews,alerts,food:sum(s.groups,g=>g.stock)+sum(s.sites,d=>d.stock),date:date(s),D}
}
function delta(before,after){
 let a=model(before),b=model(after),rows=[],get=(m,f,d,k)=>m.counts(m.factions,f,d,k);
 for(let f of new Set([...a.factions.keys(),...b.factions.keys()]))for(let d of new Set([...Object.keys(a.factions.get(f)??{}),...Object.keys(b.factions.get(f)??{})]))for(let k of new Set([...Object.keys(a.factions.get(f)?.[d]??{}),...Object.keys(b.factions.get(f)?.[d]??{})])){let x=get(a,f,d,k),y=get(b,f,d,k);if(x!==y)rows.push({faction:f,domain:d,status:k,before:x,after:y,delta:y-x})}
 let supplies=[...b.s.groups.map(g=>({...g,type:"army"})),...b.s.sites.map(g=>({...g,type:"site"}))].filter(g=>g.lastSupply?.deficit>0).map(g=>({id:g.id,type:g.type,owner:g.owner,deficit:g.lastSupply.deficit}));
 return {from:a.date,to:b.date,foodBefore:a.food,foodAfter:b.food,produced:b.s.food.produced-a.s.food.produced,consumed:b.s.food.consumed-a.s.food.consumed,discarded:b.s.food.discarded-a.s.food.discarded,rows,supplies}
}
// IndexedDB rather than localStorage: a normal opening save exceeds common localStorage quotas.
// Operations resolve on transaction completion, not on individual request success.
function storage(factory){
 let dbp=null,tail=Promise.resolve();
 function open(){if(!factory)return Promise.reject(Error("Browser local storage unavailable; export a JSON save instead."));if(!dbp)dbp=new Promise((resolve,reject)=>{let r=factory.open("EVS-campaign-checkpoints",1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("saves"))r.result.createObjectStore("saves",{keyPath:"key"})};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error??Error("Cannot open checkpoint database"));r.onblocked=()=>reject(Error("Checkpoint database blocked by another window"))}).catch(e=>{dbp=null;throw e});return dbp}
 function transact(mode,fn){let task=tail.then(async()=>{let db=await open();return new Promise((resolve,reject)=>{let tx=db.transaction("saves",mode),result,req=fn(tx.objectStore("saves"));req.onsuccess=()=>{result=req.result};tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error??req.error??Error("Checkpoint transaction failed"));tx.onabort=()=>reject(tx.error??Error("Checkpoint transaction aborted"))})});tail=task.catch(()=>{});return task}
 return {get:key=>transact("readonly",s=>s.get(key)),put:record=>transact("readwrite",s=>s.put(record)),remove:key=>transact("readwrite",s=>s.delete(key)),keys:()=>transact("readonly",s=>s.getAllKeys())}
}
function create(host,hooks,store){
 if(!store){let factory;try{factory=root.indexedDB}catch{}store=storage(factory)}
 let w=null,trial=null,locked=false,tab="Overview",fullTab="Overview",compactView=false,checkpointOpen=false,filter="",faction="",status="",domain="",page=0,recordId="",checkpointName="checkpoint-1",last=null,lastTrial=null,lastLock=null,saveState="",busyStore=false,renderedStatus=null,cache=null,cacheW=null;
 const node=(tag,t)=>{let x=document.createElement(tag);if(t!==undefined)x.textContent=String(t);return x},put=(p,tag,t)=>{let x=node(tag,t);p.append(x);return x};
 const msg=t=>{saveState=t;if(renderedStatus)renderedStatus.textContent=t;hooks.message(t)};
 function btn(p,t,fn,disabled=false){let x=put(p,"button",t);x.type="button";x.disabled=disabled;x.addEventListener("click",async()=>{try{await fn()}catch(e){msg("Management: "+e.message)}});return x}
 function select(p,label,items,val,change){let l=put(p,"label",label+" "),x=put(l,"select");for(let [v,t] of items){let o=put(x,"option",t);o.value=v}x.value=val;x.addEventListener("change",()=>change(x.value));return x}
 function input(p,label,value){let l=put(p,"label",label+" "),x=put(l,"input");x.value=value;return x}
 function pre(p,v){let x=put(p,"pre",typeof v==="string"?v:J(v));return x}
 function dl(p,filename,documentValue){let url=URL.createObjectURL(new Blob([J(documentValue)],{type:"application/json"})),a=node("a");a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 function table(p,headers,rows){let wrap=put(p,"div");wrap.className="management-table";let t=put(wrap,"table"),h=put(put(t,"thead"),"tr");headers.forEach(k=>put(h,"th",k));let body=put(t,"tbody");for(let row of rows){let tr=put(body,"tr");for(let v of row){let td=put(tr,"td");if(v&&typeof v==="object")td.append(v);else td.textContent=String(v??"—")}}if(!rows.length)put(p,"p","No matching records.");return t}
 function link(label,target){let b=node("button",label);b.type="button";b.addEventListener("click",()=>hooks.inspect(target));return b}
 function action(label,kind,values,target){let b=node("button",label);b.type="button";b.disabled=locked;b.addEventListener("click",()=>{try{hooks.order(kind,values,target)}catch(e){msg("Management: "+e.message)}});return b}
 function pageRows(p,rows){let size=40,max=Math.max(0,Math.ceil(rows.length/size)-1);page=Math.min(page,max);let a=put(p,"div");a.className="management-pagination";btn(a,"Previous",()=>{page--;render()},page===0);put(a,"span",rows.length+" records · page "+(page+1)+" / "+(max+1));btn(a,"Next",()=>{page++;render()},page>=max);return rows.slice(page*size,(page+1)*size)}
 const matches=(...values)=>!filter||values.join(" ").toLowerCase().includes(filter.toLowerCase()),own=f=>!faction||f===faction;
 function getModel(){if(cacheW!==w){cacheW=w;cache=model(w)}return cache}
 function checkpoint(key,workspace){return {key,turn:workspace.state.turn,date:date(workspace.state),actor:workspace.actor,orders:workspace.state.events.length,drafts:workspace.drafts.length,savedAt:new Date().toISOString(),document:E.save(workspace)}}
 function saves(p){
  let box=put(p,"details");box.open=checkpointOpen;box.addEventListener("toggle",()=>{checkpointOpen=box.open});put(box,"summary","Local checkpoints");put(box,"p","The campaign saves itself in this browser as you play, and the campaign you had open before it is kept too. Checkpoints are extra copies you name yourself. They stay in this browser and are lost if its data is cleared, so use Export save for a backup file.");
  let name=input(box,"Named checkpoint",checkpointName);name.addEventListener("input",()=>{checkpointName=name.value});let key=()=>{let k=name.value.trim();if(!k||k==="autosave"||k.length>80)throw Error("Choose a nonempty checkpoint name other than autosave (≤80 characters)");return "named:"+k};
  let list=put(box,"p");btn(box,"List local checkpoints",async()=>{let keys=await store.keys();list.textContent=keys.length?keys.map(k=>k.replace(/^named:/,"")).join(" · "):"No local checkpoints."});
  btn(box,"Save named checkpoint",async()=>{if(!w||locked)throw Error("Confirm or cancel the plan below the map first");let k=key(),snapshot=w,existing=await store.get(k);if(existing&&!root.confirm("Overwrite named checkpoint "+name.value+"?"))return;await store.put(checkpoint(k,snapshot));msg("Named checkpoint saved: "+k.slice(6))},!w||locked||busyStore);
  async function load(k){if(locked||busyStore)throw Error("Confirm or cancel the plan below the map first");let before=w;busyStore=true;try{let r=await store.get(k);if(!r)throw Error("No such checkpoint");if(!root.confirm("Load "+r.key.replace(/^named:/,"")+" ("+r.date+", "+r.orders+" orders)? Export your current campaign first if needed."))return;let candidate=E.resume(r.document);if(w!==before||locked)throw Error("Campaign changed while loading; retry");hooks.replace(candidate);msg("Checkpoint replayed and loaded.")}finally{busyStore=false;render()}}
  btn(box,"Restore named checkpoint",()=>load(key()),locked||busyStore);btn(box,"Restore previous campaign",()=>load("named:previous campaign"),locked||busyStore);
  btn(box,"Delete named checkpoint",async()=>{let k=key();if(root.confirm("Delete only this local checkpoint?")){await store.remove(k);msg("Named checkpoint removed.")}},locked||busyStore);
  renderedStatus=put(box,"p",saveState);renderedStatus.setAttribute("role","status");
 }
 function overview(p,m){
  let s=m.s,ready=sum([...m.factions.keys()],f=>m.counts(m.factions,f,"personnel","ready")),inactive=sum([...m.factions.keys()],f=>m.counts(m.factions,f,"personnel","inactive"));
  put(p,"h3",m.date+" · day "+s.day+" · turn "+s.turn);
  let cards=put(p,"div");cards.className="management-cards";for(let [label,v] of [["Ready personnel",fmt(ready)],["Inactive personnel",fmt(inactive)],["Army groups",s.groups.length],["Settlements",s.sites.length],["Pending engagements",m.battles.filter(x=>x.status==="reserved").length],["Food stock",fmt(m.food)]]){let c=put(cards,"div");put(c,"strong",v);put(c,"small",label)}
  put(p,"p","Conserved food: initial "+fmt(s.food.initial)+" + produced "+fmt(s.food.produced)+(s.food.landed?" + landed from overseas "+fmt(s.food.landed):"")+" − consumed "+fmt(s.food.consumed)+" − discarded "+fmt(s.food.discarded)+" = "+fmt(m.food)+". Abstract food units, not currency.");
  put(p,"h3","Turn decisions and alerts");table(p,["Type","Decision / evidence","Inspect"],pageRows(p,m.alerts.filter(a=>matches(a.kind,a.text))).map(a=>[a.kind,a.text,a.target?link("Inspect",a.target):"—"]));
  put(p,"p","Contacts without an active siege and reserved battles block month advancement. The engine remains the final authority, including defended settlements. Other alerts are advisory.");
  let month=s.events.filter(e=>e.kind==="end-month").at(-1);if(month){put(p,"h3","Last completed month · "+date(s,month.turn));let rows=[...s.groups.map(g=>({...g,type:"army"})),...s.sites.map(d=>({...d,type:"site"}))].filter(x=>x.lastSupply?.deficit>0);table(p,["Location","Faction","Last recorded deficit"],rows.map(x=>[link(x.id,{type:x.type,id:x.id}),x.owner,fmt(x.lastSupply.deficit)]));put(p,"p","Current locations and most recent upkeep records; later orders may have changed stock or readiness.")}
 }
 function render(){
  host.replaceChildren();renderedStatus=null;
  if(!compactView)saves(host);if(!w){put(host,"p","Start or restore a campaign to inspect management records.");return}
  let m=getModel(),s=m.s;put(host,"p",locked?"The campaign as it stands, without the plan below the map.":"The campaign as it stands · "+m.date+" · "+(w.actor??"Referee"));
  if(trial&&trial.state.turn!==s.turn){let d=delta(w,trial),box=put(host,"details");box.open=true;put(box,"summary","The month you have not confirmed yet: "+d.from+" → "+d.to);put(box,"p","Food "+fmt(d.foodBefore)+" → "+fmt(d.foodAfter)+"; produced "+fmt(d.produced)+", consumed "+fmt(d.consumed)+", discarded "+fmt(d.discarded));table(box,["Faction","Kind","Status","Before","After","Change"],d.rows.map(r=>[r.faction,r.domain,r.status,fmt(r.before),fmt(r.after),fmt(r.delta)]));table(box,["Supply deficit location","Owner","Deficit"],d.supplies.map(r=>[r.id,r.owner,fmt(r.deficit)]));put(box,"p","These are changes in how many are in each condition, not deaths. Confirm or cancel below the map.")}
  if(!compactView){let tabs=put(host,"nav");tabs.className="management-tabs";tabs.setAttribute("aria-label","Campaign records");for(let t of ["Overview","Armies","Settlements","Factions","Roster","Recovery & custody","Battles","Journal"])btn(tabs,t,()=>{tab=fullTab=t;filter="";page=0;recordId="";render()}).setAttribute("aria-pressed",String(t===tab))}
  let f=input(host,"Filter",filter);btn(host,"Apply filter",()=>{filter=f.value.trim();page=0;render()});btn(host,"Clear filters",()=>{filter=faction=status=domain="";page=0;render()});
  if(!["Overview","Journal","Battles"].includes(tab))select(host,"Faction / owner",[["","All"],...s.factions.map(f=>[f,f])],faction,v=>{faction=v;page=0;render()});
  if(tab==="Overview"){overview(host,m);return}
  if(tab==="Armies"){
   let rows=s.groups.filter(g=>own(g.owner)&&matches(m.armyName(g.id),g.id,g.owner,g.hex));table(host,["Army","Faction","Hex","Ready people","Ready creatures","Food / capacity","Daily demand","Orders"],pageRows(host,rows).map(g=>[link(m.armyName(g.id)+" ("+g.id+")",{type:"army",id:g.id}),g.owner,g.hex,fmt(m.ready("group:"+g.id)),fmt(m.ready("group:"+g.id,"creature")),fmt(g.stock)+" / "+fmt(g.capacity),fmt(E.context().S.demand(s,g)),!w.actor||w.actor===g.owner?action("March","march",{group:g.id},{type:"army",id:g.id}):"—"]));return
  }
  if(tab==="Settlements"){
   let rows=s.sites.filter(d=>own(d.owner)&&matches(d.id,d.name,d.owner,d.hex));table(host,["Settlement","Current owner","Opening owner","Hex","Ready / inactive people","Monthly production","Food / capacity","Recruitment used / cap","Orders"],pageRows(host,rows).map(d=>[link(d.name??d.id,{type:"site",id:d.id}),d.owner,m.home.get(d.id)??"New depot",d.hex,fmt(m.ready("site:"+d.id))+" / "+fmt(m.counts(m.places,"site:"+d.id,"personnel","inactive")),fmt(d.production),fmt(d.stock)+" / "+fmt(d.capacity),fmt(d.recruited)+" / "+fmt(d.recruitCap),!w.actor||w.actor===d.owner?action("Recruit","recruit",{site:d.id},{type:"site",id:d.id}):"—"]));return
  }
  if(tab==="Factions"){
   put(host,"p","Aims are guidance for whoever plays the faction. Nothing here is a score or ends the campaign.");
   let rows=s.factions.filter(f=>own(f)&&matches(f,m.D.profile(f).ambition));table(host,["Faction","Ready / inactive personnel","Opening sites retained","Standing","Aim"],pageRows(host,rows).map(f=>{let z=m.D.standing(s,f);return [link(f,{type:"faction",id:f}),fmt(m.counts(m.factions,f,"personnel","ready"))+" / "+fmt(m.counts(m.factions,f,"personnel","inactive")),z.retained+" / "+z.home,z.status+" · "+z.occupation,m.D.profile(f).ambition]}));return
  }
  if(tab==="Roster"||tab==="Recovery & custody"){
   const recover=tab!=="Roster",statuses=[...new Set(m.lots.map(l=>l.status))].sort(),domains=[...new Set(m.lots.map(l=>l.cohort.domain))].sort();
   select(host,"Kind",[["","All"],...domains.map(x=>[x,x])],domain,v=>{domain=v;page=0;render()});select(host,"Status",[["","All"],...statuses.map(x=>[x,x])],status,v=>{status=v;page=0;render()});
   let rows=m.lots.filter(l=>(own(l.owner)||recover&&l.custodian===faction)&&(!domain||l.cohort.domain===domain)&&(!status||l.status===status)&&(!recover||["wounded","regrouping","damaged","disabled","captured","missing","unassessed","dead","destroyed"].includes(l.status))&&matches(l.id,l.owner,l.custodian,l.cohort.profile,l.cohort.label,root.EVSMapModel.troopName(l.cohort),l.cohort.role,l.place,l.status));
   let totals={};for(let l of rows){let k=l.cohort.domain+" / "+l.status;totals[k]=(totals[k]??0)+l.quantity}put(host,"p",Object.entries(totals).map(([k,v])=>k+": "+fmt(v)).join(" · ")||"Nothing matches.");
   if(recover&&root.EVSLogistics&&hooks.change){
    const now=root.EVSLogistics.recovery(w),box=put(host,"section");box.className="command-editor";box.id="recovery-setting";put(box,"h3","Recovery of scattered and wounded troops");
    put(box,"p","Troops return at the end of a month, counting only full months in which they were fed. These times are a gameplay choice, not a historical figure.");
    const how=select(box,"Troops return",[["auto","By themselves"],["hand","Only by my orders"]],now.auto?"auto":"hand",()=>{}),months=(label,v)=>{const x=input(box,label,v);x.type="number";x.min=1;x.max=24;return x},scattered=months("Months for scattered troops",now.scattered),wounded=months("Months for wounded troops",now.wounded);
    btn(box,"Save recovery times",()=>hooks.change(root.EVSLogistics.configure(w,{recovery:{auto:how.value==="auto",scattered:Number(scattered.value),wounded:Number(wounded.value)}}),"Recovery times saved."),locked||w.actor!==null)}
   if(recover){let plans=s.roster.plans.filter(p=>{let l=m.lots.find(l=>l.id===p.lotId);return (!faction||l?.owner===faction)&&matches(p.id,l?.cohort.profile,l?.owner,p.status)});put(host,"h3","Recovery plans");table(host,["Plan","Troops or equipment","Quantity","Transition","Due day","Status","Action"],plans.slice(-100).reverse().map(p=>[p.id,p.lotId,fmt(p.quantity),p.from+" → "+p.to,p.due,p.status,p.status==="pending"&&(!w.actor||m.lots.find(l=>l.id===p.lotId)?.owner===w.actor)?action("Cancel plan","cancel-plan",{planId:p.id}):"—"]));if(plans.length>100)put(host,"p","Most recent 100 plans displayed; filter to narrow.");}
   table(host,["Profile / role","Owner / custodian","Domain","Status","Quantity","Location","Order"],pageRows(host,rows).map(l=>{let target=l.place?.startsWith("group:")?{type:"army",id:l.place.slice(6)}:l.place?.startsWith("site:")?{type:"site",id:l.place.slice(5)}:null;let order=l.status==="captured"&&!w.actor?"prisoner":["wounded","regrouping","damaged"].includes(l.status)&&(!w.actor||w.actor===l.owner)?"schedule":null;return [root.EVSMapModel.troopName(l.cohort)+" · "+(l.cohort.role??l.cohort.code??l.cohort.kind),l.owner+" / "+(l.custodian??"—"),l.cohort.domain,l.status,fmt(l.quantity),target?link(l.place,target):l.place??"Unplaced",recover&&order?action(order==="prisoner"?"Custody":"Schedule",order,{lotId:l.id},target):"—"]}));
   btn(host,"Export this list",()=>dl(host,"EVS-roster-turn-"+s.turn+".json",rows));return
  }
  // On the Battles tab a battle is what was fought, who won and what it cost. The engine's own record is under Management.
  if(tab==="Battles"&&compactView&&root.EVSWars&&root.EVSMapModel){
   const names=root.EVSMapModel.make(w,E.context().S),game={LB:"Lost Battles",WotR:"War of the Ring",SBG:"Strategy Battle Game"},cost=(n,of)=>n?fmt(n)+(of?" of "+fmt(of):""):"nobody",side=fs=>fs.map(root.EVSMapModel.realm).join(", ");
   const all=root.EVSWars.battles(s).sort((a,b)=>b.step-a.step).map(x=>({x,place:names.placeName(x.hex),who:x.sides.map(side)})),rows=all.filter(({x,place,who})=>matches(place,x.hex,game[x.system],date(s,x.turn),...who));
   if(!rows.length){put(host,"p","No battles fought yet.");return}
   table(host,["When","Where","What happened","Killed, captured or missing","Game"],pageRows(host,rows).map(({x,place,who:[a,b]})=>[date(s,x.turn),link(place,{type:"hex",id:x.hex}),x.won===null?a+" and "+b+" fought, and nobody left the field.":(x.won?b:a)+" beat "+(x.won?a:b)+".",a+": "+cost(x.lost[0],x.fought[0])+". "+b+": "+cost(x.lost[1],x.fought[1])+".",game[x.system]??"—"]));return
  }
  if(tab==="Battles"){
   let rows=m.battles.filter(b=>matches(b.id,b.hex,b.system,b.status,b.sides.flat().join(" "))).slice().reverse();table(host,["Battle","System","Day","Sides","Hex","State","Record"],pageRows(host,rows).map(b=>{let a=node("button","Inspect record");a.addEventListener("click",()=>{recordId=b.id;render()});return [b.id,b.system,b.day,b.sides.map(x=>x.join(", ")).join(" vs "),link(b.hex,{type:"hex",id:b.hex}),b.status,a]}));
   let b=m.battles.find(b=>b.id===recordId);if(b){put(host,"h3",b.id+" · "+b.status);let settled=b.record.settlement,rows=settled?.components??[],totals={};for(let r of rows)for(let [k,n] of Object.entries(r.counts)){let x="Side "+r.side+" / "+r.domain+" / "+k;totals[x]=(totals[x]??0)+n}if(settled){put(host,"p","Original settlement fates (not current stock, which may have recovered or moved).");table(host,["What became of them","Quantity"],Object.entries(totals).filter(([k,n])=>n).map(([k,n])=>[k,fmt(n)]));pre(host,settled.scopes);btn(host,"Export original settlement",()=>dl(host,b.id+"-settlement.json",settled))}else{put(host,"p","Manifest and scope status:");pre(host,b.draft?.fates.scopes??b.record.manifest.scopes);if(b.status==="reserved")btn(host,"Open reserved battle desk",()=>hooks.battle(b.id),locked||w.actor!==null)}btn(host,"Export battle record",()=>dl(host,b.id+"-record.json",{engagement:{id:b.id,hex:b.hex,status:b.status},record:b.record,draft:b.draft??null}))}return
  }
  if(tab==="Journal"){
   let rows=s.events.filter(e=>matches(e.id,e.kind,e.reason,e.turn,date(s,e.turn))).slice().reverse();table(host,["Turn","Date","Order","ID","Reason","Details"],pageRows(host,rows).map(e=>{let b=node("button","Inspect");b.addEventListener("click",()=>{recordId=e.id;render()});return [e.turn,date(s,e.turn),e.kind,e.id,e.reason,b]}));let e=s.events.find(e=>e.id===recordId);if(e)pre(host,e);btn(host,"Export full strategic journal",()=>dl(host,"EVS-journal-turn-"+s.turn+".json",s.events));return
  }
 }
 return {setView(next,compact=false){next??=fullTab; // no view named: back to the register last open in Management
  if(!["Overview","Armies","Settlements","Factions","Roster","Recovery & custody","Battles","Journal"].includes(next))throw Error("Unknown records view");if(tab===next&&compactView===compact)return;tab=next;compactView=compact;filter=faction=status=domain=recordId="";page=0;render()},update(workspace,preview,pending){w=workspace;trial=preview;locked=pending;if(last===w&&lastTrial===trial&&lastLock===locked)return;last=w;lastTrial=trial;lastLock=locked;render()},store,checkpoint};
}
root.EVSManagement=Object.freeze({model,delta,storage,create,date});
})(globalThis);
