/* v60a strategic interface — diplomacy and strategic orders share validated previews. */
(function(root){
"use strict";
const E=root.EVS,M=root.EVSMapModel,el=id=>document.getElementById(id),status=el("status");
let w=null,trial=null,model=null,selection=null,mode="terrain",reference="Lindon",busy=false,marchAccess=null;
const months=["January","February","March","April","May","June","July","August","September","October","November","December"];
function node(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;return n}
function append(parent,...children){parent.append(...children);return parent}
function clear(parent){parent.replaceChildren();return parent}
function button(text,action,cls){let b=node("button",text,cls);b.type="button";b.addEventListener("click",action);return b}
function msg(s){status.textContent=s}
const map=root.EVSMapView.create(el("map"),sel=>choose(sel,false),v=>{el("scale").textContent="100 px ≈ "+Math.max(1,Math.round(v.scaleMiles))+" miles · 12 mi/hex"});
function previewOrder(e){
 if(!w||trial||busy)throw Error("Finish the active preview first.");
 const next=E.order(w,e),summary=root.EVSOrders.summarize(w,next);trial=next;el("order-summary").textContent=summary;el("order-summary").hidden=false;msg("Order preview — review the consequences, then commit or cancel.");refresh()
}
const orders=root.EVSOrders.create(el("order-editor"),{location:()=>location(selection),route:(p,a)=>map.setRoute(p,a),access:actor=>{marchAccess=actor;map.setAccess(actor);el("access-legend").hidden=!actor;el("access-legend").textContent=actor?"Rose overlay: land denying "+actor+" military passage. Not a movement-range overlay.":""},pending:()=>!!trial,preview:previewOrder});
const diplomacy=root.EVSDiplomacy.create(el("diplomacy-editor"),{pending:()=>!!trial,preview:previewOrder,commit:()=>el("confirm").click(),cancel:()=>el("cancel").click(),faction:sel=>{const x=M.selected(model,sel);return sel?.type==="faction"?x?.name:x?.owner}});
const battles=root.EVSBattles.create(el("battle-editor"),{location:()=>location(selection),message:msg,preview:(candidate,summary)=>{if(!w||trial||busy||w.actor!==null)throw Error("Finish active preview and switch to referee");trial=candidate;el("order-summary").textContent=summary;el("order-summary").hidden=false;msg("Battle preview — review the consequences, then commit or cancel.");refresh()},commit:(candidate,message)=>{if(!w||trial||busy||w.actor!==null)throw Error("Finish active preview and switch to referee");w=candidate;msg(message);refresh()}});
function replaceWorkspace(candidate){management.pause();w=candidate;trial=null;selection=null;model=null;el("order-summary").hidden=true;map.setRoute([],[]);marchAccess=null;map.setAccess(null);refresh(true)}
const management=root.EVSManagement.create(el("management-editor"),{message:msg,replace:candidate=>{if(trial||busy)throw Error("Finish the preview first");replaceWorkspace(candidate)},inspect:sel=>choose(sel),order:(kind,values,target)=>{if(!w||trial||busy)throw Error("Finish the preview first");if(target)choose(target);orders.setKind(kind,values);el("order-editor").scrollIntoView?.({block:"start",behavior:"smooth"})},battle:id=>{if(!w||trial||busy||w.actor!==null)throw Error("Switch to referee");battles.open(id);el("battle-editor").scrollIntoView?.({block:"start",behavior:"smooth"})}});
function active(){return trial||w}
function date(c){return c?months[c.month-1]+" · "+c.era+" "+c.year:"Turn "+(active()?.state.turn??0)}
function choose(sel,jump=true){
 if(!model||!M.selected(model,sel))return;
 selection=sel;map.setSelection(sel);const h=location(sel);if(jump&&h)map.jump(h);if(!trial)orders.selection(sel,sel.type==="hex"?h:null);details();controls()
}
function location(sel){
 const x=M.selected(model,sel);return sel?.type==="hex"?x?.id:sel?.type==="faction"?x?.sites[0]?.hex??x?.groups[0]?.hex??[...model.hexes.values()].find(h=>h.owner===x?.name)?.id:x?.hex
}
function row(parent,name,detail,sel){
 const b=button("",()=>choose(sel),"row-link");append(b,node("span",name),node("span",detail));parent.append(b)
}
function owner(parent,name){
 if(name==null){parent.append(node("p","Unassigned / no faction control","empty"));return}
 const b=button("",()=>choose({type:"faction",id:name}),"owner-link");const sw=node("span",undefined,"swatch");sw.style.background=M.factionColor(name);append(b,sw,node("span",name));parent.append(b)
}
function metrics(p,rows){let a=node("div",undefined,"metrics");for(const [label,value] of rows){let box=node("div",undefined,"metric");append(box,node("strong",value),node("span",label));a.append(box)}p.append(a)}
function kv(p,rows){let a=node("dl",undefined,"kv");for(const [k,v] of rows)append(a,node("dt",k),node("dd",v??"—"));p.append(a)}
function section(p,title){let a=node("div");append(p,node("h3",title),a);return a}
function desc(p,text){p.append(node("p",text,"empty"))}
function lots(p,a){
 const container=section(p,"Physical roster at this location ("+a.lots.length+" lots)");
 if(!a.lots.length){desc(container,"No recorded lots.");return}
 const box=node("div",undefined,"lots"),t=node("table"),head=node("thead"),tr=node("tr");
 for(const k of ["Profile / asset","Status","Qty"])tr.append(node("th",k));head.append(tr);t.append(head);
 const body=node("tbody");for(const l of a.lots){let r=node("tr"),label=l.label;append(r,node("td",label+" ["+l.domain+"]"),node("td",l.status),node("td",M.fmt(l.quantity)));r.title=l.owner+" · "+l.profile+" · "+l.id;body.append(r)}t.append(body);box.append(t);container.append(box)
}
function neighbors(p,h){
 let n=section(p,"Adjacent hexes");for(const [q,r] of [[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]]){let x=model.hexes.get((h.q+q)+","+(h.r+r));if(x)row(n,x.id,x.terrain,{type:"hex",id:x.id})}
}
function detailLocation(p,h){
 const ds=model.sitesAt.get(h.id)??[],gs=model.groupsAt.get(h.id)??[];
 let a=section(p,"Settlements ("+ds.length+")");for(const d of ds)row(a,d.name??d.id,d.owner,{type:"site",id:d.id});if(!ds.length)desc(a,"No settlement in this hex.");
 a=section(p,"Armies ("+gs.length+")");for(const g of gs)row(a,g.id,M.fmt(model.tally("group:"+g.id).readyPersonnel)+" ready",{type:"army",id:g.id});if(!gs.length)desc(a,"No army in this hex.")
}
function quickOrders(p,sel,x){
 if(trial||busy||!w||w.actor&&x.owner!==w.actor)return;
 const actions=node("div",undefined,"quick-orders"),go=(label,kind,values={})=>actions.append(button(label,()=>perform(()=>{orders.setKind(kind,values);el("order-editor").scrollIntoView?.({block:"start",behavior:"smooth"})}),"quick-action"));
 if(sel.type==="army"){go("March","march",{group:x.id});go("Load food","load",{group:x.id});go("Split","split",{group:x.id});go("Occupy","occupy",{group:x.id})}
 if(sel.type==="site"){go("Recruit","recruit",{site:x.id});go("Form army","form",{site:x.id});go("Send freight","freight",{from:x.id})}
 if(actions.children.length)p.append(actions)
}
function groupSupply(p,g,a){
 const r=model.s.rules,days=a.dailyDemand?Math.floor(g.stock/a.dailyDemand):null;
 kv(p,[["Supply stock",M.fmt(g.stock)],["Capacity",M.fmt(g.capacity)],["Daily demand",M.fmt(a.dailyDemand)],["Stock at current demand",days===null?"No demand":days+" days"],["Last month deficit",g.lastSupply?M.fmt(g.lastSupply.deficit):"Not assessed"],["Current shortage",M.fmt(g.shortage??0)]])
}
function details(){
 const p=clear(el("details")),title=el("detail-title");
 if(!model){title.textContent="Campaign overview";desc(p,"Start a new S.A. 1693 campaign or import an existing save.");return}
 const s=model.s,x=M.selected(model,selection);
 if(!x){title.textContent="Campaign overview";
  const ready=[...model.factionIndex.values()].reduce((n,f)=>n+f.ready,0),reserve=[...model.factionIndex.values()].reduce((n,f)=>n+f.inactive,0);
  metrics(p,[["Hexes",M.fmt(s.hexes.length)],["Settlements",M.fmt(s.sites.length)],["Army groups",M.fmt(s.groups.length)],["Factions / independent regions",M.fmt(s.factions.length)],["Ready personnel",M.fmt(ready)],["Inactive personnel",M.fmt(reserve)]]);
  kv(p,[["Campaign day",M.fmt(s.day)],["Turn",s.turn],["Phase",s.phase],["Food produced",M.fmt(s.food.produced)],["Food consumed",M.fmt(s.food.consumed)],["Order journal",M.fmt(s.events.length)]]);
  const a=section(p,"Principal military factions");a.className="section-list";for(const f of [...model.factionIndex.values()].filter(f=>f.ready||f.inactive).sort((a,b)=>b.ready-a.ready))row(a,f.name,M.fmt(f.ready)+" ready",{type:"faction",id:f.name});return
 }
 if(selection.type==="hex"){
  title.textContent="Hex "+x.id;owner(p,x.owner);metrics(p,[["Terrain",x.terrain],["Movement cost",s.rules.terrainCost[x.terrain]??"Blocked"]]);
  kv(p,[["Axial coordinates",x.id],["Opening control",model.openingOwners.get(x.id)??"Unassigned"],["Control changed",model.changed.has(x.id)?"Yes":"No"],["Source hex",x.sourceId??(x.sourceColumn===undefined?"Extension":x.sourceColumn+", "+x.sourceRow)],["Starting territorial affiliation",x.claim??"Unassigned"],["Archived owner / controller",(x.archiveOwner??"Unassigned")+" / "+(x.archiveController??"Unassigned")],["Claim status",x.claimStatus??"—"],["Alternate claim",x.alternateClaim??"—"],["Mountain grade",x.mountainGrade??"—"],["Diplomatic status",model.relation(reference,x.owner)],["Hostile contact",model.contacts.has(x.id)?"Yes":"No"]]);
  if(marchAccess){const z=root.EVSOrders.accessDiagnostic(s,marchAccess);if(z.imp(x)||z.denied(x))p.append(node("p",z.imp(x)?"Impassable land or water: "+x.terrain:"Military passage denied to "+marchAccess+" by "+x.owner+". Negotiate passage before marching.","notice"))}
  if(x.evidence||x.adjudication)p.append(node("p",[x.evidence,x.adjudication].filter(Boolean).join(" · "),"notice"));
  detailLocation(p,x);neighbors(p,x);return
 }
 if(selection.type==="army"){
  title.textContent=x.id;owner(p,x.owner);quickOrders(p,selection,x);const a=model.tally("group:"+x.id);
  metrics(p,[["Ready personnel",M.fmt(a.readyPersonnel)],["Personnel aboard",M.fmt(a.personnel)],["Creatures aboard",M.fmt(a.creatures)],["Hardware aboard",M.fmt(a.hardware)]]);
  row(p,"Location · "+x.hex,model.hexes.get(x.hex)?.terrain??"",{type:"hex",id:x.hex});
  kv(p,[["Movement spent",x.spent+" / "+s.rules.movement],["Movement remaining",Math.max(0,s.rules.movement-x.spent)],["March days",x.marchDays??0]]);
  groupSupply(p,x,a);lots(p,a);return
 }
 if(selection.type==="site"){
  title.textContent=x.name??x.id;owner(p,x.owner);quickOrders(p,selection,x);const a=model.tally("site:"+x.id);
  metrics(p,[["Monthly production",M.fmt(x.production)],["Stock",M.fmt(x.stock)],["Fort level",x.fort],["Inactive local assets",M.fmt(a.inactive)]]);
  row(p,"Location · "+x.hex,model.hexes.get(x.hex)?.terrain??"",{type:"hex",id:x.hex});
  kv(p,[["Site ID",x.id],["Opening control",model.openingSites.has(x.id)?model.openingSites.get(x.id)??"Unassigned":"New site"],["Recruitment this month",M.fmt(x.recruited)+" / "+M.fmt(x.recruitCap)],["Ready personnel at site",M.fmt(a.readyPersonnel)],["Release turn",s.genesis.releaseTurn?.[x.owner]??"No restriction"]]);
  groupSupply(p,x,a);if(x.evidence)p.append(node("p",x.evidence,"notice"));lots(p,a);return
 }
 title.textContent=x.name;metrics(p,[["Controlled hexes",M.fmt(x.hexes)],["Settlements",x.sites.length],["Armies",x.groups.length],["Ready personnel",M.fmt(x.ready)],["Inactive personnel",M.fmt(x.inactive)]]);
 const rel=model.relation(reference,x.name),access=model.permissions.get(JSON.stringify([reference,x.name]));kv(p,[["Reference faction",reference],["Relationship",rel],["Explicit transit permission",access?.transit?"Yes":"None recorded"],["Explicit supply permission",access?.supply?"Yes":"None recorded"]]);
 const D=E.module("./diplomacy.cjs"),profile=D.profile(x.name),standing=D.standing(s,x.name),v=D.view(s);kv(p,[["Disposition",profile.alignment],["Goodwill",D.attitudes[v.attitude(reference,x.name)+2]+" ("+v.attitude(reference,x.name)+")"],["Political standing",standing.status],["Opening sites retained",standing.retained+"/"+standing.home]]);desc(p,"Objective: "+profile.ambition);desc(p,"Grievance: "+profile.grievance);desc(p,"Goodwill and actual allegiance differ. Explicit supply and transit rights are not the full movement legality rule.");
 const a=section(p,"Settlements");for(const d of x.sites)row(a,d.name??d.id,d.hex,{type:"site",id:d.id});if(!x.sites.length)desc(a,"None controlled.");
 const b=section(p,"Armies");for(const g of x.groups)row(b,g.id,M.fmt(model.tally("group:"+g.id).readyPersonnel)+" ready",{type:"army",id:g.id});if(!x.groups.length)desc(b,"None controlled.");
 const c=section(p,"Recorded relations");for(const r of s.relations.filter(r=>r.a===x.name||r.b===x.name)){const other=r.a===x.name?r.b:r.a;row(c,other,r.kind,{type:"faction",id:other})}if(!c.children.length)desc(c,"No explicit relationships; neutral by default.")
}
function legends(){
 const p=clear(el("legend")),key=(name,color)=>{let a=node("span",undefined,"key"),s=node("span",undefined,"swatch");s.style.background=color;append(a,s,node("span",name));p.append(a)};
 if(mode==="political"){key("Water",M.terrain.water);key("Unassigned",M.factionColor(null));key("Unresolved terrain",M.terrain.review);key("Changed control outline","#fff1a4");if(model){const names=model.restored?new Set([...model.hexes.values()].map(h=>model.changed.has(h.id)?h.owner:h.claim??h.archiveOwner??h.owner).filter(Boolean)):new Set(model.owners.keys());for(const name of [...names].sort())key(name,M.factionColor(name));if(model.restored)p.append(node("span","Hatching: disputed affiliation · opening map shows archived claims; changed control outlined; inspect hex for controller."))}}
 else if(mode==="diplomatic"){key("Water",M.terrain.water);key("Unresolved terrain",M.terrain.review);for(const [name,color] of Object.entries(M.dip))key(name,color);p.append(node("span","Reference: "+reference+" · actual war/alliance takes precedence; friendly/unfriendly indicate goodwill while politically neutral."))}
 else if(mode==="logistics"){key("Stock ≥55% capacity","#78bf98");key("20–55%","#e8ba63");key("Low stock / actual deficit","#e17460");key("No capacity","#b4b6b3");key("Recorded freight flow","#80d3ed");key("Road","#d4bf93");key("Blocked edge","#e4877a")}
 else if(mode==="military"){p.append(node("span","Circle size represents ready personnel; colour identifies first army’s faction. Stack count is shown."));key("Settlement","#e7d6ad");key("Contact","#ff8f79")}
 else if(mode==="economic"){key("Production marker","#e4bb6b");p.append(node("span","Larger squares indicate higher recorded monthly production. Values are abstract food units."))}
 if(["terrain","military","economic","logistics"].includes(mode))for(const [name,color] of Object.entries(M.terrain).filter(([n])=>n!=="outside"))key(name==="review"?"Unresolved":name,color);
}
function alerts(){
 const p=clear(el("alerts"));let n=0;
 if(model){const s=model.s;
  for(const h of model.contacts){row(p,"Hostile contact · "+h,"Resolve or disengage",{type:"hex",id:h});n++}
  for(const z of s.sieges.filter(z=>z.status==="active")){row(p,"Active siege · "+z.site,z.attacker,{type:"site",id:z.site});n++}
  for(const g of s.groups.filter(g=>g.shortage>0||g.lastSupply?.deficit>0)){row(p,"Supply deficit · "+g.id,M.fmt(g.lastSupply?.deficit??g.shortage),{type:"army",id:g.id});n++}
  for(const d of s.sites.filter(d=>d.lastSupply?.deficit>0)){row(p,"Settlement deficit · "+(d.name??d.id),M.fmt(d.lastSupply.deficit),{type:"site",id:d.id});n++}
  for(const [f,t] of Object.entries(s.genesis.releaseTurn??{}))if(t===s.turn){row(p,"Recruitment unlocked",f,{type:"faction",id:f});n++}
 }
 if(!n)desc(p,model?"No current contacts, active sieges or recorded shortages.":"No campaign loaded.");el("alert-count").textContent=String(n)
}
function search(){
 const p=clear(el("results")),q=el("search").value;if(!model||!q.trim())return;
 const r=M.search(model,q);for(const x of r)row(p,x.name,x.type+" · "+x.detail,x);if(!r.length)desc(p,"No matches.")
}
function options(){
 const a=el("actor"),r=el("reference"),s=active()?.state;clear(a);clear(r);
 let o=node("option","Referee (all factions)");o.value="";a.append(o);
 if(s)for(const f of s.factions){for(const select of [a,r]){let n=node("option",f);n.value=f;select.append(n)}}
 if(s&&!s.factions.includes(reference))reference=s.factions[0]??"";
 a.value=active()?.actor??"";r.value=reference
}
function controls(){
 const has=!!w;for(const id of ["save","actor","reference","search","overview","zoom-in","zoom-out","fit"])el(id).disabled=!has||busy;
 el("actor").disabled=!has||!!trial||busy;el("reference").disabled=!has||busy||!!w?.actor;el("advance").disabled=!has||!!trial||busy||w.actor!==null;
 el("advance").title=has&&w.actor!==null?"Switch to referee to advance the month":"Preview without committing";
 el("confirm").disabled=!trial||busy;el("cancel").disabled=!trial||busy;const k=trial?.state.events.at(-1)?.kind,orderLocal=!!trial&&k!=="diplomacy"&&k!=="end-month"&&!["battle","settle","cancel-battle"].includes(k),battleLocal=!!trial&&["battle","settle","cancel-battle"].includes(k);el("local-order-controls").hidden=!orderLocal;el("local-battle-controls").hidden=!battleLocal;el("battle-summary").textContent=battleLocal?el("order-summary").textContent:"";for(const id of ["local-order-commit","local-order-cancel","local-battle-commit","local-battle-cancel"])el(id).disabled=busy||!trial;el("locate").disabled=!has||!selection||!location(selection)||busy;
 el("start").disabled=busy;el("load").disabled=busy;el("use-selection").disabled=!has||!selection||!!trial||busy;orders.update(w,selection,!!trial||busy);diplomacy.update(w,active(),selection,!!trial||busy);battles.update(w,!!trial||busy);management.update(w,trial,!!trial||busy);for(const b of el("modes").children)b.disabled=!has||busy
}
function refresh(reset=false){
 const a=active();if(!a){controls();return}
 if(!model||model.s!==a.state){model=M.make(a,E.context().S);map.setModel(model,reset)}
 if(selection&&!M.selected(model,selection))selection=null;
 if(a.actor!==null)reference=a.actor;
 options();map.setMode(mode,reference);map.setSelection(selection);el("mode-title").textContent=M.labels[mode];
 el("date").textContent=(trial?"PREVIEW · ":"")+date(model.calendar);
 el("date").classList.toggle("preview",!!trial);el("warning").textContent=(trial?"UNCOMMITTED ORDER PREVIEW — export still saves the current campaign. ":"")+(model?.restored?"Restored v42 geography · archived affiliations and current control; historical boundaries remain provisional.":"Legacy provisional geography: imported save retains its original map.");
 details();legends();alerts();search();controls()
}
function perform(fn,reset=false){try{fn();refresh(reset)}catch(e){msg("Error: "+e.message);controls()}}
for(const m of M.modes){let b=button(M.labels[m].replace("Territorial control","Political").replace("Diplomatic relations","Diplomatic").replace("Military forces","Military").replace("Settlement production","Economic").replace("Supply and freight","Logistics"),()=>{mode=m;for(const x of el("modes").children)x.setAttribute("aria-pressed",String(x===b));refresh()});b.setAttribute("aria-pressed",String(m===mode));el("modes").append(b)}
el("actor").addEventListener("change",()=>perform(()=>{w=E.context().C.select(w,el("actor").value||null);msg(w.actor?"Controlling "+w.actor:"Referee control")}));
el("reference").addEventListener("change",()=>{reference=el("reference").value;if(w?.actor&&reference!==w.actor){el("reference").value=w.actor;msg("Switch to referee to use another diplomatic reference.");return}refresh()});
el("search").addEventListener("input",search);el("search").addEventListener("keydown",e=>{if(e.key==="Enter"&&el("results").firstElementChild?.tagName==="BUTTON")el("results").firstElementChild.click()});
el("use-selection").addEventListener("click",()=>orders.use(selection));
el("overview").addEventListener("click",()=>{selection=null;map.setSelection(null);details();controls()});
el("zoom-in").addEventListener("click",()=>map.zoom(1.4));el("zoom-out").addEventListener("click",()=>map.zoom(1/1.4));el("fit").addEventListener("click",()=>map.reset());el("locate").addEventListener("click",()=>map.jump(location(selection)));
el("start").addEventListener("click",()=>perform(()=>{if(w&&!root.confirm("Replace this campaign? Export your save first if needed."))return;const candidate=E.open();replaceWorkspace(candidate);msg("March S.A. 1693 campaign created.")},true));
el("advance").addEventListener("click",()=>perform(()=>{trial=E.order(w,{kind:"end-month",reason:"Browser month preview"});el("order-summary").textContent=root.EVSOrders.summarize(w,trial);el("order-summary").hidden=false;msg("Preview only — review alerts, then commit or cancel.")}));
el("confirm").addEventListener("click",()=>perform(()=>{if(!trial)return;const k=trial.state.events.at(-1).kind;w=trial;trial=null;el("order-summary").hidden=true;map.setRoute([],[]);msg(k==="end-month"?"Month committed.":"Order committed.")}));
el("cancel").addEventListener("click",()=>perform(()=>{trial=null;el("order-summary").hidden=true;map.setRoute([],[]);msg("Preview cancelled.")}));
el("save").addEventListener("click",()=>perform(()=>{let url=URL.createObjectURL(new Blob([E.serialize(w)],{type:"application/json"})),a=node("a");a.href=url;a.download="EVS-turn-"+w.state.turn+".json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);msg("Current campaign exported.")}));
el("load").addEventListener("change",async()=>{let f=el("load").files[0];if(!f)return;busy=true;controls();try{if(w&&!root.confirm("Replace this campaign with the imported save?"))return;let candidate=E.resume(await f.text());replaceWorkspace(candidate);msg("Save replayed and loaded.")}catch(e){msg("Import failed: "+e.message)}finally{el("load").value="";busy=false;controls()}});
try{E.context();msg("Ready. Start a campaign or import a save.");controls();legends()}catch(e){msg("Engine initialization failed: "+e.message)}
})(globalThis);
