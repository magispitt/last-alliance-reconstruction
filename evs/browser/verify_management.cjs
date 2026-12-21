"use strict";
// Browser-shaped DOM/canvas event harness. Not a real browser or rendering benchmark.
async function verify(files){
 const names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","map_view.js","strategic_orders.js","diplomacy_ui.js","battle_ui.js","management_ui.js","campaign_command.js","logistics.js","command_ui.js","logistics_ui.js","intel_ui.js","strategic_ui.js","index.html"];
 // Asynchronous in-memory IndexedDB protocol double. No actual browser storage claim.
 const memory=new Map();let failWrite=false,allowConfirm=true,transactions=0;
 const db={objectStoreNames:{contains:()=>true},transaction(name,mode){let tx={error:null,objectStore(){let req=(fn,write=false)=>{let r={};Promise.resolve().then(()=>{if(write&&failWrite){failWrite=false;tx.error=Error("Synthetic quota failure");tx.onabort?.();return}r.result=fn();r.onsuccess?.();transactions++;tx.oncomplete?.()});return r};return {get:k=>req(()=>memory.get(k)),put:v=>req(()=>{memory.set(v.key,JSON.parse(JSON.stringify(v)));return v.key},true),delete:k=>req(()=>memory.delete(k),true),getAllKeys:()=>req(()=>[...memory.keys()])}}};return tx}};
 const indexedDB={open(){let r={result:db};Promise.resolve().then(()=>r.onsuccess?.());return r}};
 const root={confirm:()=>allowConfirm,devicePixelRatio:1,indexedDB};let queue=[],painted=0,downloads=[],blob;
 class Elem{
  constructor(tag="div"){this.tagName=tag.toUpperCase();this.children=[];this.listeners={};this.style={};this.attrs={};this._text="";this.value="";this.disabled=false;this.classList={toggle:(k,v)=>{this.attrs[k]=v}}}
  get textContent(){return this._text+this.children.map(x=>x.textContent).join("")}
  set textContent(v){this._text=String(v);this.children=[]}
  append(...ns){this.children.push(...ns);for(let n of ns)n.parent=this}
  replaceChildren(...ns){this._text="";this.children=[];this.append(...ns)}
  querySelectorAll(sel){const tags=sel.split(",").map(x=>x.toUpperCase());return this.children.flatMap(c=>[...(tags.includes(c.tagName)?[c]:[]),...c.querySelectorAll(sel)])}
 get firstElementChild(){return this.children[0]}
  setAttribute(k,v){this.attrs[k]=String(v)}
  addEventListener(k,f){(this.listeners[k]??=[]).push(f)}
  async event(k,e={}){for(const f of this.listeners[k]??[])await f({preventDefault(){},...e})}
  click(){if(this.disabled)return;if(this.tagName==="A")downloads.push(this.download);return this.event("click")}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
  getBoundingClientRect(){return {left:0,top:0,width:1000,height:650}}
  setPointerCapture(){}
  getContext(){return new Proxy({}, {get:(o,k)=>o[k]??((...a)=>{if(k==="fill")painted++;if(k==="measureText")return {width:String(a[0]).length*6}})})}
 }
 const ids={};for(const match of files["index.html"].matchAll(/<([a-z][a-z0-9]*)\b[^>]*\bid="([^"]+)"[^>]*>/g))ids[match[2]]=new Elem(match[1]);
 const document={getElementById:id=>ids[id],createElement:tag=>new Elem(tag),body:new Elem("body")};
 function flush(){let n=0;while(queue.length){let q=queue;queue=[];for(let f of q)f();if(++n>10)throw Error("frame loop")}}
 const requestAnimationFrame=f=>{queue.push(f);return queue.length},ResizeObserver=class{constructor(f){this.f=f}observe(){}},URL={createObjectURL:b=>{blob=b;return "blob:test"},revokeObjectURL(){}},Blob=class{constructor(a){this.text=a.join("")}};
 for(const n of names.slice(0,-1))new Function("globalThis","document","requestAnimationFrame","ResizeObserver","URL","Blob","setTimeout",files[n])(root,document,requestAnimationFrame,ResizeObserver,URL,Blob,()=>0);
 flush();const checks=[],ok=(n,v)=>{if(!v)throw Error(n+" / status: "+ids.status.textContent);checks.push(n)};

 const E=root.EVS,{C,S,ledger,refs}=E.context(),be=ids["battle-editor"];
 const walk=n=>[n,...n.children.flatMap(walk)],walkB=()=>walk(be),buttonB=t=>walkB().find(x=>x.tagName==="BUTTON"&&x.textContent===t),clickB=async t=>{let b=buttonB(t);if(!b)throw Error("Missing battle button "+t);await b.click();flush()},inputB=(label,base=be)=>{let l=walk(base).find(x=>x.tagName==="LABEL"&&x._text.trim()===label);if(!l)throw Error("Missing battle field "+label);return l.children[0]},setB=async(label,value)=>{let x=inputB(label);x.value=String(value);await x.event("change")},loadB=async workspace=>{ids.load.files=[{text:async()=>E.serialize(workspace)}];await ids.load.event("change");flush();if(!ids.status.textContent.includes("replayed"))throw Error(ids.status.textContent)},exported=async()=>{await ids.save.click();return JSON.parse(root.EVS.serialize(root.EVS.resume(blob.text)))},commit=async()=>{await ids.confirm.click();flush()};
 // Synthetic local contact using actual physical source cohorts. Not historical deployment.
 let opts={assumption:"Disposable local browser battle diagnostic",calendarStart:{year:1693,month:3},factions:["Eregion","Mordor"],roster:{baseline:"inactive",assumption:"Explicit synthetic muster",day:0},hexes:[{id:"0,0",q:0,r:0,terrain:"open",owner:"Eregion"},{id:"1,0",q:1,r:0,terrain:"open",owner:"Mordor"}],sites:[{id:"west",hex:"0,0",owner:"Eregion",stock:100000,capacity:100000,production:0,recruitCap:3000,fort:0},{id:"east",hex:"1,0",owner:"Mordor",stock:100000,capacity:100000,production:0,recruitCap:3000,fort:0}],relations:[{a:"Eregion",b:"Mordor",kind:"hostile"}]};
 let bw=C.create(S.create(ledger,opts)),go=(kind,x={})=>{bw=E.order(bw,{kind,reason:"Disposable browser diagnostic",...x})};
 for(let [f,profile,code,site,group,quantity] of [["Eregion","he","VHI","west","elves",1200],["Mordor","mor","AHI","east","orcs",1600]]){
  let c=bw.state.roster.cohorts.find(c=>c.faction===f&&c.profile===profile&&c.code===code&&c.kind==="ordinary"&&!c.roleStockId),lot=()=>bw.state.roster.lots.find(l=>l.cohortId===c.id&&l.status==="inactive"&&!l.place);
  go("deploy",{site,evidence:"synthetic",moves:[{lotId:lot().id,quantity}]});go("recruit",{site,evidence:"synthetic",moves:[{lotId:bw.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+site&&l.status==="inactive").id,quantity}]});go("form",{site,group,capacity:50000,stock:50000,moves:[{lotId:bw.state.roster.lots.find(l=>l.cohortId===c.id&&l.place==="site:"+site&&l.status==="ready").id,quantity}]});
 }
 go("seal");go("march",{group:"elves",path:["1,0"]});ok("synthetic local contact uses actual conserved source cohorts",S.contacts(bw.state).length===1);await loadB(bw);

 const mg=ids["management-editor"],walkM=()=>walk(mg),mb=t=>walkM().find(x=>x.tagName==="BUTTON"&&x.textContent===t),clickM=async t=>{let b=mb(t);if(!b)throw Error("Missing management button "+t);await b.click();flush()},mf=label=>{let l=walkM().find(x=>x.tagName==="LABEL"&&x._text.trim()===label);if(!l)throw Error("Missing management input "+label);return l.children[0]},tab=async t=>clickM(t),setM=async(label,v)=>{let x=mf(label);x.value=String(v);await x.event("change")},order=id=>walk(ids["order-editor"]).find(n=>n.id==="order-"+id);
 const MM=root.EVSManagement,opening=E.open(),beforeOpen=E.serialize(opening),openModel=MM.model(opening);
 ok("actual opening management domain totals",openModel.s.groups.length===31&&openModel.s.sites.length===72&&[...openModel.factions.keys()].reduce((n,f)=>n+openModel.counts(openModel.factions,f,"personnel","ready"),0)===185475);
 ok("actual opening food reconciles",openModel.food===opening.state.food.initial+opening.state.food.produced-opening.state.food.consumed-opening.state.food.discarded);
 ok("management model never mutates source",E.serialize(opening)===beforeOpen);
 ok("management shows field contact and readiness",mg.textContent.includes("Field contact")&&mg.textContent.includes("2,800"));
 await tab("Armies");ok("army register contains both groups",mg.textContent.includes("elves")&&mg.textContent.includes("orcs"));await clickM("March");ok("army quick action preselects exact group",order("kind").value==="march"&&order("group").value==="elves");
 await tab("Settlements");ok("settlement register exposes opening owner and caps",mg.textContent.includes("Opening owner")&&mg.textContent.includes("Recruitment used"));await clickM("Recruit");ok("settlement quick action targets actual site",order("kind").value==="recruit"&&order("site").value==="west");
 await tab("Factions");ok("faction objectives and progress use recorded standing",mg.textContent.includes("Opening sites retained")&&mg.textContent.includes("not a new victory score"));
 await tab("Roster");ok("roster is paged",mg.textContent.includes("page 1 /")&&mb("Next")&&!mb("Next").disabled);await clickM("Next");ok("roster page navigation",mg.textContent.includes("page 2 /"));
 await setM("Faction / owner","Eregion");await setM("Physical domain","personnel");await setM("Status","ready");ok("combined owner, domain and status filter uses quantities",mg.textContent.includes("personnel / ready: 1,200"));
 await clickM("Export filtered physical lots");let filtered=JSON.parse(blob.text);ok("filtered export has only selected physical assets",filtered.length===1&&filtered[0].owner==="Eregion"&&filtered[0].quantity===1200);
 await clickM("Clear filters");await tab("Overview");
 // The local store uses serial asynchronous transactions. Preserve portable JSON.
 let auto=mf("Autosave committed changes to local recovery slot");auto.checked=true;await auto.event("change");ok("opt-in autosave commits exact workspace",memory.get("autosave").document===E.save(bw)&&transactions>=2);
 await clickM("Save named checkpoint");ok("named checkpoint independent of autosave",memory.get("named:checkpoint-1").document===E.save(bw));
 let checkpoint=memory.get("autosave").document;
 await ids.advance.click();ok("unresolved contact rejects month without overwriting autosave",ids.confirm.disabled&&memory.get("autosave").document===checkpoint);
 // Create a real reservation via existing browser UI, then use management battle navigation.
 await setB("System","SBG");await setB("Side 0 army","elves");await setB("Side 1 army","orcs");inputB("Battle ID").value="management-SBG";let ts=walkB().filter(x=>x.tagName==="TABLE").slice(0,2);for(let t of ts)walk(t).find(x=>x.tagName==="INPUT").value="8";
 await clickB("Preview reservation");await clickM("List local checkpoints");ok("uncommitted reservation never autosaved",memory.get("autosave").document===checkpoint);await commit();await clickM("List local checkpoints");let reserved=await exported();ok("committed reservation autosaves active draft",JSON.parse(memory.get("autosave").document).drafts.some(d=>d.id==="management-SBG")&&memory.get("autosave").document===E.save(reserved));
 await tab("Battles");await clickM("Inspect record");ok("reserved battle history displays manifest scope",mg.textContent.includes("Manifest and scope status"));await clickM("Open reserved battle desk");ok("battle history opens exact reserved battle",inputB("Reserved battle").value==="management-SBG");
 await clickM("Save named checkpoint");let savedDraft=memory.get("named:checkpoint-1").document;ok("named checkpoint contains unfinished battle draft",JSON.parse(savedDraft).drafts.length===1);
 // Post explicit battle results through the canonical engine in a disposable fixture.
 let d=reserved.drafts[0],m=d.fates.manifest,id=d.id,plan=m.components.map((c,i)=>({id:"line"+i,items:c.quantity,profile:c.profile,reason:"Synthetic explicit test recipe",members:[{componentId:c.id,quantity:c.quantity}],perItem:[{componentId:c.id,quantity:1}]}));
 let finished=C.draft(reserved,id,{kind:"pack",scope:"main",plan},refs);
 finished=C.draft(finished,id,{kind:"tabletop",scope:"main",event:{fieldPossession:1,fieldStatus:"Synthetic result",reports:plan.map((l,i)=>({lineId:l.id,componentId:l.members[0].componentId,counts:i===0?{ready:5,wounded:1,captured:1,dead:1}:{ready:7,dead:1},evidence:"Explicit artificial fate"}))}},refs);
 finished=C.draft(finished,id,{kind:"reserves"},refs);finished=C.draft(finished,id,{kind:"finalize"},refs);
 let captured=m.components[0];finished=C.settle(finished,ledger,refs,id,{[captured.id]:"Mordor"},{[captured.id]:"group:orcs"});
 let wounded=finished.state.roster.lots.find(l=>l.battleId===id&&l.status==="wounded");finished=E.order(finished,{kind:"schedule",plans:[{id:"management-heal",lotId:wounded.id,quantity:1,to:"regrouping",due:30,evidence:"Synthetic test plan"}]});
 await loadB(finished);ok("import pauses autosave and retains prior recovery slot",memory.get("autosave").document===E.save(reserved)&&!mf("Autosave committed changes to local recovery slot").checked);
 await tab("Battles");await clickM("Inspect record");ok("settled battle history uses original physical fates",mg.textContent.includes("Original settlement fates")&&mg.textContent.includes("Side 0 / personnel / captured"));await clickM("Export original settlement");ok("battle report exports exact settled record",JSON.parse(blob.text).battleId===id);
 await tab("Recovery & custody");ok("recovery plans and custody visible",mg.textContent.includes("management-heal")&&mg.textContent.includes("Eregion / Mordor"));await clickM("Schedule");ok("recovery quick action selects exact wounded lot",order("kind").value==="schedule"&&order("lotId").value===wounded.id);await clickM("Cancel plan");ok("recovery plan shortcut selects exact plan",order("kind").value==="cancel-plan"&&order("planId").value==="management-heal");
 await clickM("Custody");ok("custody shortcut selects captured asset",order("kind").value==="prisoner"&&finished.state.roster.lots.find(l=>l.id===order("lotId").value).status==="captured");
 await tab("Journal");ok("journal shows recorded schedule and settlement",mg.textContent.includes("schedule")&&mg.textContent.includes("settle"));await clickM("Inspect");ok("journal inspect exposes evidence",mg.textContent.includes("Synthetic test plan"));await clickM("Export full strategic journal");ok("journal export exact",JSON.stringify(JSON.parse(blob.text))===JSON.stringify(finished.state.events));
 // Move defender out of contact; month preview and committed deltas.
 finished=E.order(finished,{kind:"retreat",group:"elves",to:"0,0"});await loadB(finished);await tab("Overview");await ids.advance.click();ok("month review displays preview-only food and physical deltas",mg.textContent.includes("UNCOMMITTED month review")&&mg.textContent.includes("net physical-status deltas"));let preview=E.order(finished,{kind:"end-month",reason:"Browser month preview"}),delta=MM.delta(finished,preview);ok("month delta reflects real engine changes",delta.foodAfter===MM.model(preview).food&&delta.consumed===preview.state.food.consumed-finished.state.food.consumed&&delta.rows.some(r=>r.status==="regrouping"));await ids.cancel.click();ok("cancel month leaves exact committed workspace",E.serialize(await exported())===E.serialize(finished));
 await ids.advance.click();await commit();ok("last completed month shown after commit",mg.textContent.includes("Last completed month"));
 await clickM("Restore named checkpoint");ok("checkpoint restore validates and resumes unfinished battle draft",E.save(await exported())===savedDraft);
 // Corrupt and failed storage operations must not replace a valid workspace.
 let oldRecord=memory.get("autosave");memory.set("autosave",{...oldRecord,document:"{bad"});await clickM("Restore autosave");ok("invalid checkpoint rejected without replacing workspace",E.save(await exported())===savedDraft);memory.set("autosave",oldRecord);
 auto=mf("Autosave committed changes to local recovery slot");auto.checked=true;failWrite=true;await auto.event("change");ok("quota error stops autosave and retains old checkpoint",!mf("Autosave committed changes to local recovery slot").checked&&mg.textContent.includes("Autosave stopped")&&memory.get("autosave").document===oldRecord.document);
 await clickM("Delete named checkpoint");ok("delete removes only named checkpoint",!memory.has("named:checkpoint-1")&&memory.has("autosave"));
 await clickM("Delete autosave");ok("delete autosave is explicit and independent",!memory.has("autosave"));
 let unavailable=false;try{await MM.storage(null).get("autosave")}catch(e){unavailable=e.message.includes("export a JSON save")}ok("missing IndexedDB gives portable fallback",unavailable);
 return {checks,transactions,paintCalls:painted}
}
module.exports=verify;
if(require.main===module){const fs=require("node:fs"),path=require("node:path");const names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","map_view.js","strategic_orders.js","diplomacy_ui.js","battle_ui.js","management_ui.js","campaign_command.js","logistics.js","command_ui.js","logistics_ui.js","intel_ui.js","strategic_ui.js","index.html"];const files=Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),"utf8")]));verify(files).then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error(e);process.exitCode=1})}
