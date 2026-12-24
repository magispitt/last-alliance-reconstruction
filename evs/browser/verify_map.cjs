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
 flush();ids["confirm-orders"].checked=true; // preview-first order mode; one-step orders and Undo are covered in verify_v66a
 const checks=[],ok=(n,v)=>{if(!v)throw Error(n+" / status: "+ids.status.textContent);checks.push(n)};
 const E=root.EVS,M=root.EVSMapModel,w=E.open(),initial=E.serialize(w),m=M.make(w,E.context().S);
 ok("all actual hexes, sites, armies indexed",m.hexes.size===31128&&m.sites.size===72&&m.groups.size===31);
 ok("axial projection round-trips every cell",[...m.hexes.values()].every(h=>M.axial(h.x,h.y).id===h.id));
 const v=M.fit(m.bounds,1100,700);ok("world fits viewport",[...m.hexes.values()].filter(h=>h.terrain!=="outside").every(h=>{const p=M.screen(v,h);return p.x>0&&p.x<1100&&p.y>0&&p.y<700}));
 ok("hit-test every cell at world fit",[...m.hexes.values()].every(h=>{const p=M.screen(v,h);return M.hit(m,v,p.x,p.y)?.id===h.id}));
 const z=M.zoom(v,3,560,360);ok("zoom preserves cursor world position",Math.abs((560-v.x)/v.k-(560-z.x)/z.k)<1e-9&&Math.abs((360-v.y)/v.k-(360-z.y)/z.k)<1e-9);
 const h=m.hexes.get("76,19"),f=M.focus(v,h,1100,700);ok("focus selects exact target",M.hit(m,f,550,350)?.id===h.id);
 ok("all ready personnel accounted",[...m.factionIndex.values()].reduce((n,f)=>n+f.ready,0)===185475);
 ok("all army supply demand agrees with engine",[...m.groups.values()].every(g=>m.tally("group:"+g.id).dailyDemand===E.context().S.demand(w.state,g)));
 ok("all modes return valid fills",M.modes.every(mode=>[...m.hexes.values()].every(h=>typeof M.fill(m,h,mode,"Lindon")==="string")));
 ok("known ally and hostile correctly displayed",m.relation("Lindon","Eregion")==="allied"&&m.relation("Lindon","Mordor")==="hostile"&&m.relation("Lindon",null)==="unassigned");
 ok("explicit permission displayed",m.permissions.get(JSON.stringify(["Lindon","Native Eriador Men"])).supply===true);
 ok("search by name, coordinate, army and faction",M.search(m,"Ost-in-Edhil").some(x=>x.type==="site"&&x.id==="home-06")&&M.search(m,"76,19")[0].type==="hex"&&M.search(m,"army-home-06").some(x=>x.type==="army")&&M.search(m,"Mordor").some(x=>x.type==="faction"&&x.id==="Mordor"));
 ok("opening control accurately indexed",m.changed.size===0&&m.openingOwners.get("76,19")==="Eregion");
 const changed=JSON.parse(JSON.stringify(w));changed.state.hexes.find(h=>h.id==="76,19").owner="Mordor";const changedModel=M.make(changed,E.context().S);ok("control-change display tracks opening without mutating engine",changedModel.changed.has("76,19")&&changedModel.openingOwners.get("76,19")==="Eregion");
 ok("source geography evidence preserved",m.hexes.get("1,0").evidence.includes("v42"));
 ok("no mutation by model",E.serialize(w)===initial);
 ok("launch shell ready",!ids.start.disabled&&ids.status.textContent.includes("Ready"));
 await ids.start.click();flush();ok("opening displayed",ids.date.textContent.includes("March")&&ids.details.textContent.includes("31,128")&&painted>0);
 for(const b of ids.modes.children){await b.click();flush();ok("mode "+b.textContent+" draws and legend updates",b.attrs["aria-pressed"]==="true"&&ids.legend.children.length>0)}
 ids.search.value="Ost-in-Edhil";await ids.search.event("input");ok("settlement search yields result",ids.results.children.length>=1);
 await ids.results.children[0].click();flush();ok("settlement detail includes stocks and roster",ids["detail-title"].textContent.includes("Ost-in-Edhil")&&ids.details.textContent.includes("Monthly production")&&ids.details.textContent.includes("Troops and equipment here"));
 ids.search.value="army-home-06";await ids.search.event("input");await ids.results.children[0].click();flush();ok("army detail shows actual 2337 personnel",ids.details.textContent.includes("2,337")&&ids.details.textContent.includes("Daily demand"));
 ids.search.value="76,19";await ids.search.event("input");await ids.results.children[0].click();flush();ok("hex detail and adjacent cells",ids["detail-title"].textContent==="Hex 76,19"&&ids.details.textContent.includes("Adjacent hexes"));
 ids.actor.value="Mordor";await ids.actor.event("change");flush();ok("faction control colours relations for that faction and blocks month commit",ids.details.textContent.includes("Relations with Mordor")&&ids.advance.disabled);
 ids.actor.value="";await ids.actor.event("change");flush();ok("referee re-enables month preview",!ids.advance.disabled);
 await ids["ws-diplomacy"].click();flush();{const dipWalk=n=>[n,...n.children.flatMap(dipWalk)],speak=dipWalk(ids["diplomacy-editor"]).find(x=>x.id==="dip-a");speak.value="Lindon";await speak.event("change");flush();await ids.modes.children[3].click();flush();ok("Speaking for sets whose relations the map shows",dipWalk(ids.legend).some(x=>x.textContent.includes("Relations of Lindon")))}await ids["ws-command"].click();await ids["pane-inspect"].click();flush();
 if(ids["ws-advanced"].textContent!=="Advanced"){await ids["ws-advanced"].click();flush()}
 await ids.advance.click();flush();ok("month preview shows April and commit controls",ids.date.textContent.includes("PLAN")&&ids.date.textContent.includes("April")&&!ids.confirm.disabled);
 await ids.save.click();ok("save during preview exports authoritative March",root.EVS.resume(blob.text).state.turn===0&&downloads[0]==="EVS-turn-0.json");
 await ids.cancel.click();flush();ok("cancel returns March",ids.date.textContent.includes("March")&&!ids.date.textContent.includes("PLAN"));
 await ids.advance.click();await ids.confirm.click();flush();ok("commit advances April",ids.date.textContent.includes("April")&&!ids.date.textContent.includes("PLAN"));
