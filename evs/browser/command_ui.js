/* EVS campaign command workspace; previews use the shared transactional tray. */
(function(root){
"use strict";
const C=root.EVSCommand,M=root.EVSMapModel;
function create(host,ctx){
 let w=null,locked=true,form={kind:"assemble",name:"",filter:"all",target:"hex:76,19",custom:"76,19",radius:0,region:"",regionRadius:12,recruits:1000,autoLoad:true,ids:new Set()},coalitionName="",coalitionId="",coalitionFactions=new Set(),analysis=null,cache=null;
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
 function run(id=null){const r=root.EVSLogistics?root.EVSLogistics.run(w,{only:id,policies:!id}):C.execute(w,id);analysis=r;cache=null;if(r.commands||r.next!==w){ctx.preview(r.next,C.summary(r));return}ctx.message(r.issues.length?"No orders executed — review the holds below.":"No further orders needed.");render()}
 function render(){
  host.replaceChildren();if(!w){host.append(node("p","Start or import a campaign to issue commands.","empty"));return}
  const s=w.state,p=C.data(w),referee=w.actor===null;
  if(!referee){host.append(node("p","Switch Control to Referee to create or execute campaign-wide operations.","notice"));return}
  const active=p.operations.filter(o=>!o.paused),ready=node("div",undefined,"command-overview");append(ready,node("div",active.length+" active operation(s)","command-stat"),node("div",p.operations.reduce((n,o)=>n+o.members.length,0)+" assignments","command-stat"),node("div","Turn "+s.turn,"command-stat"));host.append(ready);
  const actions=node("div",undefined,"command-actions-row"),runAll=btn("Preview active operations",()=>run(),"primary");runAll.id="cc-preview";runAll.disabled=locked||!active.length;append(actions,runAll,btn("Review routes & blockers",()=>{cache={state:s,command:w.command,rows:C.report(w)};render()}),btn("Diplomacy",ctx.diplomacy),btn("Supply network",ctx.logistics));host.append(actions);
  host.append(node("p","Operations persist across turns. The month preview executes active operations first. Enable Supply network automation to automatically provision and relay food. Actual rights, stocks and capacity remain authoritative.","subtle"));
  if(analysis&&!locked){let a=node("details",undefined,"command-result");a.open=true;a.append(node("summary","Latest operation preview / holds"),node("pre",C.summary(analysis)));host.append(a)}
  if(p.operations.length){let list=node("div",undefined,"command-operations");for(let o of p.operations){
    let card=node("article",undefined,"command-card"),head=node("div",undefined,"command-card-head"),title=node("div");append(title,node("strong",o.name),node("span",C.labels[o.kind]+(o.paused?" · Paused":" · Active"),"subtle"));append(head,title,btn(o.paused?"Resume":"Pause",()=>refreshPlan(C.pause(w,o.id,!o.paused),o.paused?"Operation resumed":"Operation paused")),btn("Remove",()=>{if(root.confirm("Remove this standing operation? Existing army movement and orders remain.")){let next=w;for(let n of root.EVSLogistics?.data(w).networks??[])if(n.operation===o.id)next=root.EVSLogistics.cancelNetwork(next,n.id);refreshPlan(C.remove(next,o.id),"Operation removed; associated network authorization cancelled") }}));card.append(head);
    let t=o.kind==="mobilize"?"Up to "+fmt(o.recruits)+" ordinary foot per selected site; once only":o.target.type==="group"?"Reinforce "+o.target.id:(C.objectives(s).find(x=>x.id===o.target.id)?.name??o.target.id)+" · "+(o.radius?o.radius+"-hex staging radius":"Exact hex");card.append(node("p",t,"command-target"));const log=root.EVSLogistics;if(log?.requiresInfrastructure(w,o)){let d=log.deploymentStatus(w,o);card.append(node("p",(d.ready?(d.fullyReady===false?"Partial departure clearance: ":d.commissioning?.length?"Physical buffers ready: ":"Infrastructure cleared: "):"Infrastructure HOLD: ")+d.reason,d.ready?"subtle":"notice"),btn("Review deployment supply",ctx.logistics))}
    const details=node("div",undefined,"command-members");for(let m of o.members){let a=(o.kind==="mobilize"?s.sites:s.groups).find(x=>x.id===m.id),r=cache?.state===s&&cache?.command===w.command?cache.rows.find(x=>x.op===o.id&&x.id===m.id):null,c=o.kind==="mobilize"?o.completed.find(x=>x.id===m.id):null,goal=o.kind!=="mobilize"?(o.target.type==="group"?s.groups.find(g=>g.id===o.target.id)?.hex:o.target.id):null,arr=a&&goal&&C.distance(a.hex,goal)<=o.radius;
      let row=node("div",undefined,"command-member"),link=btn((a?.name??m.id)+" · "+m.owner,()=>{if(a)ctx.inspect({type:o.kind==="mobilize"?"site":"army",id:m.id})},"row-link");link.disabled=!a;
      let status=r?.status??(c?"Complete":!a?"Missing":arr?"In objective area":o.paused?"Paused":"Assigned");let sub=r?.detail??(c?fmt(c.quantity)+" formed into "+c.group:a?("Hex "+a.hex+(o.kind==="mobilize"?" · "+fmt(a.stock)+" food":" · "+Math.max(0,s.rules.movement-a.spent)+" MP · "+Math.floor(a.stock/Math.max(1,root.EVS.context().S.demand(s,a)))+" ration-days")):"Not present");append(row,link,node("span",status,"command-state"),node("p",sub,"subtle"));details.append(row)}
    card.append(details);let b=btn("Preview this operation",()=>run(o.id));b.disabled=locked||o.paused;card.append(b);list.append(card)
   }host.append(list)
  }else host.append(node("p","No standing operations. Create one to assign several armies to an objective.","empty"));
  let editor=node("section",undefined,"command-editor"),heading=node("h3","New operation");editor.append(heading);
  let grid=node("div",undefined,"command-form-grid"),kind=select("cc-kind",Object.entries(C.labels),form.kind,v=>{form.kind=v;form.ids.clear();form.name="";if(v!=="reinforce"&&form.target.startsWith("group:"))form.target="hex:76,19"}),name=input("cc-name",form.name,v=>form.name=v);append(grid,label("Order",kind),label("Operation name",name));
  if(form.kind!=="mobilize"){
   const opts=C.objectives(s).map(p=>["hex:"+p.id,p.name+" ("+p.id+")"]);if(form.kind==="reinforce")opts.push(...s.groups.map(g=>["group:"+g.id,"Army: "+g.owner+" · "+g.id]));opts.push(["custom","Custom hex"]);
   if(!opts.some(x=>x[0]===form.target))form.target=opts[0]?.[0]??"custom";
   const objective=select("cc-target",opts,form.target,v=>form.target=v);
   const radius=input("cc-radius",form.radius,v=>form.radius=Number(v),"number");radius.min=0;radius.max=12;
   append(grid,label("Objective",objective),label("Staging radius (hexes; 0 = exact)",radius));if(form.target==="custom"){append(grid,label("Axial hex (q,r)",input("cc-custom",form.custom,v=>form.custom=v)),btn("Use inspected hex",()=>{let h=ctx.location();if(!h)throw Error("Inspect a map location first");form.custom=h;render()}))}
  }else{let r=input("cc-recruits",form.recruits,v=>form.recruits=Number(v),"number");r.min=1;append(grid,label("Maximum recruits per site (one-time)",r),node("p","Ordinary foot only. Recruitment is capped by available inactive lots, local capacity and 60 days of actual stock.","subtle"))}
  editor.append(grid);
  if(form.kind!=="mobilize")editor.append(check("Auto-load available food at eligible local depots",form.autoLoad,v=>form.autoLoad=v));
  let filters=node("div",undefined,"command-form-grid"),f=select("cc-filter",[["all","All factions"],...p.coalitions.map(c=>["coalition:"+c.id,c.name]),...s.factions.map(x=>["faction:"+x,x])],form.filter,v=>form.filter=v);
  let center=input("cc-region",form.region,v=>{form.region=v;render()}),rr=input("cc-region-radius",form.regionRadius,v=>{form.regionRadius=Number(v);render()},"number");rr.min=0;
  append(filters,label("Filter participants",f),label("Region centre (optional q,r)",center),label("Region radius (hexes)",rr),btn("Use inspected region",()=>{let h=ctx.location();if(!h)throw Error("Inspect a map location first");form.region=h;render()}));editor.append(filters);
  let count=node("strong",form.ids.size+" selected"),toolbar=node("div",undefined,"command-actions-row");append(toolbar,btn("Select visible",chooseAll),btn("Clear selection",()=>{form.ids.clear();render()}),count);editor.append(toolbar);
  const chosen=selection(),members=node("div",undefined,"command-picker");for(let a of chosen){const text=form.kind==="mobilize"?(a.name??a.id)+" · "+a.owner+" · "+fmt(a.recruitCap-a.recruited)+" capacity · "+fmt(a.stock)+" food":a.owner+" · "+a.id+" @ "+a.hex;members.append(check(text,form.ids.has(a.id),v=>{if(v)form.ids.add(a.id);else form.ids.delete(a.id);count.textContent=form.ids.size+" selected"}))}
  if(!chosen.length)members.append(node("p","No matching participants.","empty"));editor.append(members);
  const add=btn("Create standing operation",()=>{
    const ids=[...form.ids],target=form.target==="custom"?{type:"hex",id:form.custom.trim()}:{type:form.target.split(":")[0],id:form.target.slice(form.target.indexOf(":")+1)};
    const op=C.labels[form.kind],objective=target.type==="hex"?C.objectives(s).find(x=>x.id===target.id)?.name??target.id:target.id;
    const next=C.add(w,{name:form.name.trim()||op+(form.kind==="mobilize"?" reserves":" — "+objective),kind:form.kind,ids,target,radius:Number(form.radius),autoLoad:form.autoLoad,recruits:Number(form.recruits)});form.ids.clear();form.name="";refreshPlan(next,"Standing operation created. Preview operations or advance the month.")
   },"primary");add.id="cc-create";editor.append(add);host.append(editor);
  const co=node("details",undefined,"command-editor");co.append(node("summary","Configure coalitions (planning groups, not alliances)"));
  const cf=select("cc-coalition",[["","New coalition"],...p.coalitions.map(c=>[c.id,c.name])],coalitionId,v=>{coalitionId=v;let c=p.coalitions.find(x=>x.id===v);coalitionName=c?.name??"";coalitionFactions=new Set(c?.factions??[])});
  append(co,label("Edit coalition",cf),label("Coalition name",input("cc-coalition-name",coalitionName,v=>coalitionName=v)));
  let pick=node("div",undefined,"command-picker");for(let f of s.factions)pick.append(check(f,coalitionFactions.has(f),v=>{if(v)coalitionFactions.add(f);else coalitionFactions.delete(f)}));co.append(pick);
  co.append(btn("Save planning coalition",()=>{let next=C.createCoalition(w,coalitionName,[...coalitionFactions],coalitionId||undefined);coalitionId="";coalitionName="";coalitionFactions.clear();refreshPlan(next,"Coalition saved; no diplomatic relationship changed.")}));host.append(co)
 }
 function update(next,disabled){if(next&&w&&next.state.genesis!==w.state.genesis&&next.state.turn===0&&next.state.events.length< w.state.events.length){form.ids.clear();analysis=null;cache=null}if(w!==next){analysis=null;cache=null}w=next;locked=disabled||!w||w.actor!==null;render()}
 return {update,reset:()=>{form.ids.clear();analysis=null;cache=null}}
}
root.EVSCommandUI=Object.freeze({create});
})(globalThis);
