"use strict";
// Browser-shaped DOM/canvas event harness. Not a real browser or rendering benchmark.
async function verify(files){
 const names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","map_view.js","strategic_orders.js","diplomacy_ui.js","battle_ui.js","management_ui.js","campaign_command.js","logistics.js","campaign_play.js","command_ui.js","logistics_ui.js","intel_ui.js","strategic_ui.js","index.html"];
 const root={confirm:()=>true,devicePixelRatio:1};let queue=[],painted=0,downloads=[],blob;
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
 go("seal");await loadB(bw);
 await ids["ws-command"].click();flush();const ce=ids["command-editor"],field=id=>walk(ce).find(x=>x.id===id),click=async id=>{const x=field(id);if(!x)throw Error("Missing "+id);await x.click();flush()},set=async(id,value)=>{const x=field(id);if(!x)throw Error("Missing "+id);x.value=String(value);await x.event("change");flush()};
 ids.search.value="1,0";await ids.search.event("input");await ids.results.children[0].click();flush();
 ok("Simplified strategic controls appear after map selection",!!field("quick-create")&&!!field("quick-scope")&&!!field("quick-advance"));
 await set("quick-scope","army:elves");await set("quick-kind","attack");await set("quick-target","1,0");await set("quick-radius",0);
 const before=JSON.stringify(await exported());await click("quick-create");
 ok("Objective and supply authorization use shared preview",!ids["preview-tray"].hidden&&ids["order-summary"].textContent.includes("Attack 1 formation"));
 ok("Cancellation preserves committed campaign bytes",JSON.stringify(await exported())===before);await ids.cancel.click();flush();ok("Cancel leaves quick plan uncommitted",JSON.stringify(await exported())===before);
 await click("quick-create");await commit();let planned=await exported();ok("Metadata-only preview commits without requiring a journal event",planned.command.operations.length===1&&planned.command.operations[0].target.id==="1,0");
 // M3 R5: the opposing armies start within scouting range, so the month first freezes on the day-0 sighting.
 await click("quick-advance");if(ids["order-summary"].textContent.includes("Enemy spotted")){await commit();planned=await exported();await click("quick-advance")}ok("Advance stops at actual contact before paying month",!ids["preview-tray"].hidden&&ids["order-summary"].textContent.includes("Hostile contact at 1,0")&&ids.date.textContent.includes("March"));
 ok("Proposed contact is not in exported committed save",!(await exported()).state.groups.find(g=>g.id==="elves").hex.startsWith("1,"));
 await ids.cancel.click();flush();ok("Cancel contact preview retains plan and march origin",JSON.stringify(await exported())===JSON.stringify(planned));
 await click("quick-advance");await commit();ok("Commit contact opens battle desk and selects encounter",!ids["battle-panel"].hidden&&ids["battle-editor"].textContent.includes("Prepare battle at a hostile contact")&&ids["battle-editor"].textContent.includes("Encounter assessment")&&ids["battle-editor"].textContent.includes("Record classification")&&ids["battle-editor"].textContent.includes("Battle brief and automatic participants")&&ids.status.textContent.includes("1,0"));
 const contact=await exported();await ids.advance.click();flush();ok("Unresolved contact prevents further order or turn advancement",JSON.stringify(await exported())===JSON.stringify(contact)&&ids["preview-tray"].hidden);
 const opening=E.open();await loadB(opening);await ids["ws-command"].click();flush();ok("Core loop next step names the first action on a fresh opening",ce.textContent.includes("Order › Forecast › Confirm › Run › Spotted › Battle › Result")&&ce.textContent.includes("Order an army below"));await set("quick-scope","faction:Mordor");await set("quick-kind","march");await set("quick-hex","133,14");const openingBytes=JSON.stringify(await exported());await click("quick-create");
 ok("Arbitrary destination forecast reports real eastern Mordor shortage without a commit tray",ids["preview-tray"].hidden&&ce.textContent.includes("300590 food missing")&&ce.textContent.includes("No confirmed arrival forecast")&&JSON.stringify(await exported())===openingBytes);
 {const b0=JSON.stringify(await exported());await set("quick-scope","army:army-home-28");await set("quick-hex","133,14");await click("quick-supply");ok("P05 supply line plan explains why the eastern army cannot be supplied, without changing the campaign",ce.textContent.includes("Supply line plan to 133,14")&&ce.textContent.includes("more than the 100,000 a month freight can bring")&&JSON.stringify(await exported())===b0);}
 await set("quick-scope","army:army-home-27");await set("quick-hex","133,14");await click("quick-create");ok("Single-army direct coordinate forecast reports verified date and actual depots",!ids["preview-tray"].hidden&&ids["order-summary"].textContent.includes("May S.A. 1693")&&ids["order-summary"].textContent.includes("0 new depot(s)"));
 await commit();const order=await exported();ok("Confirmation authorizes only the plan, not its simulated physical events",order.command.operations[0].finiteMarch&&JSON.stringify(order.state)===JSON.stringify(opening.state));
 {flush();await click("quick-run");ok("P08 Run to next event previews the whole march to arrival in one approval",!ids["preview-tray"].hidden&&ids["order-summary"].textContent.startsWith("Arrival:")&&ids["order-summary"].textContent.includes("Ran 2 month(s)"));await commit();const done=await exported();ok("Committing the run applies every month",done.state.turn===opening.state.turn+2&&done.state.groups.find(g=>g.id==="army-home-27").hex==="133,14");await ids["pane-intel"].click();flush();const ie=ids["intel-editor"].textContent;ok("P10 Intelligence pane shows one side's reports, formation stance and the referee roll log",!ids["intel-panel"].hidden&&ie.includes("knows")&&ie.includes("Formation stance, scouts and screens")&&ie.includes("Roll log (referee only)")&&done.recon.log.length>0);}
 await loadB(opening);await ids["ws-command"].click();flush();await set("quick-scope","factions:Near Harad|Far Harad");ok("Dormant combined Harad command automatically selects mobilisation and shows all muster sites",field("quick-kind").value==="mobilize-march"&&ce.textContent.includes("home-11")&&ce.textContent.includes("home-12")&&ce.textContent.includes("home-13"));await set("quick-hex","104,85");await click("quick-create");ok("Zero-production Harad reports the precise mobilisation blocker without confirmation",ids["preview-tray"].hidden&&ce.textContent.includes("no permitted food source")&&JSON.stringify(await exported())===openingBytes);
 await set("quick-scope","faction:Native peoples of future Umbar");await set("quick-kind","mobilize-march");await set("quick-recruits",1000);await set("quick-hex","104,85");await click("quick-create");ok("Supplied faction forecasts combined existing and recruited forces with physical mobilisation",!ids["preview-tray"].hidden&&ids["order-summary"].textContent.includes("Simulated mobilisation")&&ids["order-summary"].textContent.includes("home-32: 1000"));await ids.cancel.click();flush();ok("Cancelling mobilisation forecast is transactional",JSON.stringify(await exported())===openingBytes);
 return {version:E.version,checks};
}
module.exports=verify;
if(require.main===module){let fs=require("node:fs"),path=require("node:path"),names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","map_view.js","strategic_orders.js","diplomacy_ui.js","battle_ui.js","management_ui.js","campaign_command.js","logistics.js","campaign_play.js","command_ui.js","logistics_ui.js","intel_ui.js","strategic_ui.js","index.html"];verify(Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),"utf8")]))).then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error(e);process.exitCode=1})}
