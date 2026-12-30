"use strict";
// Player workspace. Engine remains authoritative; drafts are not campaign changes.
const S=require("./strategic_campaign.cjs"),U=require("./unified_roster.cjs"),K=require("./campaign_commitment.cjs"),P=require("./tabletop_roster.cjs"),F=require("./battle_fates.cjs"),B=require("./battle_components.cjs"),Grades=require("./troop_grades.cjs");
const cp=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
// Lists of a campaign state are frozen and long (tens of thousands of lots), so each is indexed once.
const listed=new WeakMap(),find=(a,id)=>{let m=listed.get(a);if(!m){if(a.length<50||!Object.isFrozen(a))return a.find(x=>x.id===id);m=new Map();for(const x of a)if(!m.has(x.id))m.set(x.id,x);listed.set(a,m)}return m.get(id)};
function create(state){S.validate(state);return {schema:"EVS-player-workspace-v1",state:cp(state),actor:null,drafts:[]}}
function select(w,actor){ok(actor===null||w.state.factions.includes(actor),"unknown faction");return {...w,actor}}
const lot=(s,id)=>find(s.roster.lots,id),group=(s,id)=>find(s.groups,id),site=(s,id)=>find(s.sites,id),ownerOf=(s,p)=>p?.startsWith("group:")?group(s,p.slice(6))?.owner:p?.startsWith("site:")?site(s,p.slice(5))?.owner:null;
function authorize(w,e){
 let a=w.actor,s=w.state;if(a===null)return;
 let own=x=>ok(x===a,"switch to owning faction or referee for this order"),lots=ms=>{for(let m of ms??[])own(lot(s,m.lotId)?.owner)};
 switch(e.kind){
 case "march":case "retreat":case "occupy":case "siege":case "depot":case "split":case "train-load":own(group(s,e.group)?.owner);break;
 case "merge":own(group(s,e.group)?.owner);own(group(s,e.into)?.owner);break;
 case "form":case "garrison":case "recruit":case "deploy":case "draft":own(site(s,e.site)?.owner);lots(e.moves);break;
 case "load":case "unload":case "disband":own(group(s,e.group)?.owner);own(site(s,e.site)?.owner);break;
 case "freight":own(site(s,e.from)?.owner);own(site(s,e.to)?.owner);break;
 case "transfer":own(ownerOf(s,e.from));own(ownerOf(s,e.to));lots(e.moves);break;
 case "disposition":lots(e.moves);break;
 case "schedule":lots(e.plans);break;
 case "cancel-plan":own(lot(s,find(s.roster.plans,e.planId)?.lotId)?.owner);break;
 case "lift-siege":own(find(s.sieges,e.siege)?.attacker);own(e.actor);break;
 case "permission":own(e.owner);break;
 default:throw Error("joint/referee order: switch to referee");
 }
}
function order(w,ledger,refs,input){
 let e={...cp(input),id:input.id??(()=>{let n=w.state.events.length+1;while(S.hasEventId(w.state,"order-"+n))n++;return "order-"+n})(),turn:w.state.turn,reason:input.reason??"Manual campaign order"};
 authorize(w,e);
 if(e.kind==="capture-site"&&e.returnTo===undefined){const g=find(w.state.groups,e.group),d=find(w.state.sites,e.site),ally=g&&d&&S.freedFor(w.state,g.owner,d);if(ally)e.returnTo=ally}
 // held:true (a skirmish, which beats no army) frees nobody and is not written down.
 const held=e.held;delete e.held;if(!held&&e.freed===undefined){const freed=S.rescue(w.state,e);if(freed.length)e.freed=freed}
 let state=S.apply(w.state,ledger,refs,e);
 return {...w,state,drafts:w.drafts.filter(d=>find(state.engagements,d.id)?.status==="reserved")}
}
// Atomic sequential freight/load/unload only; authority checked for every input.
function resourceBatch(w,ledger,refs,inputs){
 ok(Array.isArray(inputs)&&inputs.length>0,"nonempty resource batch required");
 const prepared=[],added=new Set();
 for(let input of inputs){
  let n=w.state.events.length+prepared.length+1,id=input.id;
  if(id==null){while(S.hasEventId(w.state,"order-"+n)||added.has("order-"+n))n++;id="order-"+n}
  let e={...cp(input),id,turn:w.state.turn,reason:input.reason??"Manual campaign order"};
  authorize(w,e);ok(!added.has(id),"invalid or repeated strategic order");added.add(id);prepared.push(e)
 }
 let state=S.applyResourceBatch(w.state,prepared);
 return {...w,state,drafts:w.drafts.filter(d=>find(state.engagements,d.id)?.status==="reserved")}
}
function lots(w,{place,owner,status,query}={}){
 let s=w.state,ix=new Map(s.roster.cohorts.map(c=>[c.id,c])),q=(query??"").toLowerCase();
 return s.roster.lots.filter(l=>(place===undefined||place==="unplaced"&&!l.place||l.place===place)&&(!owner||l.owner===owner||l.custodian===owner)&&(!status||l.status===status)).map(l=>({...cp(l),cohort:cp(ix.get(l.cohortId))})).filter(l=>!q||[l.owner,l.custodian,l.cohort.profile,l.cohort.label,l.cohort.code,l.cohort.kind].join(" ").toLowerCase().includes(q))
}
function map(w,center,radius=3){
 let s=w.state,h=find(s.hexes,center);ok(h&&nat(radius)&&radius<=12,"map center/radius invalid");
 let symbols={open:".",forest:"F",hills:"h",mountain:"^",wetland:"~",water:"W",tundra:"t",desolation:"d",review:"?"},ix=new Map(s.hexes.map(x=>[x.id,x])),cells=[];
 for(let r=h.r-radius;r<=h.r+radius;r++){let row=[];for(let q=h.q-radius;q<=h.q+radius;q++){
  let x=ix.get(S.hexId(q,r));if(!x||S.dist(h,x)>radius){row.push(null);continue}
  let gs=s.groups.filter(g=>g.hex===x.id),d=s.sites.find(d=>d.hex===x.id);row.push({...cp(x),symbol:(symbols[x.terrain]??"?")+(d?"S":" ")+(gs.length?"A":" "),site:d?.id??null,groups:gs.map(g=>g.id)});}
 cells.push(row)}
 return {center,radius,cells,legend:"F forest, h hills, ^ mountain, ~ wetland, W water, t tundra, d desolation, ? review, . open; S site, A army"}
}
function manifest(w,id){let b=find(w.state.roster.battles,id);ok(b?.status==="reserved","active battle required");return b.manifest}
function battleOrder(w,ledger,refs,request,groups,componentGroups,musterEvidence){
 ledger=Grades.forCampaign(ledger,w.state);
 let m=U.buildManifest(ledger,request),s=w.state,owners={},sides=[[],[]];
 for(let c of m.components){let g=group(s,componentGroups[c.id]);ok(g&&groups.includes(g.id),"assign each component to actual group");if(!sides[c.side].includes(g.owner))sides[c.side].push(g.owner);if(g.owner!==c.faction)owners[c.id]=g.owner}
 // The guided brief records the referee's cavalry confirmation on every mounted line (mountReadinessConfirmed).
 // That recorded confirmation is the muster statement for riders and their paired mounts; special packages
 // (crews, escorts, draught teams) still need explicit evidence, and unconfirmed lines are still refused.
 if(!(typeof musterEvidence==="string"&&musterEvidence.trim())){const rows=(request.ordinary??[]).filter(o=>Object.hasOwn(o,"mountReadinessConfirmed")),pk=(m.specialAssignments??[]).some(a=>a.parts.some(p=>p.crewPer||p.kind==="marauder")||a.packageParts?.length||a.escort||a.draught);
  if(rows.length&&rows.every(o=>o.mountReadinessConfirmed===true)&&!pk)musterEvidence="Referee confirmed rider and paired-mount readiness on all "+rows.length+" cavalry line(s) of this request (guided battle brief, day "+request.day+")"}
 let input={kind:"battle",request,groups,sides,componentGroups,owners,musterEvidence:musterEvidence||null};
 // Full engine dry run, not a second independent availability rule.
 let trial=order(w,ledger,refs,input);return {input,manifest:m,trial}
}
function ordinaryRequest(w,ledger,system,id,hex,selected,{M=1,rounding="strict",maxDistortion=.2,muster=false,config,scenario=null}={}){
 ledger=Grades.forCampaign(ledger,w.state);
 let ordinary=[],mapping=new Map(),s=w.state;ok(["LB","SBG","WotR"].includes(system),"unknown battle system");
 for(let x of selected){let l=lot(s,x.lotId),c=l&&find(s.roster.cohorts,l.cohortId);ok(l&&l.status==="ready"&&l.place?.startsWith("group:")&&c.kind==="ordinary"&&!c.roleStockId&&nat(x.quantity)&&x.quantity>0&&x.quantity<=l.quantity&&[0,1].includes(x.side),"ordinary guided selection requires ready ordinary lot");
 let g=l.place.slice(6),prior=ordinary.find(p=>p.stockId===c.stockId);ok(!prior||prior.side===x.side&&mapping.get(c.stockId)===g,"one source stock per group in guided request; merge groups first");
 if(!prior){ordinary.push({stockId:c.stockId,quantity:x.quantity,side:x.side,...(["HC","LC","CA"].includes(c.code.slice(1))?{mountReadinessConfirmed:muster}:{})});mapping.set(c.stockId,g)}else prior.quantity+=x.quantity
 }
 ok(new Set(selected.map(x=>x.lotId)).size===selected.length,"duplicate lot selection");
 let request={system,id,day:s.day,location:hex,ordinary},allocation=null;
 if(system==="LB"){
  let reservation={id,day:s.day,location:hex,reason:"Manual ordinary battle",commitments:ordinary},scale={M,rounding,maxDistortion},base=K.reserve(K.create(ledger,{assumption:"Preview only",day:s.day}),reservation);
  allocation=K.allocate(base,id,scale);ok(allocation.eligible,"LB minimum not met; change scale or use tabletop");
  request={system,reservation,scale,config:config??{startTurn:1,AL:4,units:allocation.units}};
 }
 request.lotPicks=selected.map(x=>({lotId:x.lotId,quantity:x.quantity}));
 // A full scenario: the campaign's ground, conditions, generals, heroes, creatures and engines (battle_scenario.cjs).
 let scene=null;
 if(scenario){ok(system==="LB"&&!config,"a scenario belongs to a Lost Battles request without its own configuration");
  let V=require("./battle_scenario.cjs"),lots=[],assets=new Map(),names=scenario.names??{};
  for(let x of scenario.lots??[]){let l=lot(s,x.lotId),c=l&&find(s.roster.cohorts,l.cohortId);ok(l?.status==="ready"&&l.place?.startsWith("group:")&&group(s,l.place.slice(6))?.hex===hex&&nat(x.quantity)&&x.quantity>0&&x.quantity<=l.quantity&&[0,1].includes(x.side)&&!c.roleStockId&&c.kind!=="ordinary","scenario assets must be ready beside the armies");
   let g=l.place.slice(6),a=assets.get(c.stockId);if(!a)assets.set(c.stockId,a={side:x.side,stockId:c.stockId,quantity:0,group:g,name:names[c.id],...(c.kind==="draft"?{draft:c.faction}:{})});
   ok(a.side===x.side&&a.group===g,"one source stock per group in guided request; merge groups first");a.quantity+=x.quantity;lots.push({...x,stockId:c.stockId})}
  scene=V.plan({...scenario,ledger,M,units:allocation.units,membership:allocation.membership,assets:[...assets.values()]});
  let used=new Map((scene.specialRequest?.commitments??[]).map(c=>[c.stockId,c.quantity]));for(let d of Object.values(scene.options.draftTeams??{}))used.set(d.stockId,(used.get(d.stockId)??0)+d.quantity);
  for(let x of lots){let n=Math.min(used.get(x.stockId)??0,x.quantity);if(n){used.set(x.stockId,used.get(x.stockId)-n);request.lotPicks.push({lotId:x.lotId,quantity:n})}}
  for(let [id,a] of assets)if(!mapping.has(id))mapping.set(id,a.group);
  request={...request,config:scene.config,...(scene.specialRequest?{specialRequest:scene.specialRequest,options:scene.options}:{})}
 }
 let m=U.buildManifest(ledger,request),componentGroups={};
 for(let c of m.components){let g=mapping.get(c.stockId);if(c.riderComponent)g=componentGroups[c.riderComponent];ok(g,"guided component mapping failed");componentGroups[c.id]=g}
 // An army that puts nobody on the board, such as one whose engines or trolls find no place there, is not named in the battle.
 return {request,allocation,manifest:m,componentGroups,groups:[...new Set(Object.values(componentGroups))],...(scene?{scene}:{})}
}
// Guided local tabletop selection, including embedded roles, named heroes
// and standalone creatures. Multipart companion membership is explicit.
function tabletopRequest(w,ledger,system,id,hex,selected,packages=[],muster=false){
 ledger=Grades.forCampaign(ledger,w.state);
 ok(["SBG","WotR"].includes(system),"tabletop system required");
 let s=w.state,T=require("./evs_tactical_manifest.cjs"),cat=T.catalog(ledger),ordinary=[],allocations=[],commitments=[],links={},draftTeams={},mapping=new Map(),used=new Map(),groupMap=new Map();
 function get(x){let l=lot(s,x.lotId),c=l&&find(s.roster.cohorts,l.cohortId);ok(l?.status==="ready"&&l.place?.startsWith("group:")&&group(s,l.place.slice(6))?.hex===hex&&nat(x.quantity)&&x.quantity>0&&[0,1].includes(x.side),"local ready selection required");
  let n=(used.get(l.id)??0)+x.quantity;ok(n<=l.quantity,"selected lot overdraw");used.set(l.id,n);return {l,c,g:l.place.slice(6)}}
 function setGroup(stock,g,side){let k=JSON.stringify([stock,side]),old=groupMap.get(k);ok(!old||old===g,"same source must be in one participating group; merge first");groupMap.set(k,g)}
 function addSpecial(stock,quantity,side,g){let r=find(cat,stock);ok(r,"unknown special stock");let p=commitments.find(x=>x.stockId===stock);ok(!p||p.side===side,"same source on opposing sides");if(p)p.quantity+=quantity;else commitments.push({stockId:stock,quantity,side,locationEvidence:"Explicit local ready lot selection",mobilizationConfirmed:true});setGroup(stock,g,side);return {stockId:stock,quantity}}
 for(let x of selected){let {l,c,g}=get(x);ok(c.code&&(c.kind==="ordinary"||c.roleStockId),"select ordinary/embedded personnel");
  let p=ordinary.find(x=>x.stockId===c.stockId);ok(!p||p.side===x.side,"same stock on opposing sides");if(p)p.quantity+=x.quantity;else ordinary.push({stockId:c.stockId,quantity:x.quantity,side:x.side,...(["HC","LC","CA"].includes(c.code.slice(1))?{mountReadinessConfirmed:muster}:{})});setGroup(c.stockId,g,x.side);
  if(c.roleStockId){let a=allocations.find(a=>a.parts[0].stockId===c.roleStockId&&a.side===x.side);if(!a){a={id:"role-"+(allocations.length+1),mode:"encounter",side:x.side,system,reason:"Explicit local specialist",parts:[{stockId:c.roleStockId,quantity:0}]};allocations.push(a)}
   a.parts[0].quantity+=x.quantity;addSpecial(c.roleStockId,x.quantity,x.side,g);
   let k=JSON.stringify([a.id,c.roleStockId]),ls=links[k]??[],row=JSON.stringify(["ordinary",null,c.stockId,ordinary.indexOf(ordinary.find(p=>p.stockId===c.stockId))]);let old=ls.find(l=>l.componentId===row);if(old)old.quantity+=x.quantity;else ls.push({componentId:row,quantity:x.quantity});links[k]=ls
  }
 }
 for(let p of packages){let x=p.primary,{c,g}=get(x),r=find(cat,c.stockId);ok(r?.modes.includes("encounter")&&!r.includedInOrdinary,"primary requires encounter-capable special source");
  let a={id:p.id??"asset-"+(allocations.length+1),side:x.side,mode:"encounter",system,reason:p.reason??"Explicit local special asset",parts:[addSpecial(c.stockId,x.quantity,x.side,g)]};
  for(let [k,kind] of [["crewParts","crew"],["trollParts","giant"],["riderParts","marauderCrew"]])if(p[k]?.length){let by=new Map(); // after a battle one crew can stand in several lots; it is still one part
   for(let y of p[k]){let z=get({...y,side:x.side});ok(z.c.kind===kind&&z.g===g,"package companion must be co-located in same army");addSpecial(z.c.stockId,y.quantity,x.side,g);by.set(z.c.stockId,(by.get(z.c.stockId)??0)+y.quantity)}
   a[k]=[...by].map(([stockId,quantity])=>({stockId,quantity}))}
  if(r.crewPer){a.crewConfirmed=x.quantity*r.crewPer;a.crewEvidence=p.evidence}
  if(r.kind==="chariot"){let y=p.draft,z=get({...y,side:x.side});ok(z.c.kind==="draft"&&z.g===g,"local draft pool required");a.horsesPerVehicle=p.horsesPerVehicle;a.draughtConfirmed=y.quantity;a.draughtEvidence=p.evidence;draftTeams[a.id]={stockId:z.c.stockId,quantity:y.quantity,faction:z.c.faction,evidence:p.evidence};setGroup(z.c.stockId,g,x.side)}
  if(p.parentEncounter)a.parentEncounter=p.parentEncounter;
  allocations.push(a)
 }
 let request={system,id,day:s.day,location:hex,ordinary,specialCommitments:commitments,specialAllocations:allocations,options:{embeddedLinks:links,draftTeams},lotPicks:[...used].map(([lotId,quantity])=>({lotId,quantity}))},m=U.buildManifest(ledger,request),componentGroups={};
 for(let c of m.components){let g=c.riderComponent?componentGroups[c.riderComponent]:groupMap.get(JSON.stringify([c.roleStockId??c.stockId,c.side]));ok(g,"unmapped special component");componentGroups[c.id]=g}
 return {request,manifest:m,componentGroups,groups:[...new Set(Object.values(componentGroups))]}
}
function tactical(config){
 let M=require("./manual_session.cjs"),A=require("./tactical_ai.cjs"),Q=require("./tactical_session.cjs");
 if(config.evsTactical){let G=require("./native_game.cjs").withExperiment(require("./evs_tactical_rules.cjs"));M=M.withGame(G);A=A.withGame(G);Q=Q.withSession(A,M)}
 return {M,A,Q}
}
function startDraft(w,id){let m=manifest(w,id);if(find(w.drafts,id))return w;return {...w,drafts:[...w.drafts,{id,actions:[],fates:F.start(m),rosters:{},transcript:null}]}}
function stepDraft(d,action,refs){
 let t=cp(d),f=t.fates,m=f.manifest,e={id:"assessment-"+(f.events.length+1),day:f.day,reason:action.reason??"Manual battle assessment",...cp(action.event??{})};
 switch(action.kind){
 case "pack":ok(f.scopes.find(x=>x.id===action.scope)?.status==="open","scope closed");t.rosters[action.scope]=P.pack(m,action.scope,refs,action.plan);break;
 // The table scenario a War of the Ring game is played by. It changes nothing in the campaign.
 case "scenario":{const x=action.scenario;ok(f.scopes.some(y=>y.id==="main"&&y.system==="WotR"&&y.status==="open")&&x&&/^[a-z-]{1,40}$/.test(x.id)&&/^[a-z-]{1,40}$/.test(x.deploy)&&Object.keys(x).length===2,"invalid War of the Ring scenario");t.scenario=cp(x);break}
 case "transcript":{ok(f.scopes[0].system==="LB"&&f.scopes[0].status==="open"&&same(action.document.config,m.config),"wrong or closed tactical scenario");let {M}=tactical(m.config);t.transcript=M.exportSession(M.replay(action.document));break}
 case "tabletop":ok(t.rosters[action.scope],"pack roster first");t.fates=F.recordTabletop(f,t.rosters[action.scope],e);break;
 case "LB":ok(t.transcript,"play/import tactical transcript first");t.fates=F.recordLB(f,t.transcript,e);break;
 case "cancel-scope":t.fates=F.cancel(f,action.scope,e);break;
 case "reserves":t.fates=F.assessReserves(f,e);break;
 case "finalize":t.fates=F.finalize(f,e);break;
 case "transfer":t.fates=F.transfer(f,e);break;
 case "schedule":t.fates=F.schedule(f,e);break;
 case "cancel-plan":t.fates=F.cancelPlan(f,e);break;
 case "muster":t.fates=F.muster(f,e);break;
 default:throw Error("unknown draft action")
 }
 t.actions.push(cp(action));return t
}
function draft(w,id,action,refs){manifest(w,id);let x=startDraft(w,id),d=find(x.drafts,id),t=stepDraft(d,action,refs);if(action.kind==="pack")U.validateRosterRoles(w.state.roster,t.fates.manifest,t.rosters[action.scope],refs);return {...x,drafts:x.drafts.map(a=>a.id===id?t:a)}}
// beaten:false when only detachments fought, so that no army was driven off and no prisoners go free.
function settle(w,ledger,refs,id,custody,capturePlaces,{beaten=true}={}){
 let d=find(w.drafts,id);ok(d?.fates.finalized,"finalize draft first");return order(w,ledger,refs,{kind:"settle",battleId:id,settlement:F.exportSettlement(d.fates),custody,capturePlaces,...(beaten?{}:{held:true})})
}
// state: an already proven strategic state (compact saves replay the journal first).
function replay(ledger,refs,w,state){
 ok(w?.schema==="EVS-player-workspace-v1"&&Array.isArray(w.drafts),"unsupported workspace");let s=state??S.replay(ledger,refs,w.state),x=select(state?(S.validate(state),{schema:"EVS-player-workspace-v1",state,actor:null,drafts:[]}):create(s),w.actor);
 for(let d of w.drafts){ok(!find(x.drafts,d.id),"duplicate draft");x=startDraft(x,d.id);for(let a of d.actions)x=draft(x,d.id,a,refs)}
 ok(state?same({...x,state:null},{...w,state:null}):same(x,w),"workspace snapshot/draft journal mismatch");return x
}
module.exports={create,select,order,resourceBatch,lots,map,manifest,battleOrder,ordinaryRequest,tabletopRequest,tactical,startDraft,draft,settle,replay};
