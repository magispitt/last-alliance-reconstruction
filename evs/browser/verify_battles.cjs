"use strict";
// Browser-shaped DOM/canvas event harness. Not a real browser or rendering benchmark.
async function verify(files){
 const names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","map_view.js","strategic_orders.js","diplomacy_ui.js","battle_ui.js","management_ui.js","campaign_command.js","logistics.js","command_ui.js","logistics_ui.js","intel_ui.js","strategic_ui.js","index.html"];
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
 go("seal");go("march",{group:"elves",path:["1,0"]});ok("synthetic local contact uses actual conserved source cohorts",S.contacts(bw.state).length===1);await loadB(bw);
 ok("battle desk renders local contact",be.textContent.includes("Prepare battle at a hostile contact"));
 ids.actor.value="Mordor";await ids.actor.event("change");ok("referee authorization enforced",be.textContent.includes("Referee mode")&&!buttonB("Preview reservation"));ids.actor.value="";await ids.actor.event("change");
 async function prepare(system,qty,id){
  await setB("Encounter hex","1,0");await setB("System",system);await setB("Side 0 army","elves");await setB("Side 1 army","orcs");inputB("Battle ID").value=id;
  const tables=walkB().filter(x=>x.tagName==="TABLE").slice(0,2);ok("commit defaults to every available troop",tables.every(t=>walk(t).filter(x=>x.tagName==="INPUT").every(x=>String(x.value)===String(x.max)&&Number(x.max)>0)));for(let i=0;i<2;i++){const inputs=walk(tables[i]).filter(x=>x.tagName==="INPUT");for(const x of inputs)x.value="0";inputs[0].value=String(qty[i])} // Commit now defaults to all available; this check reserves an exact partial quantity
  if(system==="LB"){await clickB("Generate native counter placement form");await clickB("Use these placements");ok("guided native counter configuration validates",JSON.parse(inputB("Optional LB config (null = undeployed native counters)").value).units.length===7)}
  await clickB("Preview reservation");ok(system+" reservation preview",!ids.confirm.disabled&&ids["order-summary"].textContent.includes(id))
 }
 let before=await exported();await prepare("SBG",[8,8],"browser-SBG");ok("reservation preview leaves export unchanged",JSON.stringify(before)===JSON.stringify(await exported()));await ids.cancel.click();ok("reservation cancellation leaves original workspace",!(await exported()).state.engagements.length);
 await prepare("SBG",[8,8],"browser-SBG");await commit();
 async function finishTable(system,id){
  let saved=await exported(),d=saved.drafts.find(x=>x.id===id),m=d.fates.manifest;
  ok(system+" draft and exact reservation created",m.components.reduce((n,c)=>n+c.quantity,0)===16);
  const size=system==="SBG"?1:8,plan=m.components.map((c,i)=>{let r=refs.find(r=>r.system===system&&r.faction===c.faction&&r.pool===c.profile&&r.maxItems>=c.quantity/size&&(system==="SBG"?["High Elf melee","Morannon shield infantry"].includes(r.role):r.size===size&&!r.host));if(!r)throw Error("Missing source-priced roster option");return {id:"line"+i,items:c.quantity/size,members:[{componentId:c.id,quantity:c.quantity}],reference:{table:r.table,line:r.line},roleEvidence:"Explicit source equipment diagnostic"}});
  await clickB("Auto-generate roster");{const auto=JSON.parse(inputB("Roster plan (editable JSON)").value);ok(system+" auto roster builds validated source-priced lines",auto.length>0&&auto.every(l=>l.reference&&l.roleEvidence)&&be.textContent.includes(" lines · side 0: "))}
  inputB("Roster plan (editable JSON)").value=JSON.stringify(plan);await clickB("Preview roster");ok(system+" source-priced roster preview",be.textContent.includes("reference valuation")||be.textContent.includes("base only"));await clickB("Keep roster in battle draft");saved=await exported();d=saved.drafts.find(x=>x.id===id);ok(system+" roster retained",d.rosters.main.lines.every(l=>l.reference));
  {const before=downloads.length;await clickB("Preview table counts");ok(system+" setup packet previews both sides at 1:1",/1:1 · Eregion: \d+ (models|companies), \d+ pts · Mordor: \d+ /.test(be.textContent));
   await setB("…or fit the larger side to points (0 = use scale)",1);await clickB("Preview table counts");ok(system+" points target picks a shared scale",/1:\d+ · Eregion/.test(be.textContent));await setB("…or fit the larger side to points (0 = use scale)",0);
   await clickB("Download setup CSV");await clickB("Download setup packet (JSON)");ok(system+" setup CSV and JSON packet downloaded",downloads.slice(before).join(",")===id+"-main-setup.csv,"+id+"-main-setup.json"&&JSON.parse(blob.text).schema==="EVS-tabletop-packet-v1"&&JSON.parse(blob.text).sides[0].totals.campaignItems>0)}
  inputB("Field possession").value="1";inputB("Field status / evidence").value="Disposable field result";
  let outcome=walkB().find(x=>x.tagName==="DETAILS"&&x.children[0]?.textContent==="Record tabletop outcome"),reports=walk(outcome).filter(x=>x.tagName==="DETAILS"&&x!==outcome);
  for(let row of reports){inputB("Evidence",row).value="Explicit test fate";inputB("ready",row).value="6";inputB("dead",row).value="1";inputB("wounded",row).value="1"}
  await clickB("Record explicit tabletop result");saved=await exported();ok(system+" casualties explicitly assessed",saved.drafts.find(x=>x.id===id).fates.rows.every(r=>r.counts.dead===1&&r.counts.wounded===1));
  await clickB("Record reserve assessment");await clickB("Finalize battle fates");await clickB("Preview one-time settlement");ok(system+" settlement preview leaves reserved battle in saved workspace",!ids.confirm.disabled&&(await exported()).state.engagements.find(x=>x.id===id).status==="reserved");await commit();saved=await exported();ok(system+" settlement posts once and removes draft",saved.state.engagements.find(x=>x.id===id).status==="settled"&&!saved.drafts.some(x=>x.id===id));ok(system+" casualty ledger conserved",saved.state.roster.lots.filter(l=>l.battleId===id&&l.status==="dead").reduce((n,l)=>n+l.quantity,0)===2);
 }
 await finishTable("SBG","browser-SBG");await prepare("WotR",[8,8],"browser-WotR");await commit();await finishTable("WotR","browser-WotR");
 // P15 quick result: per-side totals, one click records, finalizes and previews the single settlement.
 {await prepare("SBG",[8,8],"browser-quick");await commit();await clickB("Auto-generate roster");await clickB("Preview roster");await clickB("Keep roster in battle draft");
  ok("P15 quick result shows engaged totals per side",be.textContent.includes("Quick result: record totals and settle")&&/Side 0 · .* · engaged 8 personnel/.test(be.textContent));
  await setB("Quick field possession","0");await setB("Personnel killed (side 0)",2);await setB("Personnel wounded (side 0)",1);await setB("Personnel killed (side 1)",3);await setB("Personnel captured (side 1)",1);await setB("Other engaged troops (side 1)","regrouping");
  const pre=await exported();await clickB("Record result and preview settlement");ok("P15 quick result previews one settlement without touching the saved campaign",!ids.confirm.disabled&&JSON.stringify(await exported())===JSON.stringify(pre));
  await commit();const q=await exported(),lots=st=>q.state.roster.lots.filter(l=>l.battleId==="browser-quick"&&l.status===st).reduce((n,l)=>n+l.quantity,0);
  ok("P15 quick result settles once with exact casualties, captives and regrouping survivors",q.state.engagements.find(x=>x.id==="browser-quick").status==="settled"&&!q.drafts.some(x=>x.id==="browser-quick")&&lots("dead")===5&&lots("wounded")===1&&lots("captured")===1&&lots("regrouping")===4);
  ok("P15 survivors are free for further strategic orders",!q.state.engagements.some(x=>x.status==="reserved")&&q.state.groups.some(g=>g.id==="elves"));}
 await prepare("LB",[1000,1500],"browser-LB");await commit();ok("LB displays 20 native board zones",walkB().filter(x=>x.className==="lb-zone").length===20);
 await setB("AI controls","");await clickB("Prepare begin with dice");await clickB("Execute command");let lb=await exported(),ld=lb.drafts.find(x=>x.id==="browser-LB");ok("manual native command journaled",ld?.transcript?.journal.length===1);
 const ts=ld.transcript.finalState,first=ts.units.find(u=>u.side===ts.side&&u.zone===null&&!u.activated);inputB("Native command (board counters toggle activation selection)").value=JSON.stringify({kind:"activate",ids:[first.id],actions:[{kind:"deploy",zone:ts.side?17:2,facing:ts.side?0:2}],options:{mode:"normal"}});await clickB("Preview activation");await clickB("Execute command");lb=await exported();ld=lb.drafts.find(x=>x.id==="browser-LB");ok("manual native deployment validated and journaled",ld.transcript.journal.length===2&&ld.transcript.finalState.units.find(u=>u.id===first.id).zone!==null);
 await loadB(lb);ok("unfinished LB battle resumes from workspace",be.textContent.includes("Lost Battles")&&be.textContent.includes("acting"));
 await setB("AI controls","0,1");await clickB("Run AI until human turn / battle end");lb=await exported();ld=lb.drafts.find(x=>x.id==="browser-LB");ok("both AI sides execute terminal native transcript",ld.transcript.finalState.ended&&ld.transcript.journal.length>1);
 await clickB("Record LB outcome");await clickB("Record reserve assessment");await clickB("Finalize battle fates");await clickB("Preview one-time settlement");await commit();lb=await exported();ok("LB settlement posts to same ledger",lb.state.engagements.find(x=>x.id==="browser-LB").status==="settled");
 ok("all three browser outcomes replay exactly",JSON.stringify(E.resume(E.serialize(lb)))===JSON.stringify(lb));
 return {checks,paintCalls:painted,nativeActions:ld.transcript.journal.length}
}
module.exports=verify;
if(require.main===module){const fs=require("node:fs"),path=require("node:path");const names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","map_view.js","strategic_orders.js","diplomacy_ui.js","battle_ui.js","management_ui.js","campaign_command.js","logistics.js","command_ui.js","logistics_ui.js","intel_ui.js","strategic_ui.js","index.html"];const files=Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),"utf8")]));verify(files).then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error(e);process.exitCode=1})}
