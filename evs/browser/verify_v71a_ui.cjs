"use strict";
// Focused map-centred workspace event harness. Actual engine / mocked DOM and Canvas; not a browser rendering test.
async function verify(files,opening=null,{skipImport=false}={}){
 const names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","map_view.js","strategic_orders.js","diplomacy_ui.js","battle_ui.js","management_ui.js","campaign_command.js","logistics.js","command_ui.js","logistics_ui.js","intel_ui.js","strategic_ui.js","index.html"];
 const root={confirm:()=>true,devicePixelRatio:1};let queue=[],painted=0,downloads=[],blob;
 class Elem{
  constructor(tag="div"){this.tagName=tag.toUpperCase();this.children=[];this.listeners={};this.style={setProperty:(k,v)=>{this.attrs[k]=v}};this.attrs={};this._text="";this.value="";this.disabled=false;this.classList={toggle:(k,v)=>{this.attrs[k]=v}}}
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
 for(const n of names.slice(0,-1)){new Function("globalThis","document","requestAnimationFrame","ResizeObserver","URL","Blob","setTimeout",files[n])(root,document,requestAnimationFrame,ResizeObserver,URL,Blob,()=>0);if(n==="runtime.js"&&opening)root.EVS=Object.freeze({...root.EVS,open:()=>JSON.parse(opening)})}
 flush();const checks=[],ok=(n,v)=>{if(!v)throw Error(n+" / status: "+ids.status.textContent);checks.push(n)};
 const E=root.EVS,M=root.EVSMapModel; const walk=n=>[n,...n.children.flatMap(walk)],find=(p,id)=>walk(ids[p]).find(x=>x.id===id);
 const buttons=p=>walk(ids[p]).filter(x=>x.tagName==="BUTTON"),byText=(p,t)=>buttons(p).find(b=>b.textContent===t);
 const nav=async key=>{await ids["ws-"+key].click();flush()},sub=async key=>{await ids["pane-"+key].click();flush()},visible=id=>!ids[id].hidden,active=p=>["logistics-panel","command-panel","inspector-panel","orders-panel","diplomacy-panel","battle-panel","management-panel","alerts-panel"].filter(visible).join(",")===p;
 const exportSave=async()=>{await ids.save.click();return root.EVS.serialize(root.EVS.resume(blob.text))},search=async q=>{ids.search.value=q;await ids.search.event("input");await ids.results.children[0].click();flush()};
 const order=id=>find("order-editor","order-"+id),dip=id=>find("diplomacy-editor","dip-"+id),field=(id,v)=>{order(id).value=String(v)};
 ids["confirm-orders"].checked=true; // preview-first order mode; one-step orders and Undo are covered in verify_v66a
 ok("initial shell and exactly one active inspector",ids.status.textContent.includes("Ready")&&active("inspector-panel")&&!ids.start.disabled&&ids["preview-tray"].hidden);
 await ids.start.click();flush();ok("real v64a opening visible in v66a",ids.date.textContent.includes("March")&&ids.details.textContent.includes("185,475")&&painted>0);
 let initial=await exportSave(),W=JSON.parse(initial);ok("opening counts and preserved geography",W.state.hexes.length===31128&&W.state.groups.length===31&&W.state.sites.length===72);
 await nav("military");ok("Military opens existing army register and military mode",active("management-panel")&&ids["management-editor"].textContent.includes("army-home-06")&&ids["mode-title"].textContent===M.labels.military&&!ids["map-panel"].hidden);
 let armyCard=walk(ids["management-editor"]).find(n=>n.className==="register-card"&&n.textContent.includes("army-home-06"));ok("Military register uses a focused card",!!armyCard&&armyCard.textContent.includes("Movement left"));await walk(armyCard).find(n=>n.tagName==="BUTTON"&&n.textContent==="March").click();flush();ok("army card shortcut preserves exact order target",active("orders-panel")&&order("group").value==="army-home-06");
 await nav("economy");ok("Economy opens settlement register with production",active("management-panel")&&ids["management-editor"].textContent.includes("Monthly production")&&ids["management-editor"].textContent.includes("Ost-in-Edhil"));
 let settlementCard=walk(ids["management-editor"]).find(n=>n.className==="register-card"&&n.textContent.includes("Ost-in-Edhil"));ok("Economy register uses a focused card",!!settlementCard&&settlementCard.textContent.includes("Recruitment remaining"));await walk(settlementCard).find(n=>n.tagName==="BUTTON"&&n.textContent==="Recruit").click();flush();ok("settlement card shortcut preserves exact target",active("orders-panel")&&order("site").value==="home-06");
 await nav("diplomacy");ok("Diplomacy opens existing negotiation form",active("diplomacy-panel")&&dip("preview")&&!dip("preview").disabled&&ids["mode-title"].textContent===M.labels.diplomatic);
 await nav("battles");ok("Battles opens existing battle desk",active("battle-panel")&&ids["battle-editor"].textContent.includes("No reserved battles"));await sub("records");ok("Battle records available",active("management-panel")&&ids["management-editor"].textContent.includes("No matching records"));
 await nav("management");ok("Management opens full records and checkpoints",active("management-panel")&&byText("management-editor","Journal")&&ids["management-editor"].textContent.includes("Local checkpoints"));
 await byText("management-editor","Journal").click();ok("Journal still accessible",ids["management-editor"].textContent.includes("Export full strategic journal"));
 await nav("map");ok("Map returns to inspector and terrain",active("inspector-panel")&&ids["mode-title"].textContent===M.labels.terrain);
 const setLayout=async id=>{await ids[id].click();flush()};
 await setLayout("map-toggle");ok("expand panel hides map only",ids["map-panel"].hidden&&!ids.dock.hidden);await setLayout("map-toggle");ok("restore map",!ids["map-panel"].hidden);
 await setLayout("dock-toggle");ok("hide dock keeps map",ids.dock.hidden&&!ids["map-panel"].hidden);await nav("military");ok("navigation restores dock",!ids.dock.hidden&&!ids["map-panel"].hidden);
 ids["dock-width"].value="52";await ids["dock-width"].event("input");ok("panel width adjusts",ids.layout.attrs["--dock-width"]==="52%");
 await ids["alerts-toggle"].click();ok("alerts accessible regardless of workspace",active("alerts-panel")&&ids["advisory-alerts"].textContent.includes("diplomatic reviews"));
 await nav("map");await search("Ost-in-Edhil");ok("settlement inspection and recruitment meter",ids["detail-title"].textContent.includes("Ost-in-Edhil")&&ids.details.textContent.includes("Recruitment remaining"));
 await byText("details","Recruit").click();flush();ok("contextual recruit opens Military orders linked to settlement",active("orders-panel")&&order("kind").value==="recruit"&&order("site").value==="home-06");
 await nav("map");await search("army-home-06");ok("army inspector movement and food",ids.details.textContent.includes("Movement remaining")&&ids.details.textContent.includes("Food stock"));
 await byText("details","Load food").click();flush();ok("logistical action opens Economy with linked army",active("orders-panel")&&ids["ws-economy"].attrs["aria-pressed"]==="true"&&order("kind").value==="load"&&order("group").value==="army-home-06");
 await nav("map");await search("army-home-06");await byText("details","March").click();flush();ok("March shortcut opens Military and retains exact army",active("orders-panel")&&order("kind").value==="march"&&order("group").value==="army-home-06"&&ids["selection-context"].textContent.includes("army-home-06"));
 field("to","75,19");field("steps",1);await order("preview").click();flush();ok("actual engine march opens shared preview",!ids["preview-tray"].hidden&&!ids.confirm.disabled&&ids["order-summary"].textContent.length>0);
 await nav("diplomacy");ok("pending march remains visible and locks other editor",active("diplomacy-panel")&&!ids["preview-tray"].hidden&&!ids.confirm.disabled&&dip("preview").disabled);
 let during=await exportSave();ok("pending preview exports committed save only",during===initial);
 await ids.cancel.click();flush();ok("cancel from another workspace reverts preview",ids["preview-tray"].hidden&&ids.confirm.disabled&&await exportSave()===initial);
 await nav("military");await sub("orders");ok("retains selected marching army on return",order("group").value==="army-home-06");
 field("to","75,19");field("steps",1);await order("preview").click();flush();ok("march still previewable after cancellation",!ids.confirm.disabled);await nav("management");await ids.confirm.click();flush();
 let marched=await exportSave(),wm=JSON.parse(marched);ok("commit from other workspace updates exact location",wm.state.groups.find(g=>g.id==="army-home-06").hex==="75,19"&&wm.state.events.at(-1).kind==="march"&&ids["preview-tray"].hidden);
 await ids.advance.click();flush();ok("month preview opens report + global tray",active("management-panel")&&ids["management-editor"].textContent.includes("UNCOMMITTED month review")&&ids.date.textContent.includes("April")&&!ids.confirm.disabled);
 await nav("map");ok("month preview persists on map",!ids["preview-tray"].hidden&&ids.date.textContent.includes("PREVIEW"));await ids.cancel.click();flush();ok("month cancellation preserves March state",await exportSave()===marched&&ids.date.textContent.includes("March"));
 if(!skipImport){ids.load.files=[{text:async()=>marched}];await ids.load.event("change");flush();ok("import replay explicitly succeeded",ids.status.textContent.includes("replayed and loaded"));ok("actual v64a-compatible save replays after shell change",await exportSave()===marched)}

 await nav("command");ok("Campaign command workspace opens",active("command-panel")&&ids["command-editor"].textContent.includes("New operation"));
 const cc=id=>find("command-editor","cc-"+id),cb=text=>byText("command-editor",text);
 cc("filter").value="faction:Eregion";await cc("filter").event("change");await cb("Select visible").click();await cc("create").click();flush();
 let assigned=await exportSave(),plan=JSON.parse(assigned).command.operations[0];ok("Bulk faction assignment persisted without moving armies",plan.members.length===2&&JSON.parse(assigned).state.groups.find(g=>g.id==="army-home-07").hex==="81,11");
 await cc("preview").click();flush();ok("Campaign order preview uses global commit tray",!ids["preview-tray"].hidden&&ids["order-summary"].textContent.includes("Campaign command"));
 ok("Campaign order preview still exports committed workspace",await exportSave()===assigned);
 await ids.cancel.click();flush();ok("Cancel preserves plan and physical state",await exportSave()===assigned);
 await cc("preview").click();flush();await ids.confirm.click();flush();
 let committed=JSON.parse(await exportSave());ok("Commit actually concentrates Eregion forces",committed.state.groups.filter(g=>g.owner==="Eregion").every(g=>g.hex==="76,19"));
 cc("filter").value="faction:Lindon";await cc("filter").event("change");await cb("Select visible").click();await cc("create").click();flush();
 let beforeMonth=await exportSave();await ids.advance.click();flush();ok("Month preview executes standing operation",!ids["preview-tray"].hidden&&ids["order-summary"].textContent.includes("Campaign command")&&ids["order-summary"].textContent.includes("army-home-19"));
 await ids.confirm.click();flush();let afterMonth=JSON.parse(await exportSave());ok("Persistent operation moved Lindon and month progressed",afterMonth.state.turn===1&&afterMonth.state.groups.find(g=>g.id==="army-home-19").hex!=="22,36"&&afterMonth.command.operations.length===2);
 await nav("command");await cb("Review routes & blockers").click();flush();ok("Route dashboard reports progress",ids["command-editor"].textContent.includes("Route")||ids["command-editor"].textContent.includes("Supply gap"));

 await nav("economy");await sub("logistics");ok("Economy supply network and overlay accessible",active("logistics-panel")&&ids["logistics-editor"].textContent.includes("Coalition economy")&&ids["mode-title"].textContent===M.labels.logistics);
 const lg=id=>find("logistics-editor","log-"+id),lb=text=>byText("logistics-editor",text);
 lg("enabled").checked=true;await lg("enabled").event("change");lg("build").checked=true;await lg("build").event("change");await lg("save").click();flush();
 ok("Logistics authorization persists without physical changes",JSON.parse(await exportSave()).logistics.enabled&&JSON.parse(await exportSave()).logistics.build);
 lg("from").value="home-07";await lg("from").event("change");lg("to").value="home-06";await lg("to").event("change");lg("quantity").value="20000";await lg("quantity").event("change");await lg("add").click();flush();
 let planned=await exportSave();ok("Recurring policy persisted",JSON.parse(planned).logistics.policies.length===1);
 await lg("preview").click();flush();ok("Logistics preview uses existing shared tray",!ids["preview-tray"].hidden&&ids["order-summary"].textContent.includes("Recurring freight-1"));
 ok("Preview does not export proposed supply changes",await exportSave()===planned);
 await ids.cancel.click();flush();ok("Cancel logistics preview preserves state",await exportSave()===planned);
 await lg("preview").click();flush();await ids.confirm.click();flush();let supplied=JSON.parse(await exportSave());
 ok("Committed recurring shipments recorded in actual engine journal",supplied.state.events.some(e=>e.kind==="freight"&&e.reason==="Recurring freight freight-1"&&e.quantity>0));
 ok("Supply network exposes freight status and operation priorities",ids["logistics-editor"].textContent.includes("Operation supply priorities")&&ids["logistics-editor"].textContent.includes("Shared freight edges at capacity"));
 await lg("survey").click();flush();ok("Survey shows physical freight corridor and missing relay status",ids["logistics-editor"].textContent.includes("Relay survey"));
 await lb("Plan missing supply lines").click();flush();ok("Supply gap planner offers recommended lines or an explicit no-gap result",ids["logistics-editor"].textContent.includes("No currently identified missing relay lines")||ids["logistics-editor"].textContent.includes("requested food"));
 ok("Global starvation protection is visible",!!lg("global-hold"));
 ok("Infrastructure-first setting is visible",!!lg("infrastructure-first"));
 ok("All four coordination settings visible",["repair-builders","stagger","fair-rations","replan"].every(x=>!!lg(x)));
 ok("Conserved splitting setting visible",!!lg("split"));
 ok("Deployment readiness is displayed",ids["logistics-editor"].textContent.includes("Deployment readiness"));
 ok("Independent corridor survey is visible",!!lb("Survey independent corridors"));
 return {checks,paintCalls:painted,sourceVersion:root.EVS.version};
}
module.exports=verify;
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","map_view.js","strategic_orders.js","diplomacy_ui.js","battle_ui.js","management_ui.js","campaign_command.js","logistics.js","command_ui.js","logistics_ui.js","intel_ui.js","strategic_ui.js","index.html"];verify(Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),"utf8")]))).then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error(e);process.exitCode=1})}