ok("ordinary month preview and commit keep Advanced off",ids["ws-management"].hidden===true&&ids["ws-advanced"].textContent==="Advanced");
 await ids["ws-advanced"].click();await ids["ws-management"].click();flush();await ids["ws-advanced"].click();flush();ok("hiding Advanced from an advanced workspace hides it",ids["ws-management"].hidden===true&&!ids["ws-diplomacy"].hidden);
 await ids.save.click();const saved=blob.text;ok("committed export advances turn",root.EVS.resume(saved).state.turn===1);
 ids.load.files=[{text:async()=>saved}];await ids.load.event("change");flush();ok("import exact workspace returns April",ids.date.textContent.includes("April")&&ids.status.textContent.includes("replayed"));
 ids.load.files=[{text:async()=>"{bad"}];await ids.load.event("change");flush();ok("invalid import retains campaign",ids.date.textContent.includes("April")&&ids.status.textContent.includes("Import failed"));
 await ids.fit.click();await ids["zoom-in"].click();await ids["zoom-out"].click();await ids.map.event("wheel",{clientX:450,clientY:300,deltaY:-100});await ids.map.event("pointerdown",{clientX:300,clientY:300,button:0,pointerId:1});await ids.map.event("pointermove",{clientX:360,clientY:330,pointerId:1});await ids.map.event("pointerup",{clientX:360,clientY:330,pointerId:1});flush();ok("navigation event paths executed",painted>100);
 let canvas=new Elem("canvas"),picked,view=root.EVSMapView.create(canvas,x=>{picked=x});view.setModel(m,true);
 const empty=[...m.hexes.values()].find(h=>h.terrain==="open"&&!m.sitesAt.has(h.id)&&!m.groupsAt.has(h.id));view.jump(empty.id);flush();
 await canvas.event("pointerdown",{clientX:500,clientY:325,button:0,pointerId:1});await canvas.event("pointerup",{clientX:500,clientY:325,pointerId:1});ok("canvas click identifies actual empty hex",picked?.type==="hex"&&picked.id===empty.id);
 view.jump("76,19");flush();let vh=view.viewport();ok("canvas focus and zoom",M.hit(m,vh,500,325)?.id==="76,19"&&vh.k>=18);
 await canvas.event("keydown",{key:"ArrowRight"});flush();ok("keyboard pan changes viewport",view.viewport().x===vh.x-60);
 const walk=n=>[n,...n.children.flatMap(walk)],by=id=>walk(ids["order-editor"]).find(x=>x.id===id),set=async(id,v)=>{let x=by("order-"+id);if(!x)throw Error("Missing control "+id);x.value=String(v);await x.event("change")},kind=async k=>set("kind",k),field=(id,v)=>{let x=by("order-"+id);if(!x)throw Error("Missing input "+id);x.value=String(v)},submit=async()=>{await by("order-preview").click();flush();ok("order preview valid: "+by("order-kind").value+" "+by("order-error").textContent,!ids.confirm.disabled&&ids["order-summary"].textContent.length>0)},commit=async()=>{await ids.confirm.click();flush()},exported=async()=>{await ids.save.click();return JSON.parse(root.EVS.serialize(root.EVS.resume(blob.text)))},pickLots=()=>walk(by("order-fields")).filter(n=>n.tagName==="INPUT"&&n.type==="number"&&n.attrs["aria-label"]);
 await kind("recruit");await set("site","home-06");field("evidence","Disposable browser test");let ls=pickLots();ls.find(n=>Number(n.max)>=10).value="10";await submit();let before=await exported();ok("recruit preview leaves save unchanged",before.state.sites.find(d=>d.id==="home-06").recruited===0);await commit();let after=await exported();ok("10 existing recruits activated",after.state.sites.find(d=>d.id==="home-06").recruited===10);
 await kind("form");await set("site","home-06");field("newGroup","browser-detachment");field("capacity",1000);field("stock",100);pickLots().find(n=>Number(n.max)>=10).value="10";await submit();await commit();after=await exported();ok("formation creates exact local army",after.state.groups.some(g=>g.id==="browser-detachment"&&g.stock===100));
 await kind("march");await set("group","browser-detachment");const from=after.state.groups.find(g=>g.id==="browser-detachment").hex,gh=after.state.hexes.find(h=>h.id===from),to=after.state.hexes.find(h=>E.context().S.dist(gh,h)===1&&h.owner==="Eregion"&&after.state.rules.terrainCost[h.terrain]!==null&&!after.state.blocked.some(b=>b.includes(from)&&b.includes(h.id))).id;field("to",to);field("steps",1);await submit();await commit();after=await exported();ok("march updates exact hex",after.state.groups.find(g=>g.id==="browser-detachment").hex===to);
 await kind("relation");await set("a","Lindon");await set("b","Dorwinion");field("relation","allied");field("evidence","Test agreement");await submit();await ids.cancel.click();after=await exported();ok("cancel agreement retains relation",!after.state.relations.some(r=>r.a==="Lindon"&&r.b==="Dorwinion"));
 await kind("relation");await set("a","Lindon");await set("b","Dorwinion");field("relation","allied");field("evidence","Test agreement");await submit();await commit();after=await exported();ok("basic relation posts",after.state.relations.some(r=>r.a==="Lindon"&&r.b==="Dorwinion"&&r.kind==="allied"));
 await kind("march");await set("group","browser-detachment");field("to","999,999");await by("order-preview").click();ok("invalid route rejected",ids.confirm.disabled&&by("order-error").textContent.length>0);
 for(const k of Object.keys(root.EVSOrders.specs).filter(k=>!["deploy","seal"].includes(k))){await kind(k);ok("order form renders: "+k,by("order-fields").children.length>0||by("order-error").textContent.length>0)}
 await kind("split");await set("group","army-home-06");field("newGroup","browser-split");field("capacity",1000);field("stock",1000);pickLots().find(n=>Number(n.max)>=10).value="10";await submit();await commit();after=await exported();ok("split conserves combined food and capacity",after.state.groups.some(g=>g.id==="browser-split"&&g.capacity===1000&&g.stock===1000));
 await kind("merge");await set("group","browser-split");await set("into","army-home-06");await submit();await commit();after=await exported();ok("merge removes detachment",!after.state.groups.some(g=>g.id==="browser-split"));
 await kind("load");await set("group","army-home-06");await set("site","home-06");field("quantity",5);await submit();await commit();after=await exported();ok("load posts journal",after.state.events.at(-1).kind==="load");
 await kind("unload");await set("group","army-home-06");await set("site","home-06");field("quantity",5);await submit();await commit();after=await exported();ok("unload posts journal",after.state.events.at(-1).kind==="unload");
 await kind("permission");await set("owner","Dorwinion");await set("actor","Lindon");by("order-transit").checked=true;by("order-supply").checked=true;field("evidence","Test agreement");await submit();await commit();after=await exported();ok("permission posts explicit rights",after.state.permissions.some(p=>p.owner==="Dorwinion"&&p.actor==="Lindon"&&p.transit&&p.supply));
 await kind("march");await set("group","army-home-06");ids.actor.value="Mordor";await ids.actor.event("change");flush();ok("foreign army not in faction-owned choices",!by("order-group").children.some(o=>o.value==="army-home-06"));
 const db=id=>walk(ids["diplomacy-editor"]).find(x=>x.id==="dip-"+id),ds=async(id,v)=>{const x=db(id);if(!x)throw Error("Missing diplomacy control "+id);x.value=String(v);await x.event("change")},df=(id,v)=>{let x=db(id);if(!x)throw Error("Missing diplomatic input "+id);x.value=String(v)},dp=async()=>{await db("preview").click();flush();ok("diplomatic preview opens: "+db("error").textContent,!ids.confirm.disabled&&db("result").textContent.includes("Confirm or cancel this below the map"))};
 ok("bilateral diplomacy disabled under faction control",db("preview").disabled);
 ids.actor.value="";await ids.actor.event("change");flush();ok("referee enables diplomatic desk",!db("preview").disabled);
 const press=async id=>{const x=db(id);if(!x)throw Error("Missing diplomacy button "+id);await x.click();flush()},texts=()=>db("request").children.map(o=>o.value);
 await ds("a","Lindon");await ds("b","Mordor");ok("an enemy can only be offered peace",texts().join()==="truce");
 await ds("b","Khand");ok("only proposals that change play are offered",texts().join()==="passage,supply,alliance,join-war");
 await ds("request","passage");db("die1").value="1";db("die2").value="1";await press("roll");ok("rolled refusal visible in preview",ids["order-summary"].textContent.includes("outraged-refusal")&&db("result").textContent.includes("Confirm or cancel this below the map"));
 let dsave=await exported();ok("diplomatic preview excluded from committed save",!dsave.state.events.some(e=>e.kind==="diplomacy"));await commit();dsave=await exported();ok("refusal committed and journaled",dsave.state.events.at(-1).result.outcome==="outraged-refusal");
 await ds("a","Lindon");await ds("b","Khand");await ds("request","passage");await press("roll");ok("retry without new circumstances rejected before any dice are thrown",ids.confirm.disabled&&db("die1").value===""&&db("error").textContent.includes("proposed before"));
 await ds("method","direct");await ds("direct","agreement");df("terms","One agreed military corridor");await press("preview");ok("ruling on a repeat also needs new circumstances",ids.confirm.disabled&&db("error").textContent.includes("changed circumstance"));
 df("changedCircumstance","New protective guarantee");await dp();await ids.cancel.click();dsave=await exported();ok("cancel diplomacy leaves rights unchanged",!dsave.state.permissions.some(p=>p.actor==="Lindon"&&p.owner==="Khand"));
 await dp();await commit();dsave=await exported();ok("accepted neutral passage changes actual engine permission",dsave.state.permissions.some(p=>p.actor==="Lindon"&&p.owner==="Khand"&&p.transit&&!p.supply));ok("agreement register exposes actual terms",db("record").textContent.includes("One agreed military corridor"));ok("a right already held is no longer offered",!texts().includes("passage"));
 let did=dsave.state.events.at(-1).id;
 db("change").value="2";db("evidence").value="Disposable fair treatment";await press("incident");await commit();dsave=await exported();const D=E.module("./diplomacy.cjs");ok("incident changes goodwill, not political allegiance",D.view(dsave.state).attitude("Lindon","Khand")===1&&D.political(dsave.state,"Lindon","Khand")==="neutral");
 const dm=M.make(dsave,E.context().S);ok("neutral friendly map mode reflects goodwill",dm.diplomaticColor("Lindon","Khand")==="friendly");
 await walk(db("record")).find(n=>n.tagName==="BUTTON"&&n.textContent.startsWith("Break it")).click();flush();await commit();dsave=await exported();ok("breach revokes permission and lowers goodwill",!dsave.state.permissions.find(p=>p.actor==="Lindon"&&p.owner==="Khand").transit&&D.view(dsave.state).attitude("Lindon","Khand")===-1&&D.view(dsave.state).agreements.find(a=>a.id===did).status==="breached");
 // War, peace, war again, peace again: the first peace is closed before the second is made.
 const rule=async(request,why)=>{await ds("method","direct");await ds("request",request);await ds("direct","agreement");if(why)df("changedCircumstance",why);await dp();await commit()};
 ids["confirm-orders"].checked=false;await press("hostile");ok("declaring war always asks first",!ids.confirm.disabled&&D.political((await exported()).state,"Lindon","Khand")==="neutral");ids["confirm-orders"].checked=true;await commit();ok("war declared from the Diplomacy tab",D.political((await exported()).state,"Lindon","Khand")==="hostile");
 // Good and Evil do not negotiate in a new campaign, but a people of Men can submit.
 await ds("method","direct");await ds("request","truce");await ds("direct","agreement");await press("preview");ok("Elves can't ask Khand for peace, and the form says why",ids.confirm.disabled&&/do not negotiate/.test(db("error").textContent));
 await ds("a","Khand");await ds("b","Lindon");
 await rule("truce");await press("hostile");await commit();await rule("truce","A second war");dsave=await exported();ok("peace can be made again after a broken peace",D.political(dsave.state,"Lindon","Khand")==="neutral"&&D.view(dsave.state).agreements.filter(a=>a.type==="truce").map(a=>a.status).join()==="ended,active");
 // Agreements from older saves that the form no longer offers still load and are listed.
 {const e={kind:"diplomacy",action:"negotiate",a:"Mordor",b:"Khand",request:"tribute",opponent:null,method:"direct",direct:"agreement",dice:null,coercion:false,circumstances:[],acceptCounteroffer:false,terms:"Old tribute",level:1,expires:null,changedCircumstance:"",evidence:"Older save",reason:"Older save"};e.result=D.preview(dsave.state,e);const old=E.order(E.resume(JSON.stringify(dsave)),e);ids.load.files=[{size:1,text:async()=>E.save(old)}];await ids.load.event("change");flush();ok("an older save with tribute loads and shows it as a record",db("record").textContent.includes("a record only")&&db("record").textContent.includes("Old tribute"));dsave=await exported()}
 ok("diplomatic save replays exactly",JSON.stringify(E.resume(JSON.stringify(dsave)))===JSON.stringify(dsave));
 ok("all opening factions have explicit nonempty profiles",dsave.state.factions.every(f=>{let p=D.profile(f);return p.ambition&&p.fear&&p.affinity&&p.grievance}));
 return {checks,paintCalls:painted,exportLength:saved.length,counts:{hexes:m.hexes.size,sites:m.sites.size,groups:m.groups.size,factions:m.factionIndex.size}}
}
module.exports=verify;
if(require.main===module){const fs=require("node:fs"),path=require("node:path");const names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","map_view.js","strategic_orders.js","diplomacy_ui.js","battle_ui.js","management_ui.js","campaign_command.js","logistics.js","command_ui.js","logistics_ui.js","intel_ui.js","strategic_ui.js","index.html"];const files=Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),"utf8")]));verify(files).then(r=>console.log(JSON.stringify(r,null,2))).catch(e=>{console.error(e);process.exitCode=1})}
