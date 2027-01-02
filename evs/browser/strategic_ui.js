/* v68a map-centred workspace shell. All campaign execution remains in EVS.order. */
(function(root){
"use strict";
const E=root.EVS,M=root.EVSMapModel,el=id=>document.getElementById(id),status=el("status");
let w=null,trial=null,model=null,selection=null,mode="military",reference="Lindon",busy=false,marchAccess=null,history=[],pendingEngage=null,pendingContact=null,report=null,negotiating=false;
// Undo: committed workspaces are immutable snapshots, so undo restores the previous one (keeping the current control selection).
const UNDO_LIMIT=30,confirmKey="evs-confirm-orders";
// What the tray last told is about the step before this one, so it goes.
function remember(label){report=null;if(w){history.push({w,label});if(history.length>UNDO_LIMIT)history.shift()}}
// The shared tray shows a few plain sentences; the engine's own record sits behind "Full log".
let trayLog="";
function tray(text,log=""){el("order-summary").textContent=text;el("order-summary").hidden=false;trayLog=log;showLog()}
function showLog(){const box=el("order-log-box");if(!box)return;const text=trial?trayLog:report?.log??"";box.hidden=!text;if(el("order-log").textContent!==text){el("order-log").textContent=text;box.open=false}}
function confirmOrders(){return document.getElementById("confirm-orders")?.checked??false}
let workspace="command",pane="inspect",mapHidden=false,dockHidden=false,onward=false;
const months=["January","February","March","April","May","June","July","August","September","October","November","December"];
function node(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;return n}
function append(parent,...children){parent.append(...children);return parent}
function clear(parent){parent.replaceChildren();return parent}
function button(text,action,cls){let b=node("button",text,cls);b.type="button";b.addEventListener("click",action);return b}
function msg(s){if(root.EVSReport&&model)s=named(String(s));status.textContent=s;status.classList.toggle("error-status",/^(Error|Import failed|Engine initialization failed|Management:)/.test(s))}
const map=root.EVSMapView.create(el("map"),(sel,kind,under)=>mapPick(sel,kind,under),v=>{el("scale").textContent="100 px ≈ "+Math.max(1,Math.round(v.scaleMiles))+" miles · 12 mi/hex"},hex=>marchHere(hex));
// Right-click shortcut: march the army being ordered (or the selected army) to the clicked hex and open the preview.
function marchHere(hex){
 if(!w||!model||trial||busy)return;
 if(pane!=="orders"&&root.EVSPlay&&selection?.type==="army"&&hex!==M.selected(model,selection)?.hex){openArmy();commands.setDestination(hex);return}
 const id=pane==="orders"?orders.march():null,g=w.state.groups.find(x=>x.id===(id??(selection?.type==="army"?selection.id:null)));
 if(!g){msg("Select one of your armies first, then right-click a hex to march there.");return}
 if(w.actor&&g.owner!==w.actor){msg(g.id+" belongs to "+g.owner+". Set Control to that faction or to Referee to order it.");return}
 if(hex===g.hex)return;
 const foes=w.state.groups.filter(x=>x.hex===hex&&x.owner!==g.owner&&model.relation(g.owner,x.owner)!=="allied");
 if(foes.length)return engage(g,hex,foes);
 perform(()=>{activateOrder("march",{group:g.id,to:hex});if(orders.routeReady())orders.submit()})
}
// Left click: an army, or any hex holding one, selects the army (a second click on a stack selects the next one).
// While the campaign panel is waiting for a destination, the clicked hex is that destination. The manual order form
// and the battle desk keep the plain hex selection they work from.
function mapPick(sel,kind,under){
 if(!model)return;const hex=location(sel);
 // Zoomed out, the marching army's own marker covers its neighbours: use the hex actually under the pointer there.
 if(commands.picking()&&!trial&&!busy){const own=selection?.type==="army"&&M.selected(model,selection)?.hex===hex,to=own&&under?under:hex;if(to)commands.setDestination(to);return}
 if(sel.type==="hex"&&kind!=="site"&&pane!=="orders"&&workspace!=="battles"){
  const here=(model.groupsAt.get(hex)??[]).slice().sort((a,b)=>(b.owner===w?.actor)-(a.owner===w?.actor)||model.tally("group:"+b.id).readyPersonnel-model.tally("group:"+a.id).readyPersonnel);
  if(here.length){const at=selection?.type==="army"?here.findIndex(g=>g.id===selection.id):-1;sel={type:"army",id:here[(at+1)%here.length].id}}
 }
 choose(sel,false);if(sel.type==="army"&&workspace==="command"&&pane!=="orders")openArmy()
}
function openArmy(){if(workspace!=="command"||pane!=="command")setWorkspace("command","command")}
function moveArmy(id){choose({type:"army",id},false);openArmy();commands.startMove(id)}
// Playtest helpers. Every step is an ordinary engine order (relation / permission / march) with
// referee evidence in the journal, committed together as one Undo step.
function passageOrders(cur,actor,owners,why,supply=false){
 for(const owner of owners){const prior=cur.state.permissions.find(p=>p.actor===actor&&p.owner===owner);
  cur=E.order(cur,{kind:"permission",reason:"Browser playtest passage",actor,owner,transit:true,supply:supply||(prior?.supply??false),...(prior?.construction?{construction:true}:{}),evidence:why})}
 return cur
}
// Campaign panel: the war declarations and passage a march needs, applied to a candidate the referee then approves.
function prepareMarch({owner,war=[],passage=[],supply=false,why}){
 if((war.length||passage.length)&&w.actor!==null)throw Error("Set Control to Referee to declare war or allow passage.");
 let cur=w;for(const o of war)cur=E.order(cur,{kind:"relation",reason:"Browser engage",a:owner,b:o,relation:"hostile",evidence:"Referee: "+why});
 return passageOrders(cur,owner,passage,"Playtest: referee opened passage. "+why,supply)
}
function marchNow({ids,to,war=[],passage=[],supply=false,evidence,hungry=false}){
 if(!w||trial||busy)throw Error("Confirm or cancel the plan below the map first.");
 perform(()=>{
  const g=w.state.groups.find(x=>x.id===ids[0]),names=ids.map(model.armyName),why=names.join(", ")+" to "+to,lines=[...war.map(o=>"Declares war: "+g.owner+" on "+o),...(passage.length?["Grants "+g.owner+" military passage"+(supply?" and supplies":"")+" through "+passage.join(", ")+" (referee ruling)"]:[])];
  let cur=prepareMarch({owner:g.owner,war,passage,supply,why});
  for(const id of ids){const plan=root.EVSOrders.planMarch(cur,id,to,{hungry}),hard=evidence&&cur.state.roster.lots.some(l=>l.place==="group:"+id&&model.cohorts.get(l.cohortId)?.domain==="hardware");
   cur=E.order(cur,{kind:"march",reason:"Browser march",group:id,path:plan.path,...(plan.hungry?{hungry:true}:{}),...(hard?{transportEvidence:evidence}:{})});
   const at=cur.state.groups.find(x=>x.id===id);lines.push(model.armyName(id)+" marches "+plan.path.length+" hexes to "+model.placeName(at.hex)+(at.hex===to?"":" (short of "+model.placeName(to)+")")+" and has "+M.fmt(at.stock)+" food left.");if(plan.hungry)lines.push(model.armyName(id)+" marches hungry. Soldiers drop out when the month ends, up to three times as many as from an unfed army that stays put.")}
  trial=cur;if(w.state.groups.some(x=>x.hex===to&&x.owner!==g.owner))pendingEngage={group:ids[0],hex:to};tray(lines.join("\n"));msg("Check this month's march, then confirm or cancel.")
 })
}
// Show a busy state before a calculation that can take a few seconds.
function calculating(text,fn){
 if(!w||trial||busy)throw Error("Confirm or cancel the plan below the map first.");
 busy=true;msg(text);controls();let started=false;const run=()=>{if(started)return;started=true;busy=false;perform(fn)};
 if(typeof root.requestAnimationFrame!=="function"||typeof root.setTimeout!=="function")return run();
 root.requestAnimationFrame(()=>root.requestAnimationFrame(run));root.setTimeout(run,250)
}
function grantPassage(actor,owners,group,to){
 if(!w||trial||busy)throw Error("Confirm or cancel the plan below the map first.");if(w.actor!==null)throw Error("Set Control to Referee to allow passage.");
 perform(()=>{trial=passageOrders(w,actor,owners,"Playtest: referee opened military passage for "+actor);tray("Referee playtest passage: "+actor+" through "+owners.join(", ")+"\nTransit only; existing supply/construction rights are unchanged. This is not a negotiated agreement.\nCommit to approve these rights, or cancel.");msg("Check the passage, then confirm or cancel. Work out the march again afterwards.")})
}
function finishEngage(info){
 const at=w.state.groups.find(x=>x.id===info.group)?.hex,fight=E.context().S.contacts(w.state).some(c=>c.hex===at);
 if(fight){setWorkspace("battles");choose({type:"hex",id:at});msg("Hostile contact at "+at+": "+info.group+". Prepare the battle below. Undo takes it back.")}
 else msg(model.armyName(info.group)+" marched to "+at+", toward "+info.hex+". No hostile contact yet; inspect movement and food remaining.")
}
function engage(g,hex,foes){
 const enemies=[...new Set(foes.map(x=>x.owner))],war=enemies.filter(o=>model.relation(g.owner,o)!=="hostile");
 const passage=root.EVSOrders.passageOwners(w.state,g.owner,g.hex,hex).filter(o=>!war.includes(o));
 if(w.actor!==null&&(war.length||passage.length)){msg("Engaging "+foes[0].id+" needs "+(war.length?"a declaration of war":"military passage")+". Set Control to Referee.");return}
 const steps=[...war.map(o=>"Declare war: "+g.owner+" and "+o),...(passage.length?["Grant playtest transit from "+passage.join(", ")+" (not a negotiated agreement)"]:[]),"March "+g.id+" toward "+hex+" ("+foes.map(x=>x.id).join(", ")+")"];
 perform(()=>{
  let cur=w;for(const o of war)cur=E.order(cur,{kind:"relation",reason:"Browser engage",a:g.owner,b:o,relation:"hostile",evidence:"Engage (referee): "+g.id+" attacks "+o+" at "+hex});
  cur=passageOrders(cur,g.owner,passage,"Playtest: referee opened passage for "+g.id+" to engage at "+hex);
  const plan=root.EVSOrders.planMarch(cur,g.id,hex),e={kind:"march",reason:"Browser engage",group:g.id,path:plan.path};
  // No inferred transport evidence; a rejected order leaves the committed state unchanged.
  cur=E.order(cur,e);
  const info={group:g.id,hex};
  if(confirmOrders()||war.length||passage.length){trial=cur;pendingEngage=info;{const log=steps.join("\n")+"\n"+root.EVSOrders.summarize(w,cur)+"\nCommit explicitly approves every listed step; cancel changes nothing.";if(root.EVSReport)tray(root.EVSReport.order(w,cur,model),log);else tray(log)};msg("Check the attack, then confirm or cancel.")}
  else{remember("Engage "+foes[0].id);w=cur;finishEngage(info)}
 })
}
function previewOrder(e,first=[]){
 if(!w||trial||busy)throw Error("Confirm or cancel the plan below the map first.");
 const next=E.order(first.reduce((cur,x)=>E.order(cur,x),w),e),summary=root.EVSOrders.summarize(w,next);trial=next;if(root.EVSReport)tray(root.EVSReport.order(w,next,model),summary);else tray((["diplomacy","relation"].includes(e.kind)&&root.EVSDiplomacy.describe?root.EVSDiplomacy.describe(e)+"\n\nDetails\n":"")+summary);msg("Check what the order does, then confirm or cancel.");refresh()
}
function issueOrder(e){
 if(confirmOrders()||["permission","relation","diplomacy"].includes(e.kind))return previewOrder(e);
 if(!w||trial||busy)throw Error("Confirm or cancel the plan below the map first.");
 const next=E.order(w,e),lines=root.EVSOrders.summarize(w,next).split("\n"),march=lines.find(x=>x.startsWith("Actual march:"));
 remember(lines[0]+(e.group?" · "+e.group:""));w=next;map.setRoute([],[]);msg("Done: "+lines[0]+(e.group?" · "+e.group:"")+(march?" · "+march.replace("Actual march: ",""):"")+". Use Undo to take it back.");refresh()
}
const orders=root.EVSOrders.create(el("order-editor"),{location:()=>location(selection),route:(p,a)=>map.setRoute(p,a),access:actor=>{marchAccess=actor;map.setAccess(actor);el("access-legend").hidden=!actor;el("access-legend").textContent=actor?"Rose overlay: land denying "+actor+" military passage. Not a movement-range overlay.":""},pending:()=>!!trial,preview:issueOrder,grantPassage});
const diplomacy=root.EVSDiplomacy.create(el("diplomacy-editor"),{pending:()=>!!trial,preview:previewOrder,playing:x=>{const G=root.EVSSuggest,on=new Set(G?.handed(x)??[]),mine=on.size?G.offered(x).filter(f=>!on.has(f)):[];return mine.length===1?mine[0]:null},speaker:f=>{reference=f;map.setMode(mode,reference);legends()},commit:()=>el("confirm").click(),cancel:()=>el("cancel").click(),faction:sel=>{const x=M.selected(model,sel);return sel?.type==="faction"?x?.name:x?.owner}});
const battles=root.EVSBattles.create(el("battle-editor"),{location:()=>location(selection),message:msg,preview:(candidate,summary)=>{if(!w||trial||busy||w.actor!==null)throw Error("Confirm or cancel the plan below the map first, and set Control to Referee");trial=candidate;tray(summary);msg("Check what this does to the battle, then confirm or cancel.");refresh()},names:()=>model,commit:(candidate,message,note)=>{if(!w||trial||busy||w.actor!==null)throw Error("Confirm or cancel the plan below the map first, and set Control to Referee");const open=x=>root.EVSPlay?.contacts(x).length>0||x.state.engagements.some(b=>b.status==="reserved"),over=open(w)&&!open(candidate);remember("Battle record");w=candidate;map.setRoute([],[]);if(over)setWorkspace("command","command");refresh();report=note?{changed:true,...note}:null;controls();msg(message)}});
function replaceWorkspace(candidate,same=false){autosave?.replaced(same);history=[];pendingEngage=null;pendingContact=null;commands.reset();logistics.reset();w=candidate;heard=new Map();trial=null;report=null;negotiating=false;selection=null;model=null;el("order-summary").hidden=true;map.setRoute([],[]);marchAccess=null;map.setAccess(null);setWorkspace("command","command");selectMapMode("military");refresh(true)}
const management=root.EVSManagement.create(el("management-editor"),{message:msg,replace:candidate=>{if(trial||busy)throw Error("Confirm or cancel the plan below the map first");replaceWorkspace(candidate)},change:(candidate,message)=>{if(!w||trial||busy||w.actor!==null)throw Error("Confirm or cancel the plan below the map first, and set Control to Referee");remember("Recovery setting");w=candidate;msg(message);refresh()},inspect:sel=>{choose(sel);openInspector()},order:(kind,values,target)=>{if(!w||trial||busy)throw Error("Confirm or cancel the plan below the map first");if(target)choose(target);activateOrder(kind,values)},battle:id=>{if(!w||trial||busy||w.actor!==null)throw Error("Set Control to Referee first");setWorkspace("battles","battle");battles.open(id)}});
// Autosave: every committed change goes to this browser's own storage, and the start screen offers it back.
let savedCampaign=null;
const autosave=root.EVSAutosave&&management.store?root.EVSAutosave.create({store:management.store,record:management.checkpoint,onState:(state,why)=>{const x=el("saved-state");x.textContent=state==="failed"?"Not saved here: use Export save":state==="saved"?"Saved in this browser":"Saving…";x.title=state==="failed"?why:"The campaign is kept in this browser. Export save makes a backup file.";x.classList.toggle("error-status",state==="failed")}}):null;
autosave?.latest().then(r=>{if(r&&!w){savedCampaign=r;controls()}},()=>{});
root.document?.addEventListener?.("visibilitychange",()=>{if(root.document.hidden)autosave?.flush()});
el("resume").addEventListener("click",()=>perform(()=>{const r=savedCampaign;if(!r||w)return;const candidate=E.resume(r.document);autosave.adopt();replaceWorkspace(candidate,true);msg("Welcome back. The campaign continues from "+r.date+".")},true));
function sessionControls(){const has=!!w;el("resume").hidden=has||!savedCampaign;el("resume").disabled=busy;if(savedCampaign)el("resume").textContent="Continue saved campaign ("+savedCampaign.date+")";el("start").classList.toggle("primary",!has&&!savedCampaign);if(has&&!trial)autosave?.changed(w)}
function openContact(contact){if(!contact)return;setWorkspace("battles","battle");choose({type:"hex",id:contact.hex});msg("Armies are facing each other at "+(model?.placeName(contact.hex)??contact.hex)+". Decide what happens here before the campaign continues.")}
const commands=root.EVSCommandUI.create(el("command-editor"),{needs:el("needs-you"),message:msg,location:()=>location(selection),inspect:sel=>{choose(sel);openInspector()},logistics:()=>setWorkspace("command","logistics"),advance:()=>el("advance").click(),intel:()=>setWorkspace("command","intel"),battles:()=>setWorkspace("battles","battle"),selectedArmy:()=>selection?.type==="army"?selection.id:null,contact:openContact,
 model:()=>model,select:sel=>{if(sel){choose(sel);openArmy();return}selection=null;map.setSelection(null);map.setRoute([],[]);details();renderContext();controls()},route:p=>map.setRoute(p,[]),frame:map.show,pickMode:on=>{el("map").classList?.toggle("picking",!!on);hintNow()},busy:calculating,prepare:prepareMarch,marchNow,
 negotiate:(a,b)=>{setWorkspace("diplomacy");diplomacy.preset(a,b,"passage");negotiating=true},replace:(candidate,message)=>{if(!w||trial||busy||w.actor!==null)throw Error("Confirm or cancel the plan below the map first, and set Control to Referee");remember("Campaign command change");w=candidate;msg(message);refresh()},preview:(candidate,summary,contact)=>{if(!w||trial||busy||w.actor!==null)throw Error("Confirm or cancel the plan below the map first, and set Control to Referee");trial=candidate;pendingContact=contact??null;{const [text,log=""]=summary.split("\n\nFull forecast\n");tray(text,log)}msg("Check the plan, then confirm or cancel.");refresh()}});
// One line of help while a first campaign is being learned; it reads the page and never changes the campaign.
let hints=null;function hintNow(){hints?.update()}
// The side played has an ally outside its war, and knows of an enemy army within a few days' march of its lands.
const uncalled=()=>{const G=root.EVSSuggest,D=root.EVSDiplomacy;if(!w||w.actor!==null||!G?.handed(w).length)return false;const mine=G.offered(w).filter(f=>!G.handed(w).includes(f));if(mine.length!==1)return false;
 const s=w.state,me=mine[0],foes=D.enemiesOf(s,me).filter(f=>D.outside(s,me,f).length);if(!foes.length)return false;const own=s.sites.filter(d=>d.owner===me);
 return G.enemies(w,me).some(x=>foes.includes(x.owner)&&own.some(d=>root.EVSCommand.distance(d.hex,x.hex)<=G.POLICY.threatHexes))};
if(root.EVSHints)hints=root.EVSHints.create(el("hint"),el("hints-again"),()=>({campaign:w,referee:!!w&&w.actor===null,busy,trial:!!trial,pane,army:selection?.type==="army",ally:uncalled(),sided:!!w&&(root.EVSSuggest?.handed(w).length??0)>0,moving:commands.moving(),orders:!!w?.command?.operations?.some(o=>!o.paused),urgent:commands.deciding(),ran:!!history.at(-1)?.label.startsWith("Continue (")}),(()=>{try{return globalThis.localStorage}catch{return null}})());
const suggest=root.EVSSuggestUI&&el("suggest-editor")?root.EVSSuggestUI.create(el("suggest-editor"),{message:msg,status:()=>status.textContent,hidden:()=>pane!=="command",model:()=>model,selectedArmy:()=>selection?.type==="army"?selection.id:null,busy:calculating,
 show:()=>{selection=null;map.setSelection(null);map.setRoute([],[]);setWorkspace("command","command");refresh()},inspect:hex=>{map.jump(hex)},
 frame:owner=>map.show([...w.state.sites,...w.state.groups].filter(x=>x.owner===owner&&x.hex).map(x=>x.hex),true),
 talk:x=>{setWorkspace("diplomacy");diplomacy.preset(x.faction,x.b,x.request,{opponent:x.opponent??undefined,changedCircumstance:x.changed,reasonsOpen:true,...Object.fromEntries(x.circumstances.map(k=>["circ:"+k,true]))})},
 change:(ids,hex)=>{choose({type:"army",id:ids[0]},false);openArmy();commands.planFor(ids,hex)},
 replace:(candidate,label,message)=>{if(!w||trial||busy||w.actor!==null)throw Error("Confirm or cancel the plan below the map first, and set Control to Referee");remember(label);w=candidate;msg(message);refresh()},
 advance:()=>root.queueMicrotask?root.queueMicrotask(()=>el("advance").click()):el("advance").click(),
 preview:(candidate,summary,go=false)=>{if(!w||trial||busy||w.actor!==null)throw Error("Confirm or cancel the plan below the map first, and set Control to Referee");trial=candidate;onward=go;tray(summary);msg(go?"Check the suggested orders. Confirming carries them out and continues.":"Check the suggested order, then confirm or cancel.");refresh()}}):null;
const intel=root.EVSIntelUI?root.EVSIntelUI.create(el("intel-editor"),{message:msg,armyName:id=>model?.armyName(id),placeName:hex=>model?.placeName(hex),inspect:sel=>{choose(sel);openInspector()},selectedArmy:()=>selection?.type==="army"?selection.id:null,played:()=>{const on=root.EVSSuggest?.handed(w)??[];return on.length?w.state.factions.filter(f=>!on.includes(f)&&w.state.groups.some(g=>g.owner===f)):[]},replace:(candidate,message)=>{if(!w||trial||busy||w.actor!==null)throw Error("Confirm or cancel the plan below the map first, and set Control to Referee");remember("Army stance change");w=candidate;msg(message);refresh()}}):null;
const logistics=root.EVSLogisticsUI.create(el("logistics-editor"),{message:msg,inspect:sel=>{choose(sel);openInspector()},model:()=>model,advanced:()=>advanced,moveTo:(id,hex)=>{moveArmy(id);commands.setDestination(hex)},battle:hex=>openContact({hex}),askSupplies:(a,b)=>{setWorkspace("diplomacy");diplomacy.preset(a,b,"supply")},freight:site=>{showAdvanced(true);activateOrder("freight",{to:site})},route:p=>{selectMapMode("logistics");mapHidden=false;map.setRoute(p,[]);if(p?.length)map.jump(p.at(-1));shell()},replace:(candidate,message)=>{if(!w||trial||busy||w.actor!==null)throw Error("Confirm or cancel the plan below the map first, and set Control to Referee");remember("Supply network change");w=candidate;msg(message);refresh()},preview:(candidate,summary)=>{if(!w||trial||busy||w.actor!==null)throw Error("Confirm or cancel the plan below the map first, and set Control to Referee");trial=candidate;tray(summary);selectMapMode("logistics");msg("Check the supply orders, then confirm or cancel.");refresh()}});
// Each panel has one home. Details, Orders, Alerts and Intelligence can still be opened from another workspace
// (an Inspect button, say) and then show their tab there until it is left.
const VISITING=["inspect","orders","intel","alerts"];
const workspaces={
 command:{title:"Campaign",default:"command",panes:["command","inspect","logistics","intel","orders"],mode:"military"},
 diplomacy:{title:"Diplomacy",default:"diplomacy",panes:["diplomacy"],mode:"diplomatic"},
 battles:{title:"Battles",default:"battle",panes:["battle","records"],records:"Battles",mode:"military"},
 management:{title:"Management",default:"records",panes:["records"]}
};
const panes={logistics:"logistics-panel",command:"command-panel",inspect:"inspector-panel",orders:"orders-panel",diplomacy:"diplomacy-panel",battle:"battle-panel",records:"management-panel",intel:"intel-panel",alerts:"alerts-panel"};
function active(){return trial||w}
// Three map views: armies, realms and supply. Relations comes up with the Diplomacy tab; the plain terrain and
// production maps are there while Advanced is on.
const VIEWS=[["military","Armies"],["political","Realms"],["logistics","Supply"],["diplomatic","Relations"],["terrain","Terrain"],["economic","Production"]];
function mapViews(){for(const [i,b] of Array.from(el("modes").children).entries()){const m=VIEWS[i][0];b.hidden=m!==mode&&(m==="diplomatic"?workspace!=="diplomacy":["terrain","economic"].includes(m)&&!advanced)}}
function selectMapMode(next){
 if(!M.modes.includes(next))return;mode=next;
 for(const [i,x] of Array.from(el("modes").children).entries())x.setAttribute("aria-pressed",String(VIEWS[i][0]===mode));
 mapViews();map.setMode(mode,reference);el("mode-title").textContent=M.labels[mode];legends()
}
function shell(){
 const ws=workspaces[workspace];for(const key of Object.keys(workspaces))el("ws-"+key).setAttribute("aria-pressed",String(workspace===key));
 for(const [key,id] of Object.entries(panes)){el(id).hidden=pane!==key;let b=el("pane-"+key);b.hidden=(!ws.panes.includes(key)||key==="orders"&&!advanced)&&!(VISITING.includes(key)&&pane===key);b.setAttribute("aria-pressed",String(pane===key))}
 el("dock-tabs").hidden=Object.keys(panes).filter(k=>!el("pane-"+k).hidden).length<2;
 el("pane-records").textContent=workspace==="battles"?"Battle records":"Records";
 el("records-heading").textContent=workspace==="battles"?"Battle records":"Campaign records";
 el("dock-title").textContent=ws.title;
 el("map-panel").hidden=mapHidden;el("dock").hidden=dockHidden;el("layout").setAttribute("data-map-hidden",String(mapHidden));el("layout").setAttribute("data-dock-hidden",String(dockHidden));
 el("map-toggle").textContent=mapHidden?"Show map":"Expand panel";el("map-toggle").setAttribute("aria-expanded",String(!mapHidden));
 el("dock-toggle").textContent=dockHidden?"Show panel":"Hide panel";el("dock-toggle").setAttribute("aria-expanded",String(!dockHidden));
 renderContext()
}
function setPane(next){
 if(!panes[next])return;
 // Supply has its own map view; leaving it puts the earlier one back.
 if(next==="logistics"&&pane!==next&&mode!=="logistics")viewBefore=mode;else if(pane==="logistics"&&next!==pane){if(mode==="logistics"&&viewBefore)selectMapMode(viewBefore);viewBefore=null}
 const changed=pane!==next;pane=next;dockHidden=false;
 if(changed&&next!=="orders"&&marchAccess){marchAccess=null;map.setAccess(null);el("access-legend").hidden=true} // the no-passage shading belongs to the March form only
 if(next==="records")management.setView(workspaces[workspace].records,workspace!=="management");
 shell();if(next==="command"){commands.update(w,!!trial||busy);suggest?.update(w,!!trial||busy)}if(next==="intel"&&intel&&w)intel.update(active(),!!trial||busy,!!trial);if(next==="logistics"){selectMapMode("logistics");logistics.update(w,!!trial||busy)}hintNow();if(changed)el("dock-content").scrollTop=0
}
// The core loop (Campaign, Diplomacy, Battles) is the default; Management and the fine controls stay one click away.
const ADVANCED=["management"],FINE=["preview-field","turns-field","span-field","orders-field"];let advanced=false;
try{advanced=globalThis.localStorage?.getItem("evs-advanced")==="1"}catch{}
// A faction view stops Continue, so its control stays in sight until every side is run again.
function controlField(){el("actor-field").hidden=!advanced&&(w?.actor??null)===null}
function showAdvanced(on){advanced=!!on;try{globalThis.localStorage?.setItem("evs-advanced",advanced?"1":"0")}catch{}for(const k of ADVANCED)el("ws-"+k).hidden=!advanced&&workspace!==k;for(const id of FINE)el(id).hidden=!advanced;controlField();el("ws-advanced").setAttribute("aria-pressed",String(advanced));el("ws-advanced").textContent=advanced?"Hide advanced":"Advanced";mapViews()}
let wide=null,viewBefore=null;
function setWorkspace(key,next=workspaces[key]?.default){
 if(!workspaces[key])return;if(ADVANCED.includes(key)&&!advanced)showAdvanced(true);
 const changed=workspace!==key;workspace=key;mapHidden=false;dockHidden=false;
 if(changed&&workspaces[key].mode)selectMapMode(workspaces[key].mode);else if(changed&&mode==="diplomatic")selectMapMode("military");
 // Relations are about the whole map, so it is shown whole. Leaving puts the earlier view back, unless the map was moved.
 if(changed&&model)if(key==="diplomacy"){const was=map.viewport();map.reset();wide={was,now:map.viewport()}}else if(wide){const {was,now}=wide,v=map.viewport();wide=null;if(["k","x","y"].every(i=>v[i]===now[i]))map.look(was)}
 setPane(next);if(changed)el("dock-content").scrollTop=0
}
function openInspector(){mapHidden=false;setPane("inspect")}
function activateOrder(kind,values={}){
 setWorkspace("command","orders");orders.setKind(kind,values)
}
function renderContext(){
 const p=clear(el("selection-context")),x=model&&M.selected(model,selection);p.hidden=!x||pane==="inspect"||pane==="battle"||pane==="command"&&selection.type==="army";if(p.hidden)return;
 let name=selection.type==="hex"?"Hex "+x.id:selection.type==="faction"?x.name:selection.type==="army"?model.armyName(x.id)+(advanced?" ("+x.id+")":""):selection.type==="site"?model.siteName(x):x.name??x.id,summary="";
 if(selection.type==="army"){const a=model.tally("group:"+x.id);summary=x.owner+" · "+M.fmt(a.readyPersonnel)+" ready · "+Math.max(0,model.s.rules.movement-(x.spent??0))+" marching days left"}
 else if(selection.type==="site"){summary=x.owner+" · "+M.fmt(x.stock)+" food · "+M.fmt(x.recruitCap-x.recruited)+" recruit capacity left"}
 else if(selection.type==="hex"){summary=(x.owner??"Unassigned")+" · "+x.terrain}
 else summary=M.fmt(x.ready)+" ready · "+x.sites.length+" settlements";
 let info=node("div");append(info,node("strong",name),node("span",summary));p.append(info);const actions=node("div",undefined,"selection-actions");if(!trial&&!busy&&w&&(!w.actor||x.owner===w.actor)&&pane!=="orders"){if(selection.type==="army")actions.append(button("Move army",()=>moveArmy(x.id),"primary"));if(selection.type==="site")actions.append(button("Recruit",()=>perform(()=>activateOrder("recruit",{site:x.id})),"primary"))}actions.append(button("Inspect",openInspector));p.append(actions)
}
function date(c){return c?months[c.month-1]+" · "+c.era+" "+c.year:"Turn "+(active()?.state.turn??0)}
function choose(sel,jump=true){
 if(!model||!M.selected(model,sel))return;
 if(sel?.type==="army"&&sel.id!==selection?.id)el("dock-content").scrollTop=0; // the army's card is at the top
 selection=sel;map.setSelection(sel);const h=location(sel);if(jump&&h)map.jump(h);if(!trial)orders.selection(sel,pane==="orders"?h:null);details();renderContext();controls()
}
function location(sel){
 const x=M.selected(model,sel);return sel?.type==="hex"?x?.id:sel?.type==="faction"?x?.sites[0]?.hex??x?.groups[0]?.hex??[...model.hexes.values()].find(h=>h.owner===x?.name)?.id:x?.hex
}
function row(parent,name,detail,sel,inspect=false){
 const b=button("",()=>{choose(sel);if(inspect)openInspector()},"row-link");append(b,node("span",name),node("span",detail));parent.append(b)
}
function owner(parent,name){
 if(name==null){parent.append(node("p","Unassigned / no faction control","empty"));return}
 const b=button("",()=>choose({type:"faction",id:name}),"owner-link");const sw=node("span",undefined,"swatch");sw.style.background=M.factionColor(name);append(b,sw,node("span",name));parent.append(b)
}
function metrics(p,rows){let a=node("div",undefined,"metrics");for(const [label,value] of rows){let box=node("div",undefined,"metric");append(box,node("strong",value),node("span",label));a.append(box)}p.append(a)}
function kv(p,rows){let a=node("dl",undefined,"kv");for(const [k,v] of rows)append(a,node("dt",k),node("dd",v??"—"));p.append(a)}
function section(p,title){let a=node("div");append(p,node("h3",title),a);return a}
function disclosure(p,label){let a=node("details",undefined,"inspector-disclosure");a.append(node("summary",label));p.append(a);return a}
function meter(p,title,current,total,display){
 if(!Number.isFinite(total)||total<=0)return;let a=node("div",undefined,"meter"),line=node("div",undefined,"meter-label"),v=node("progress");v.max=total;v.value=Math.max(0,Math.min(total,current));v.setAttribute("aria-label",title);append(line,node("span",title),node("strong",display));a.classList.toggle("low",v.value/total<.2);append(a,line,v);p.append(a)
}
function desc(p,text){p.append(node("p",text,"empty"))}
function lots(p,a){
 const container=disclosure(p,"Troops and equipment here ("+a.lots.length+" lots)");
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
 let a=section(p,"Settlements ("+ds.length+")");for(const d of ds)row(a,model.siteName(d),d.owner,{type:"site",id:d.id});if(!ds.length)desc(a,"No settlement in this hex.");
 a=section(p,"Armies ("+gs.length+")");for(const g of gs)row(a,model.armyName(g.id),M.fmt(model.tally("group:"+g.id).readyPersonnel)+" ready",{type:"army",id:g.id});if(!gs.length)desc(a,"No army in this hex.")
}
function quickOrders(p,sel,x){
 if(trial||busy||!w||w.actor&&x.owner!==w.actor)return;
 const actions=node("div",undefined,"quick-orders"),go=(label,kind,values={})=>actions.append(button(label,()=>perform(()=>activateOrder(kind,values)),"quick-action"));
 if(sel.type==="army"){actions.append(button("Move army",()=>moveArmy(x.id),"quick-action"));if(advanced)go("March","march",{group:x.id});go("Load food","load",{group:x.id});go("Split","split",{group:x.id});go("Occupy","occupy",{group:x.id});if(model.s.sites.some(d=>d.hex===x.hex&&d.owner===x.owner))go("Stand down","demobilize",{group:x.id})}
 if(sel.type==="site"){go("Recruit","recruit",{site:x.id});go("Form army","form",{site:x.id});go("Send freight","freight",{from:x.id});if((model.s.packages??[]).some(p=>p.status==="reserve"&&p.site===x.id))go("Recall reserve","remobilize-package",{});go("Send allied aid","aid",{from:x.id})}
 if(actions.children.length)p.append(actions)
}
function groupSupply(p,g,a){
 const days=a.dailyDemand?Math.floor(g.stock/a.dailyDemand):null;
 const st=model.armySupply?.(g.id);if(st){const b=node("p",st.label,"supply-status supply-"+st.level);b.style.borderLeftColor=st.color;p.append(b)}
 meter(p,"Food stock",g.stock,g.capacity,M.fmt(g.stock)+" / "+M.fmt(g.capacity));kv(p,[["Stock at current demand",days===null?"No demand":days+" days"],["Daily demand",M.fmt(a.dailyDemand)],["Last month deficit",g.lastSupply?M.fmt(g.lastSupply.deficit):"Not assessed"],["Current shortage",M.fmt(g.shortage??0)]])
}
// How each war stands: who is on each side, what they have lost, and the main events.
function warOverview(p,s){
 const W=root.EVSWars;if(!W)return;const all=W.wars(s),realm=f=>M.shortName[f]??f,names={realm,place:model.placeName,date:t=>root.EVSPlay.date(s,t)},quiet=[],box=section(p,"Wars");
 for(const x of all){
  const title=x.sides.map(d=>realm(d.realms[0])+(d.realms.length>1?" and "+W.plural(d.realms.length-1,"other"):"")).join(" against ");
  if(!x.events.length&&!x.sides.some(d=>d.lost)){quiet.push(title);continue}
  const card=node("section",undefined,"command-card war-card"),table=node("table",undefined,"war-table"),head=node("tr");card.append(node("strong",title),node("p",(x.since?"Since "+names.date(x.since):"Since the campaign began")+" · "+W.plural(x.battles,"battle")+" · "+W.plural(x.captures,"settlement")+" taken","subtle"));
  for(const h of ["Side","Soldiers lost","Under arms","Land"])head.append(node("th",h));table.append(head);
  for(const d of x.sides){const tr=node("tr"),who=node("td");for(const f of d.realms)who.append(button(realm(f),()=>{choose({type:"faction",id:f});openInspector()},"chip"));append(tr,who,node("td",M.fmt(d.lost)),node("td",M.fmt(d.arms)),node("td",W.landText(d)));table.append(tr)}
  card.append(table);for(const e of x.events)card.append(button(W.eventText(e,names),()=>{choose({type:"hex",id:e.hex});map.jump(e.hex)},"war-event"));box.append(card);
 }
 if(!all.length)box.append(node("p","Nobody is at war.","empty"));
 if(quiet.length)box.append(node("p",(quiet.length===all.length?"At war, no fighting yet: ":"Also at war, no fighting yet: ")+quiet.join("; ")+".","subtle"));
 // Only what has been confirmed is told, never an order still being looked at.
 if(root.EVSChronicle)box.append(button("Read the chronicle",()=>root.EVSChronicle.open(root.EVSChronicle.tell(w.state,names)),"open-chronicle"));
 if(root.EVSEnding)for(const x of root.EVSEnding.shown(w))box.append(button(root.EVSEnding.title(w.state,x.kind),()=>root.EVSEnding.open(w,x,names),"open-ending"));
}
// An ending of the war that has come about is shown once, over the campaign; what was decided stays in the save.
function tellEnding(){
 const X=root.EVSEnding,x=w&&w.actor===null&&!trial?X?.due(w):null;if(!x)return false;w=X.mark(w,x);
 X.open(w,x,{realm:f=>M.shortName[f]??f,place:model.placeName,date:t=>root.EVSPlay.date(w.state,t)});return true;
}
function details(){
 const p=clear(el("details")),title=el("detail-title");
 if(!model){title.textContent="Campaign overview";desc(p,"Start a new campaign or import an existing save.");return}
 const s=model.s,x=M.selected(model,selection);
 if(!x){title.textContent="Campaign overview";
  const ready=[...model.factionIndex.values()].reduce((n,f)=>n+f.ready,0),reserve=[...model.factionIndex.values()].reduce((n,f)=>n+f.inactive,0);
  warOverview(p,s);
  const more=disclosure(p,"Campaign totals");kv(more,[["Soldiers ready",M.fmt(ready)],["Soldiers not called up",M.fmt(reserve)],["Armies",M.fmt(s.groups.length)],["Settlements",M.fmt(s.sites.length)],["Food produced",M.fmt(s.food.produced)],["Food consumed",M.fmt(s.food.consumed)],["Campaign day",M.fmt(s.day)],["Orders given",M.fmt(s.events.length)],["Map hexes",M.fmt(s.hexes.length)]]);
  const a=section(p,"Strongest realms");a.className="section-list";for(const f of [...model.factionIndex.values()].filter(f=>f.ready||f.inactive).sort((a,b)=>b.ready-a.ready))row(a,f.name,M.fmt(f.ready)+" ready",{type:"faction",id:f.name});return
 }
 if(selection.type==="hex"){
  title.textContent="Hex "+x.id;owner(p,x.owner);metrics(p,[["Terrain",x.terrain],["Movement cost",s.rules.terrainCost[x.terrain]??"Blocked"]]);
  kv(p,[["Relations with "+reference,model.relation(reference,x.owner)],["Hostile contact",model.contacts.has(x.id)?"Yes":"No"],["Opening control",model.openingOwners.get(x.id)??"Unassigned"],["Control changed",model.changed.has(x.id)?"Yes":"No"]]);const evidence=disclosure(p,"Geography & source evidence");kv(evidence,[["Axial coordinates",x.id],["Source hex",x.sourceId??(x.sourceColumn===undefined?"Extension":x.sourceColumn+", "+x.sourceRow)],["Starting territorial affiliation",x.claim??"Unassigned"],["Archived owner / controller",(x.archiveOwner??"Unassigned")+" / "+(x.archiveController??"Unassigned")],["Claim status",x.claimStatus??"—"],["Alternate claim",x.alternateClaim??"—"],["Mountain grade",x.mountainGrade??"—"]]);
  if(marchAccess){const z=root.EVSOrders.accessDiagnostic(s,marchAccess);if(z.imp(x)||z.denied(x))p.append(node("p",z.imp(x)?"Impassable land or water: "+x.terrain:"Military passage denied to "+marchAccess+" by "+x.owner+". Negotiate passage before marching.","notice"))}
  if(x.evidence||x.adjudication)evidence.append(node("p",[x.evidence,x.adjudication].filter(Boolean).join(" · "),"notice"));
  detailLocation(p,x);neighbors(p,x);return
 }
 if(selection.type==="army"){
  title.textContent=model.armyName(x.id);p.append(node("p",x.id,"subtle"));owner(p,x.owner);quickOrders(p,selection,x);const a=model.tally("group:"+x.id);
  const back=root.EVSPlay?.recovering?.(w,"group:"+x.id);if(back&&back.wounded+back.regrouping)p.append(node("p",[[back.regrouping,"scattered or recovering"],[back.wounded,"wounded"]].filter(z=>z[0]).map(([n,k])=>M.fmt(n)+" "+k).join(" and ")+(root.EVSLogistics.recovery(w).auto?". They return by themselves while the army is fed.":". They return only by order: Advanced, Management, Recovery & custody."),"subtle"));
  const left=Math.max(0,s.rules.movement-(x.spent??0));metrics(p,[["Ready personnel",M.fmt(a.readyPersonnel)],["Movement remaining",left+" MP"],["Supply",(({ok:"Fed",low:"Running low",out:"Short",none:"No demand",unknown:"Unknown"})[model.armySupply?.(x.id)?.level])??(a.dailyDemand?Math.floor(x.stock/a.dailyDemand)+" days":"No demand")],["Total personnel",M.fmt(a.personnel)]]);meter(p,"Monthly movement",left,s.rules.movement,left+" / "+s.rules.movement+" MP");
  row(p,"Location · "+x.hex,model.hexes.get(x.hex)?.terrain??"",{type:"hex",id:x.hex});
  kv(p,[["Movement spent",x.spent+" / "+s.rules.movement],["March days",x.marchDays??0],["Creatures aboard",M.fmt(a.creatures)],["Hardware aboard",M.fmt(a.hardware)]]);
  groupSupply(p,x,a);lots(p,a);return
 }
 if(selection.type==="site"){
  title.textContent=x.name??x.id;owner(p,x.owner);quickOrders(p,selection,x);const a=model.tally("site:"+x.id);
  metrics(p,[["Monthly production",M.fmt(x.production)],["Stock",M.fmt(x.stock)],...(kept=>kept?[["Kept for the garrison",M.fmt(Math.min(kept,x.stock))]]:[])(E.context().S.garrisonFood(s,x)),["Recruitment remaining",M.fmt(x.recruitCap-x.recruited)],["Inactive local assets",M.fmt(a.inactive)]]);meter(p,"Recruitment remaining",x.recruitCap-x.recruited,x.recruitCap,M.fmt(x.recruitCap-x.recruited)+" / "+M.fmt(x.recruitCap));
  row(p,"Location · "+x.hex,model.hexes.get(x.hex)?.terrain??"",{type:"hex",id:x.hex});
  kv(p,[["Fort level",x.fort],["Site ID",x.id],["Opening control",model.openingSites.has(x.id)?model.openingSites.get(x.id)??"Unassigned":"New site"],["Recruitment this month",M.fmt(x.recruited)+" / "+M.fmt(x.recruitCap)],["Ready personnel at site",M.fmt(a.readyPersonnel)],["Release turn",s.genesis.releaseTurn?.[x.owner]??"No restriction"]]);
  const pk=root.EVSPlay?.reserves?root.EVSPlay.reserves(w).filter(r=>r.site===x.id):[];if(pk.length){const r=section(p,"Reserve packages ("+pk.length+")");for(const z of pk)desc(r,z.id+": "+M.fmt(z.personnel)+" personnel, "+M.fmt(z.creatures)+" animals, "+M.fmt(z.hardware)+" equipment. "+(z.canRecall?"Ready to recall (60-day carry "+M.fmt(z.needSP)+" SP).":"Not yet: "+z.blockers.join("; ")+"."))}
  groupSupply(p,x,a);if(x.evidence)p.append(node("p",x.evidence,"notice"));lots(p,a);return
 }
 title.textContent=x.name;metrics(p,[["Controlled hexes",M.fmt(x.hexes)],["Settlements",x.sites.length],["Armies",x.groups.length],["Ready personnel",M.fmt(x.ready)],["Inactive personnel",M.fmt(x.inactive)]]);
 const rel=model.relation(reference,x.name),access=model.permissions.get(JSON.stringify([reference,x.name]));kv(p,[["Relations with "+reference,rel],["Explicit transit permission",access?.transit?"Yes":"None recorded"],["Explicit supply permission",access?.supply?"Yes":"None recorded"]]);
 const D=E.module("./diplomacy.cjs"),profile=D.profile(x.name),standing=D.standing(s,x.name),v=D.view(s);kv(p,[["Disposition",profile.alignment],["Goodwill",D.attitudes[v.attitude(reference,x.name)+2]+" ("+v.attitude(reference,x.name)+")"],["Political standing",standing.status],["Opening sites retained",standing.retained+"/"+standing.home]]);desc(p,"Objective: "+profile.ambition);desc(p,"Grievance: "+profile.grievance);desc(p,"Goodwill and actual allegiance differ. Explicit supply and transit rights are not the full movement legality rule.");
 const a=section(p,"Settlements");for(const d of x.sites)row(a,model.siteName(d),d.hex,{type:"site",id:d.id});if(!x.sites.length)desc(a,"None controlled.");
 const b=section(p,"Armies");for(const g of x.groups)row(b,model.armyName(g.id),M.fmt(model.tally("group:"+g.id).readyPersonnel)+" ready",{type:"army",id:g.id});if(!x.groups.length)desc(b,"None controlled.");
 const c=section(p,"Recorded relations");for(const r of s.relations.filter(r=>r.a===x.name||r.b===x.name)){const other=r.a===x.name?r.b:r.a;row(c,other,r.kind,{type:"faction",id:other})}if(!c.children.length)desc(c,"No explicit relationships; neutral by default.")
}
function legends(){
 const p=clear(el("legend")),key=(name,color)=>{let a=node("span",undefined,"key"),s=node("span",undefined,"swatch");s.style.background=color;append(a,s,node("span",name));p.append(a)};
 if(mode==="political"){key("Water",M.terrain.water);key("Unassigned",M.factionColor(null));key("Unresolved terrain",M.terrain.review);key("Changed control outline","#fff1a4");if(model){const names=model.restored?new Set([...model.hexes.values()].map(h=>model.changed.has(h.id)?h.owner:h.claim??h.archiveOwner??h.owner).filter(Boolean)):new Set(model.owners.keys());for(const name of [...names].sort())key(name,M.factionColor(name));if(model.restored)p.append(node("span","Hatching: disputed affiliation · opening map shows archived claims; changed control outlined; inspect hex for controller."))}}
 else if(mode==="diplomatic"){key("Water",M.terrain.water);key("Unresolved terrain",M.terrain.review);for(const [name,color] of Object.entries(M.dip))key(name,color);p.append(node("span","Relations of "+reference+" (choose under Speaking for, on the Diplomacy tab) · actual war/alliance takes precedence; friendly/unfriendly indicate goodwill while politically neutral."))}
 else if(mode==="logistics"){p.append(node("span","Zoomed in, larger squares are depots with more monthly production."));key("Depot a fifth full or more","#78bf98");key("Depot less than a fifth full","#e8ba63");key("Depot short of food","#e17460");key("No capacity","#b4b6b3");key("Recorded freight flow","#80d3ed");key("Freight edge at capacity","#ff8f79");key("Road","#d4bf93");key("Blocked edge","#e4877a")}
 else if(mode==="military"){p.append(node("span","Circle size represents ready personnel; colour identifies first army’s faction. Stack count is shown."));key("Settlement","#e7d6ad");key("Contact","#ff8f79")}
 else if(mode==="economic"){key("Production marker","#e4bb6b");p.append(node("span","Larger squares indicate higher recorded monthly production. Values are abstract food units."))}
 key("Army ring: fed",M.SUPPLY_COLORS.ok);key("Running low",M.SUPPLY_COLORS.low);key("Short at month end",M.SUPPLY_COLORS.out);key("Forecast unavailable",M.SUPPLY_COLORS.unknown);key("! hostile contact",'#e0453a');key("! battle reserved",'#ffc95e');
 if(["terrain","military","economic","logistics"].includes(mode))for(const [name,color] of Object.entries(M.terrain).filter(([n])=>n!=="outside"))key(name==="review"?"Unresolved":name,color);
}
function alerts(){
 const p=clear(el("alerts"));let n=0;
 if(model){const s=model.s,theirs=suggesting(),short=f=>M.shortName[f]??f,food=n=>M.fmt(n)+" food missing",at=h=>model.placeName(h);
  // Playing a side: other sides' hungry armies are their own business. With every side in one hand, all are listed.
  const mine=o=>!theirs(o)||s.groups.every(g=>theirs(g.owner));
  for(const h of model.contacts){if(s.engagements.some(b=>b.status==="reserved"&&b.hex===h))continue;row(p,"Armies facing each other at "+at(h),"Decide on the battle desk",{type:"hex",id:h},true);n++}for(const b of s.engagements.filter(b=>b.status==="reserved")){p.append(button("Battle waiting for its result at "+at(b.hex),()=>{choose({type:"hex",id:b.hex});setWorkspace("battles");if(!trial&&!busy&&w?.actor===null)battles.open(b.id)},"row-link"));n++}
  for(const z of s.sieges.filter(z=>z.status==="active")){row(p,short(z.attacker)+M.verb(z.attacker," besieges "," besiege ")+at(s.sites.find(d=>d.id===z.site)?.hex),"",{type:"site",id:z.site},true);n++}
  // Several hungry armies of one people share a line, which leads to the Supply panel; one alone leads to that army.
  const starved=g=>g.shortage>0||g.lastSupply?.deficit>0,hungry=(gs,text,gap)=>{const by=new Map();for(const g of gs)by.set(g.owner,[...(by.get(g.owner)??[]),g]);
   for(const xs of by.values()){const name=root.EVSReport?.group(xs.map(g=>model.armyName(g.id)))??xs.map(g=>g.id).join(", "),missing=food(xs.reduce((n,g)=>n+gap(g),0));if(xs.length>1)p.append(button(name+text+": "+missing,()=>setWorkspace("command","logistics"),"row-link"));else row(p,name+text,missing,{type:"army",id:xs[0].id},true);n++}};
  const seeking=root.EVSPlay?.toFood(w)??new Set();hungry(s.groups.filter(g=>mine(g.owner)&&starved(g)&&!seeking.has(g.id))," went hungry last month",g=>g.lastSupply?.deficit??g.shortage);
  hungry(s.groups.filter(g=>mine(g.owner)&&!starved(g)&&!seeking.has(g.id)&&model.armySupply?.(g.id)?.level==="out")," will run out of food this month",g=>model.armySupply(g.id).gap);
  for(const d of s.sites.filter(d=>mine(d.owner)&&d.lastSupply?.deficit>0)){row(p,model.siteName(d)+" went hungry last month",food(d.lastSupply.deficit),{type:"site",id:d.id},true);n++}
  for(const [f,t] of Object.entries(s.genesis.releaseTurn??{}))if(t===s.turn&&mine(f)){row(p,short(f)+" can now raise troops","",{type:"faction",id:f},true);n++}
 }
 if(!n)desc(p,model?"Nothing needs attention: no battles, sieges or hungry armies.":"No campaign loaded.");el("alert-count").textContent=String(n);el("alerts-toggle").classList.toggle("has-alerts",n>0)
}
function search(){
 const p=clear(el("results")),q=el("search").value;if(!model||!q.trim())return;
 const r=M.search(model,q);for(const x of r){const b=button("",()=>{if(commands.picking()&&location(x)){commands.setDestination(location(x));el("search").value="";clear(p);return}choose(x);if(pane==="records"||pane==="alerts")openInspector();el("search").value="";clear(p)},"row-link");append(b,node("span",x.name),node("span",x.type+" · "+x.detail));p.append(b)}if(!r.length)desc(p,"No matches.")
}
function options(){
 const a=el("actor"),s=active()?.state;clear(a);
 let o=node("option","Referee (all factions)");o.value="";a.append(o);
 if(s)for(const f of s.factions){let n=node("option",f);n.value=f;a.append(n)}
 if(s&&!s.factions.includes(reference))reference=s.factions[0]??"";
 a.value=active()?.actor??""
}
// When the preview starts a war, the tray asks which allies of the faction attacked join it. Each one ticked adds an
// ordinary relation order to the same preview, so one commit approves it all and one Undo takes it all back.
let calls=null;
function askAllies(){
 const box=el("ally-calls");if(calls&&calls.trial!==trial){calls=null;clear(box)}
 if(!calls&&trial&&w.actor===null){const rows=root.EVSDiplomacy.allyCalls(w.state,trial.state);if(rows.length){calls={base:trial,trial,text:el("order-summary").textContent,rows,joined:new Set(),boxes:[]};drawAllies(box)}}
 box.hidden=!calls;if(calls)calls.boxes.forEach((c,i)=>{c.checked=calls.joined.has(calls.rows[i]);c.disabled=busy})
}
function drawAllies(box){
 const realm=f=>M.realm(f);clear(box);const {rows}=calls,s=trial.state,join=(list,on)=>{const now=calls,before=new Set(now.joined);for(const r of list)now.joined[on?"add":"delete"](r);
  perform(()=>{try{const picked=now.rows.filter(r=>now.joined.has(r));trial=picked.reduce((cur,r)=>E.order(cur,root.EVSDiplomacy.allyJoins(r)),now.base);now.trial=trial;el("order-summary").textContent=now.text+(picked.length?"\n\n"+picked.map(r=>realm(r.ally)+M.verb(r.ally," joins"," join")+" the war against "+realm(r.attacker)+".").join("\n"):"")}catch(e){now.joined=before;throw e}})};
 for(const attacker of new Set(rows.map(r=>r.attacker))){
  const mine=rows.filter(r=>r.attacker===attacker),targets=[...new Set(mine.flatMap(r=>r.targets))].map(realm),group=node("fieldset"),list=node("div");
  group.append(node("legend",(mine.length===1?"Does "+targets.join(" and ")+"'s ally join":"Which allies of "+targets.join(" and ")+" join")+" the war against "+realm(attacker)+"?"));
  for(const r of mine){
   const c=node("input"),l=node("label",undefined,"command-check"),notes=[r.alsoAllied?"also allied with "+realm(attacker)+", which would end":r.goodwill?"goodwill to "+realm(attacker)+" "+(r.goodwill>0?"+":"")+r.goodwill:"",r.releaseTurn?"arrives "+date(E.context().S.calendar({...s,turn:r.releaseTurn})):""].filter(Boolean);
   c.type="checkbox";c.addEventListener("change",()=>join([r],c.checked));calls.boxes[rows.indexOf(r)]=c;l.append(c,node("span",realm(r.ally)+(notes.length?" ("+notes.join("; ")+")":"")));list.append(l)
  }
  if(mine.length>1)list.append(button("All of them join",()=>join(mine,true)));
  group.append(list);box.append(group)
 }
 box.append(node("p","Allies you leave unticked stay out."+(trial.command!==w.command?" The arrival forecast below doesn't count allies who join.":""),"subtle"))
}
function controls(){
 askAllies();controlField();
 const has=!!w;for(const id of ["save","actor","search","overview","zoom-in","zoom-out","fit"])el(id).disabled=!has||busy;el("overview").hidden=!selection;
 if(el("preview-budget"))el("preview-budget").disabled=!has||!!trial||busy||w.actor!==null;el("actor").disabled=!has||!!trial||busy;el("advance").disabled=!has||!!trial||busy||w.actor!==null;
 el("advance").title=has&&w.actor!==null?"Set Control to Referee to continue the campaign":"Carry out the orders, month by month, until something needs you";
 {const b=el("order-preview");if(b)b.textContent=confirmOrders()?"Check order":"Give order"}el("confirm").textContent=trial&&onward?"Confirm and continue":"Confirm";el("undo").disabled=!has||!history.length||!!trial||busy||(w.actor!==null&&history.at(-1).w.actor!==w.actor);el("undo").title=history.length?"Undo: "+history.at(-1).label:"Nothing to undo";el("confirm").disabled=!trial||busy;el("cancel").disabled=!trial||busy;const k=trial?.state.events.at(-1)?.kind;if(trial)report=null;el("preview-tray").hidden=!trial&&!report;el("preview-tray").setAttribute("data-kind",trial?"plan":report?.kind??"");el("order-summary").hidden=!trial&&!report;el("confirm").hidden=el("cancel").hidden=!trial;el("report-close").hidden=!!trial||!report;el("preview-note").textContent=trial?"Nothing has happened yet":report?.changed===false?"Nothing has changed yet":"Undo takes it back";if(report)el("order-summary").textContent=report.text;showLog();el("preview-title").textContent=!trial&&report?report.title:trial&&trial.state.events.length===w.state.events.length?"Check the order":k==="end-month"?"Check the month":k==="diplomacy"?"Check the agreement":k==="battle"||k==="settle"||k==="cancel-battle"?"Check the battle":"Check the order";
 el("locate").disabled=!has||!selection||!location(selection)||busy;
 sessionControls();el("start").disabled=busy||!!trial;el("load").disabled=busy;el("use-selection").disabled=!has||!selection||!!trial||busy;orders.update(w,selection,!!trial||busy);diplomacy.update(w,active(),selection,!!trial||busy);battles.update(w,!!trial||busy);management.update(w,trial,!!trial||busy);if(pane==="command"){commands.update(w,!!trial||busy);suggest?.update(w,!!trial||busy)}if(pane==="intel"&&intel)intel.update(active(),!!trial||busy,!!trial);if(pane==="logistics")logistics.update(w,!!trial||busy);for(const b of el("modes").children)b.disabled=!has||busy;hintNow()
}
function refresh(reset=false){
 const a=active();if(!a){controls();return}
 if(!model||model.s!==a.state){model=M.make(a,E.context().S);map.setModel(model,reset)}
 if(selection&&!M.selected(model,selection))selection=null;
 if(a.actor!==null)reference=a.actor;
 options();map.setMode(mode,reference);map.setSelection(selection);el("mode-title").textContent=M.labels[mode];
 el("names-year").placeholder=M.inWords(M.yearOf(a.state));headline(E.module("./starts.cjs").of(a.state));el("date").textContent=(trial?"PLAN · ":"")+date(model.calendar);
 el("date").classList.toggle("preview",!!trial);el("warning").textContent=(trial?"This plan is not confirmed yet. Export save still saves the campaign without it. ":"")+(model?.restored?"Borders of the "+(E.module("./starts.cjs").of(a.state)?.age??"time")+" are our best estimate.":"This save keeps the older map it was started on.");
 details();legends();alerts();search();renderContext();controls()
}
function perform(fn,reset=false){try{fn();refresh(reset)}catch(e){msg("Error: "+e.message);controls()}}
// The war's own words, and the openings a new campaign can take: the newest of each war, then the older ones.
function headline(start){if(!start)return;el("war-title").textContent=start.title;el("war-age").textContent=start.age;if(root.document)root.document.title="EVS — "+start.title;if(el("war-intro"))el("war-intro").textContent=start.intro;if(el("war-note")){el("war-note").textContent=start.early??"";el("war-note").hidden=!start.early}}
{const box=clear(el("opening-choice")),{offered}=E.module("./starts.cjs"),old=node("optgroup"),add=(to,o,text)=>{const x=node("option",text);x.value=o.id;to.append(x)},several=offered().length>1;old.label="Older openings";
 for(const x of offered()){const [first,...rest]=x.openings;add(box,first,(several?x.title+(x.early?" (early version)":"")+": ":"")+first.label);for(const o of rest)add(old,o,o.label)}if(old.children.length)box.append(old);box.value=offered()[0].openings[0].id;headline(offered()[0]);
 // Before a campaign is open, the overview tells of the war that is chosen.
 const chosen=()=>E.module("./starts.cjs").STARTS.find(x=>x.openings.some(o=>o.id===box.value)),wars=el("war-choice"),marks=[];
 const show=()=>{for(const [b,x] of marks)b.setAttribute("aria-pressed",String(x===chosen()))};
 if(wars&&several){for(const x of offered()){const b=button(x.title+", "+(x.era??"S.A.")+" "+x.year,()=>{box.value=x.openings[0].id;headline(x);show()});marks.push([b,x]);wars.append(b)}wars.hidden=false;show()}
 box.addEventListener("change",()=>{if(!w){headline(chosen());show()}})}
// The year whose names the map shows: the campaign's own unless another is typed; the choice is kept in this browser.
{const box=el("names-year"),KEY="evs-names-year",keep=x=>{try{x?globalThis.localStorage?.setItem(KEY,x):globalThis.localStorage?.removeItem(KEY)}catch{}};let was="";
 try{was=globalThis.localStorage?.getItem(KEY)??(globalThis.localStorage?.getItem("evs-later-names")==="1"?"T.A. 3018":"");globalThis.localStorage?.removeItem("evs-later-names")}catch{}
 const set=text=>{const year=M.readYear(text);was=year===null?"":M.inWords(year);box.value=was;keep(was);M.namesOf(year)};set(was);
 box.addEventListener("change",()=>{const text=box.value;if(text.trim()&&M.readYear(text)===null){box.value=was;msg("Write a year such as S.A. 3429 or T.A. 3018. An empty box shows the names of the campaign's own year.");return}set(text);model=null;refresh();if(w)msg(was?"The map shows the names of "+was+". Borders and towns stay those of the campaign.":"The map shows the names of the campaign's own year.")})}
for(const [m,label] of VIEWS){let b=button(label,()=>selectMapMode(m));b.setAttribute("aria-pressed",String(m===mode));el("modes").append(b)}mapViews();
for(const key of Object.keys(workspaces))el("ws-"+key).addEventListener("click",()=>setWorkspace(key));
el("ws-advanced").addEventListener("click",()=>{const on=!advanced;if(!on&&ADVANCED.includes(workspace))setWorkspace("command","command");showAdvanced(on);controls()});showAdvanced(advanced);
for(const key of Object.keys(panes))el("pane-"+key).addEventListener("click",()=>setPane(key));
root.document?.addEventListener?.("keydown",e=>{if(e.key==="Escape")commands.cancelPick()});
el("map-toggle").addEventListener("click",()=>{mapHidden=!mapHidden;dockHidden=false;shell()});
el("dock-toggle").addEventListener("click",()=>{dockHidden=!dockHidden;mapHidden=false;shell()});
el("dock-width").addEventListener("input",()=>el("layout").style.setProperty?.("--dock-width",Math.max(32,Math.min(62,Number(el("dock-width").value)||41))+"%"));
el("alerts-toggle").addEventListener("click",()=>setPane("alerts"));
shell();
el("actor").addEventListener("change",()=>perform(()=>{w=E.context().C.select(w,el("actor").value||null);msg(w.actor?"Controlling "+w.actor:"You now run every side.")}));
el("search").addEventListener("input",search);el("search").addEventListener("keydown",e=>{if(e.key==="Enter"&&el("results").firstElementChild?.tagName==="BUTTON")el("results").firstElementChild.click()});
el("use-selection").addEventListener("click",()=>orders.use(selection));
el("overview").addEventListener("click",()=>{selection=null;map.setSelection(null);details();renderContext();controls()});
el("zoom-in").addEventListener("click",()=>map.zoom(1.4));el("zoom-out").addEventListener("click",()=>map.zoom(1/1.4));el("fit").addEventListener("click",()=>map.reset());el("locate").addEventListener("click",()=>map.jump(location(selection)));
el("start").addEventListener("click",()=>perform(()=>{if((w||savedCampaign)&&!root.confirm(root.EVSAutosave?"Start a new campaign? Your present one is kept: Advanced, Management, Restore previous campaign.":"Replace this campaign? Export your save first if needed."))return;let candidate=E.open();const trains=el("trains-choice")?.checked&&candidate.state.phase==="orders";if(trains&&root.EVSLogistics)candidate=root.EVSLogistics.configure(candidate,{enabled:true,build:true});if(trains)candidate=E.order(candidate,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,evidence:"Owner baseline 2026-12-20: 100 km direct overland supply, 10% of cargo eaten per 100 km (Erdkamp 1998; Roth 1999); 2026-12-21: depot freight uses the same train haulage, no flat edge cap; 2026-12-22 gameplay parameter: trains may cross enemy land no enemy army or fortress guards",reason:"New campaign: supply trains on"});if(candidate.state.military&&candidate.state.phase==="orders")candidate=E.order(candidate,{kind:"captured-output",policy:"captured-output-2026-12-22",permille:500,evidence:"Owner decision 2026-12-22: captured settlements feed their new owner at half output (gameplay judgement)",reason:"New campaign: captured settlements give half"});if(candidate.state.phase==="orders")candidate=E.order(candidate,{kind:"forward-depots",policy:"forward-depots-2026-12-23",enabled:true,evidence:"Owner idea 2026-12-23: supply depots may be built on enemy land and can be captured or burnt (gameplay rule)",reason:"New campaign: depots on enemy land"});if(candidate.state.phase==="orders")candidate=E.order(candidate,{kind:"peace-terms",policy:"good-and-evil-2026-12-24",enabled:true,evidence:"Owner decision 2026-12-24: Good and Evil never negotiate, but Men may submit; Sauron's side may attack peoples who take no side (gameplay rule)",reason:"New campaign: Good and Evil never negotiate"});if(candidate.state.phase==="orders")candidate=E.order(candidate,{kind:"garrison-food",policy:"garrison-food-2026-12-28",enabled:true,evidence:"Owner decision 2026-12-28: a fortress keeps part of its food for its garrison: a quarter of the room, a year's food for a quarter of its first troops (Tacitus, Agricola 22; Diodorus 17.17; Livy 21.21-23)",reason:"New campaign: food kept for garrisons"});if(candidate.state.phase==="orders")candidate=E.order(candidate,{kind:"hunger-losses",policy:"hunger-losses-2026-12-28",enabled:true,permille:120,gone:500,evidence:"Owner decision 2026-12-29: an army in the field without food loses 12% of its fit soldiers a month, half of them for good (Lee 1865, Freeman; Massena 1810, Oman; Antony 36 BC, Plutarch; the half is a gameplay choice)",reason:"New campaign: losses to hunger"});if(root.EVSPlay&&candidate.state.phase==="orders")for(const x of [{...root.EVSPlay.riverOrder(candidate),evidence:"Owner decision 2026-12-30: crossing the Anduin, Lune, Gwathló or Isen away from towns and fords takes a week (Alexander at the Oxus, Hannibal at the Rhône, Henry II at the Oder, Caesar at the Rhine: 5 to 10 days)",reason:"New campaign: great rivers slow armies"},{kind:"winter",policy:"winter-2026-12-28",enabled:true,evidence:"Owner decision 2026-12-30: 20 marching days a month from December to February (Sherman 1865; Napoleon in Poland 1806; 20 is a gameplay choice)",reason:"New campaign: winter slows armies"},{kind:"camp-sickness",policy:"camp-sickness-2026-12-28",enabled:true,evidence:"Owner decision 2026-12-30: a tenth of a crowded camp falls ill each month, a tenth of those die (Harfleur 1415; Union army 1861-62; the deaths are a gameplay choice)",reason:"New campaign: sickness in crowded camps"},{kind:"supply-raids",policy:"supply-raids-2026-12-30",enabled:true,floor:50,perMan:400,evidence:"Owner decision 2027-01-01: raids on supply roads, from 50 men up, each stopping 400 rations a month (Mosby 1863-64: 1.3 to 2 recorded raids a month; Davydov 1812, Berryville 1864 and Domstadtl 1758: about a quarter of a wagonload a raider)",reason:"New campaign: raids on supplies"}])candidate=E.order(candidate,x);if(candidate.state.phase==="orders")candidate=E.order(candidate,{kind:"campaign-dice",seed:1+Math.floor(Math.random()*4294967295),evidence:"Drawn when the campaign was created",reason:"New campaign: its own dice"});replaceWorkspace(candidate);msg(date(E.context().S.calendar(candidate.state)).replace(" · "," ")+" campaign created"+(trains?" with supply trains.":"."))},true));
// Continue: carry out the orders under way, month after month, until something needs the referee. With no orders under
// way, one month passes. It takes effect at once and Undo takes the whole run back; "Preview Continue first" (Advanced)
// asks for a commit instead. It only ever carries out orders already approved, so it never declares war or grants passage.
function named(text){return text.replace(/[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+/g,id=>model?.groups.has(id)?model.armyName(id):id)}
// Factions that suggest their own orders look after themselves: only what they want to do next stops the campaign.
// So does a people whose fleet has not landed yet: what happens to its coast is news, not the player's loss.
function suggesting(){const on=new Set(root.EVSSuggest?.handed(w)??[]),s=w?.state;if(!on.size)return ()=>false;
 // A people that never had an army cannot be handed over, but nobody plays it either.
 const armed=new Set(s.groups.map(g=>g.owner));return f=>on.has(f)||!armed.has(f)||(s.genesis.releaseTurn?.[f]??0)>s.turn}
// Playing some sides with "Carry out their orders without asking": the other sides' new orders are approved as they
// come, month after month, until something needs the player. chain is the run so far; one Undo takes all of it back.
const askless=()=>{const G=root.EVSSuggest,on=new Set(G?.handed(w)??[]);return on.size>0&&w.state.groups.some(g=>!on.has(g.owner))&&root.EVSSuggestUI?.unasked?.()===true&&!el("preview-turns")?.checked};
// Battles between sides nobody plays can be settled on the way, when the player ticks it: big ones fought by the computer,
// small ones estimated.
const aside=x=>x.plain?"A beaten army fell back.":x.big?"The computer fought a battle.":"A small fight was estimated.";
function smallFight(r){
 if(!r.contact||el("preview-turns")?.checked)return null;const theirs=suggesting(),c=root.EVSPlay.contacts(r.next).find(c=>c.hex===r.contact.hex);
 if(!c)return null;
 // Where one side has nobody fit to fight there is nothing to choose, whoever plays it: that army falls back by itself.
 const ours=!r.next.state.groups.filter(g=>c.groups.includes(g.id)).every(g=>theirs(g.owner));return battles.unattended(r.next,c.hex,!ours&&root.EVSSuggestUI?.estimates?.()===true);
}
const REST_MS=1500,canRest=()=>typeof root.requestAnimationFrame==="function"&&typeof root.setTimeout==="function";
const CHAIN_MONTHS=12,CHAIN_STEPS=40,IDLE_MONTHS=3;
// With nothing of the player's own under way the war still goes on, so the pause comes after a season, not a year.
const span=()=>{if(!askless())return CHAIN_MONTHS;const theirs=suggesting(),ops=root.EVSCommand.data(w).operations;return ops.some(o=>!o.paused&&o.members.some(m=>!theirs(m.owner))&&root.EVSPlay.status(w,o)?.rows.some(x=>!x.arrived))?CHAIN_MONTHS:IDLE_MONTHS};
// near: after a battle on the way only those it concerns think again at once; the others do so at the month's end.
// A proposal left without an answer stays on the Campaign tab. It stops the campaign again only after a year.
let heard=new Map();const HEARD_MONTHS=12,hear=(keys,turn)=>{for(const k of keys)if(!known(k,turn))heard.set(k,turn)},known=(k,turn)=>heard.has(k)&&turn>=heard.get(k)&&turn-heard.get(k)<HEARD_MONTHS;
function theirOrders(at,near=null){const G=root.EVSSuggest,on=new Set(G.handed(at)),names={army:model.armyName,place:model.placeName},all=G.list(at,names,near?{of:G.handed(at).filter(f=>near.has(f))}:{}),forYou=all.filter(x=>x.kind==="talk"&&!on.has(x.b));return {names,rows:all.filter(x=>!forYou.includes(x)),open:forYou,forYou:forYou.map(x=>x.faction+"|"+x.key)}}
// Whom a battle concerns: those who fought it, and everyone with an army within some days' march.
const NEWS_HEXES=20;
const concerned=(at,hex,ids)=>new Set(at.state.groups.filter(g=>ids.includes(g.id)||root.EVSCommand.distance(g.hex,hex)<=NEWS_HEXES).map(g=>g.owner));
// Settlements of the sides played by hand that the others' new orders have just taken: the campaign stops to say so.
const lostTowns=(a,b,theirs)=>{const now=new Map(b.sites.map(d=>[d.id,d.owner]));return a.sites.filter(d=>d.owner&&!theirs(d.owner)&&now.get(d.id)!==d.owner).map(d=>d.id)};
// Wars the others' new orders have just brought to a side played by hand: that too is told at once, before anyone marches.
const newWars=(a,b,theirs)=>{const at=(s,x,y)=>s.relations.some(r=>r.kind==="hostile"&&(r.a===x&&r.b===y||r.a===y&&r.b===x));return b.relations.filter(r=>r.kind==="hostile"&&!at(a,r.a,r.b)&&(!theirs(r.a)||!theirs(r.b))).map(r=>theirs(r.a)?[r.a,r.b]:[r.b,r.a])};
// A new enemy too far off to reach anyone for weeks, whose food was not being used, can wait for the next report.
const nearWar=s=>([foe,mine])=>s.permissions.some(p=>p.actor===mine&&p.owner===foe&&p.supply)||[...s.sites,...s.groups].some(x=>x.owner===foe&&x.hex&&[...s.sites,...s.groups].some(y=>y.owner===mine&&y.hex&&root.EVSCommand.distance(x.hex,y.hex)<=NEWS_HEXES));
// What stops the campaign at a month's end: an ending of the war, or something new the other sides want to do.
// Orders that nobody has marched on for a season count as none: the army waits for something that may never come.
function standing(from){
 const theirs=suggesting();return (cur,met=null)=>{const s=cur.state;if(met||s.turn-from<IDLE_MONTHS)return null;let months=0;
  for(let i=s.events.length-1;i>=0&&months<=IDLE_MONTHS;i--){const e=s.events[i];if(e.kind==="end-month"){if(++months>IDLE_MONTHS)break}else if(e.kind==="march"&&!theirs(s.groups.find(g=>g.id===e.group)?.owner))return null}
  return {kind:"limit",still:IDLE_MONTHS,text:"None of your armies has marched for "+IDLE_MONTHS+" months."}};
}
function watching(at,from=null,left=null){const all=[root.EVSEnding?.watcher(at),root.EVSSuggest?.watcher(at,{army:model.armyName,place:model.placeName},left),from===null?null:standing(from)].filter(Boolean);return all.length?(cur,met)=>{for(const f of all){const e=f(cur,met);if(e)return e}return null}:null}
// The suggestions the player asked for have nothing new for the player's own side.
const content=at=>{const own=suggest?.advised()??[];return own.length>0&&!root.EVSSuggest.list(at,{army:model.armyName,place:model.placeName},{of:own}).some(x=>x.kind!=="hold")};
// The armies the player was last told are running short, this month: pressing Continue again goes on with them.
let warned={turn:-1,ids:new Set()};
function continueCampaign(chain=null){perform(()=>{
 if(!w||trial||busy)throw Error("Confirm or cancel the plan below the map first.");
 const auto=askless(),began=w,first=chain?.from??w,longest=chain?.longest??span(),carry=chain?.carry??null;let asked=chain?.asked??[],left=null;
 if(auto&&!carry){const t=theirOrders(w,chain?.near);asked=chain?.near?[...new Set([...asked,...t.forYou])]:t.forYou;hear(t.forYou,w.state.turn);left=t.open;if(t.rows.length){const done=root.EVSSuggest.approveAll(w,t.names,t.rows);w=done.next;if(done.approved<t.rows.length)left=null}}
 const at=w;w=began;const P=root.EVSPlay,budget=Number(el("preview-budget")?.value)===1000?1000:120;const gone=lostTowns(began.state,at.state,suggesting()),foes=auto?newWars(began.state,at.state,suggesting()).filter(nearWar(at.state)):[];
 let stopFor=chain?.pause??null;let r=gone.length||foes.length?{next:at,months:0,commands:0,monthly:[],contact:null,from:P.date(at.state,at.state.turn),to:P.date(at.state,at.state.turn),event:gone.length?{kind:"loss",sites:gone,foes,text:"A settlement was lost."}:{kind:"war",foes,text:"A new war has begun."}}:P.run(at,{budget,maxMonths:el("advance-span")?.value==="1"?1:longest-(chain?.months??0),idleMonth:true,watchFood:true,told:id=>warned.turn===began.state.turn&&warned.ids.has(id),others:suggesting(),ignoreHome:askless(),settled:askless()?content:null,warned:warned.turn===began.state.turn,pause:chain?.pause??(stopFor=watching(at,auto?first.state.turn:null,left)),restAfter:canRest()?REST_MS:null,carry});
 if(chain)r={...r,from:chain.start,months:chain.months+r.months,monthly:[...chain.monthly,...r.monthly]};
 // Each estimated fight has its own step back: Undo returns to the two armies facing each other.
 const met=r.contact,settled=smallFight(r),caught=!!settled?.caught?.some(f=>!suggesting()(f)),steps=(chain?.steps??0)+(carry?0:1);let begun=!!chain;
 if(settled){if(!begun)remember("Continue");begun=true;const back=r.next;w=back;remember((settled.plain?"the last meeting at ":"the last battle at ")+(model.placeName(r.contact.hex)??r.contact.hex));history.at(-1).meets=r.contact.hex;w=began;r={...r,next:settled.next,contact:null,event:{kind:caught?"caught":"limit",text:aside(settled)}}}
 const fights=[...(chain?.fights??[]),...(settled?[settled.text]:[])];if(fights.length)r={...r,fights};
 let kind=r.event.kind;const changed=r.next!==first,going=(text,resting={})=>{if(!begun)remember("Continue");w=r.next;map.setRoute([],[]);refresh();const next={from:first,start:r.from,months:r.months,monthly:r.monthly,steps,longest,fights,...resting};working(text,()=>continueCampaign(next))};
 // A long run hands back now and then, so that the page can show the month it has come to.
 if(kind==="rest"){going("It is "+r.to+". The campaign goes on.",{carry:r.carry,pause:stopFor,asked});return}
 // The player hears at once of an army of theirs that was caught.
 if(settled&&!caught&&r.months<longest&&steps<CHAIN_STEPS&&el("advance-span")?.value!=="1"&&typeof root.setTimeout==="function"){going(aside(settled)+" The campaign goes on.",{pause:stopFor,asked,near:concerned(r.next,met.hex,met.groups)});return}
 if(auto&&kind==="suggestion"){const t=theirOrders(r.next);if(!t.forYou.some(k=>!asked.includes(k)&&!known(k,r.next.state.turn))){
  const still=standing(first.state.turn)(r.next);
  if(!still&&(t.rows.length||r.months>(chain?.months??0))&&r.months<longest&&steps<CHAIN_STEPS&&el("advance-span")?.value!=="1"&&typeof root.setTimeout==="function"){
   going("It is "+r.to+". Nothing needs you yet, so the campaign goes on.");return}
  // Their new orders go out by themselves with the next Continue.
  kind="limit";r={...r,event:still??{...r.event,kind}}}}
 // The pause after an idle season is there to think of something to do. While the suggestions the player asked for have nothing either, it is put off, up to a year.
 if(auto&&kind==="limit"&&!settled&&r.months>=IDLE_MONTHS&&r.months<CHAIN_MONTHS&&steps<CHAIN_STEPS&&el("advance-span")?.value!=="1"&&typeof root.setTimeout==="function"){
  if(content(r.next)){going("It is "+r.to+". There is nothing to suggest for your side yet, so the campaign goes on.",{longest:Math.max(longest,Math.min(CHAIN_MONTHS,r.months+1))});return}}
 if(kind==="shortage"){const t=r.next.state.turn;warned={turn:t,ids:new Set([...(warned.turn===t?warned.ids:[]),...r.event.ids])}}
 report=null;const show=()=>{if(kind==="suggestion"){selection=null;map.setSelection(null)}if(kind==="shortage")setWorkspace("command","logistics");else if(["siege","lastfood"].includes(kind))setWorkspace("battles","battle");else if(["spotted","decision","blocker","suggestion"].includes(kind))setWorkspace("command","command")};
 if(changed&&el("preview-turns")?.checked){trial=r.next;pendingContact=r.contact??null;{const log=P.runSummary(w,r);if(root.EVSReport)tray(root.EVSReport.run(w,r,model),named(log));else tray(log)}show();msg("Check what happens, then confirm or cancel.");return}
 const log=named(P.runSummary(first,r,{done:true})),text=root.EVSReport?root.EVSReport.run(first,r,model):log;
 if(changed){el("dock-content").scrollTop=0;if(!begun)remember("Continue ("+r.from+(r.months?" to "+r.to:"")+")");w=r.next;map.setRoute([],[]);if(selection?.type==="hex")selection=null;refresh()}
 if(r.contact){openContact(r.contact);if(!changed)return}else show();
 if(changed&&kind==="arrival"&&selection?.type==="army")map.jump(location(selection)); // follow the army that was being ordered
 if(changed||kind!=="shortage")report={changed,kind,title:({contact:"The armies have met",spotted:"Enemy spotted",arrival:"Arrived",shortage:"Food is running out",decision:"A decision is needed",blocker:"Held up",suggestion:/Your answer is/.test(text)?"A proposal for you":"New suggested orders",siege:"A garrison gives in",lastfood:"Food is running out",landing:"A fleet from overseas",loss:"A settlement is lost",war:"A new enemy",caught:"An army was caught",townless:"A people without towns",ending:"The war has run its course"})[kind]??"What happened",text,log:root.EVSReport?log+(r.fights?.length?"\n\nBattles settled on the way\n"+r.fights.join("\n"):""):""};
 const fought=(r.fights??[]).filter(x=>!/had nobody fit to fight/.test(x)).length;
 if(!r.contact)msg(kind==="shortage"?"Stopped: some forces will run out of food. The Supply panel shows which, and what to do. Continue goes on without.":kind==="spotted"?"An enemy has been spotted. Give your armies new orders, or continue.":(r.months?"Now "+r.to+". ":"")+(fought?(fought>1?fought+" battles were":"A battle was")+" settled on the way.":(text.split("\n").find(x=>!/ nobody fit to fight/.test(x))??text)));
 if(changed&&!r.contact)tellEnding();
})}
function advancePreview(){perform(()=>{
 if(root.EVSPlay){const budget=Number(el("preview-budget")?.value)===1000?1000:120,r=root.EVSPlay.advance(w,{budget});if(r.next===w){if(r.contact||r.settled)openContact(r.contact??r.settled);else {setWorkspace("command","command");commands.report(r);msg(r.stopReason??"Nothing changed. See what is in the way.")}return}trial=r.next;pendingContact=r.contact??null;{const log=root.EVSPlay.summary(w,r);if(root.EVSReport)tray(root.EVSReport.run(w,{...r,months:r.advanced?1:0,monthly:[{issues:r.issues??[]}],event:{kind:r.contact?"contact":r.advanced?"limit":r.spotted?.length?"spotted":"decision",text:r.stopReason??""},to:root.EVSPlay.date(r.next.state,r.next.state.turn)},model),named(log));else tray(log)}if(r.advanced&&advanced)setWorkspace("management","records");else setWorkspace("command","command");msg(r.stop?"The month stopped early. Check the orders and what is in the way.":"Check the month, then confirm or cancel.");return}
 const r=root.EVSLogistics.run(w);
 let month,stop=null;const gaps=r.risk?.length?" Short of food: "+r.risk.slice(0,8).map(x=>x.id+" ("+M.fmt(x.gap)+" missing)").join(", ")+(r.risk.length>8?" and "+(r.risk.length-8)+" more":"")+". Open Alerts to jump to each.":"";if(r.stop){if(!r.commands)throw Error((r.stopReason??"Supply could not be worked out")+gaps);month=r.next;stop=(r.stopReason??"Supply stopped early")+gaps;}else try{month=E.order(r.next,{kind:"end-month",reason:"Browser month preview after standing operations"})}catch(e){if(!r.commands)throw e;month=r.next;stop=e.message}
 trial=month;const commandText=r.commands||r.issues.length?root.EVSCommand.summary(r)+"\n\n":"";
 tray(commandText+(stop?"Month not advanced: "+stop+"\nCommit the proposed orders to resolve the interruption.":root.EVSOrders.summarize(r.next,trial)));
 if(stop||!advanced)setWorkspace("command","command");else setWorkspace("management","records");
 msg(stop?"The month stopped early. These orders were carried out, but the month did not end.":"Check the month, then confirm or cancel.");
})}
el("advance").addEventListener("click",()=>{
 if(!w||trial||busy||w.actor!==null)return;
 // One month with a full preview keeps the detailed month report; everything else is the ordinary run.
 const go=()=>root.EVSPlay&&!(el("preview-turns")?.checked&&el("advance-span")?.value==="1")?continueCampaign():advancePreview();
 // Render the busy state before entering the bounded synchronous planner. In
 // environments without animation frames, retain the ordinary immediate path.
 if(typeof root.requestAnimationFrame!=="function"||typeof root.setTimeout!=="function")return go();
 working("Working through "+(root.EVSPlay?.date(w.state,w.state.turn)??"the month")+"."+(w.state.events.length>5000?" So late in a long war a month can take half a minute.":" This can take a few seconds."),go);
});
function working(text,go){
 const a=el("advance");busy=true;controls();a.textContent="Marching…";a.setAttribute("aria-busy","true");msg(text);
 // A timer also ensures completion when a player backgrounds the tab and
 // animation frames pause. The single-run guard prevents duplicate execution.
 let started=false;const run=()=>{if(started)return;started=true;busy=false;a.textContent="Continue";a.setAttribute("aria-busy","false");go()};
 if(typeof root.requestAnimationFrame==="function")root.requestAnimationFrame(()=>root.requestAnimationFrame(run));root.setTimeout(run,250);
}
el("report-close").addEventListener("click",()=>{report=null;controls()});
el("confirm").addEventListener("click",()=>{const go=onward&&!!trial;onward=false;perform(()=>{if(!trial)return;const k=trial.state.events.length>w.state.events.length?trial.state.events.at(-1)?.kind:null;remember(k==="end-month"?"Month advance":(el("order-summary").textContent.split("\n")[0]||el("preview-title").textContent.replace("Check the ","")));w=trial;trial=null;el("order-summary").hidden=true;map.setRoute([],[]);const engage=pendingEngage,contact=pendingContact;pendingEngage=null;pendingContact=null;if(contact)openContact(contact);else if(engage)finishEngage(engage);else if(negotiating&&k==="diplomacy"){negotiating=false;setWorkspace("command","command");msg("Negotiation recorded. Back to the march you were planning.")}else {msg(k==="end-month"?"The month is over.":"Order confirmed.");if(!contact&&!engage)tellEnding()}});if(go&&!trial)el("advance").click()});
el("undo").addEventListener("click",()=>perform(()=>{if(!history.length||trial||w.actor!==null&&history.at(-1).w.actor!==w.actor)return;const h=history.pop(),actor=w.actor;report=null;w=actor===h.w.actor?h.w:E.context().C.select(h.w,actor);map.setRoute([],[]);msg("Undone: "+h.label+".");if(h.meets){refresh();openContact({hex:h.meets})}}));
{const box=el("confirm-orders");try{box.checked=root.localStorage?.getItem(confirmKey)!=="0"}catch{}box.addEventListener("change",()=>{try{root.localStorage?.setItem(confirmKey,box.checked?"1":"0")}catch{}controls()})}
el("cancel").addEventListener("click",()=>perform(()=>{trial=null;onward=false;pendingEngage=null;pendingContact=null;el("order-summary").hidden=true;map.setRoute([],[]);msg("Cancelled. Nothing changed.")}));
el("save").addEventListener("click",()=>perform(()=>{let url=URL.createObjectURL(new Blob([E.save(w)],{type:"application/json"})),a=node("a");a.href=url;a.download="EVS-turn-"+w.state.turn+".json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);msg("Current campaign exported.")}));
el("load").addEventListener("change",async()=>{let f=el("load").files[0];if(!f)return;busy=true;controls();try{if(w&&!root.confirm("Replace this campaign with the imported save?"))return;let candidate=E.resume(await f.text());replaceWorkspace(candidate);msg("Save replayed and loaded.")}catch(e){msg("Import failed: "+e.message)}finally{el("load").value="";busy=false;controls()}});
try{E.context();msg("Ready. Start a campaign or import a save.");controls();legends();shell()}catch(e){msg("Engine initialization failed: "+e.message)}
})(globalThis);
