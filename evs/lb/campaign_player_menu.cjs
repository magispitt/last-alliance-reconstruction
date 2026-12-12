"use strict";
// All prompts are injectable for automated verification. No third-party packages.
const C=require("./campaign_player.cjs"),S=require("./strategic_campaign.cjs"),P=require("./tabletop_roster.cjs"),B=require("./battle_components.cjs"),F=require("./battle_fates.cjs");
function play(initial,api,io){
 let w=initial,dirty=false;const say=x=>io.write(typeof x==="string"?x:JSON.stringify(x,null,2)),cancel=()=>{throw Error("Cancelled")};
 const ask=(p,def)=>{let a=io.read(p+(def!==undefined?" ["+def+"]":"")+": ");if(a===null||a.trim()==="!")cancel();return a.trim()||String(def??"")};
 const text=(p,d)=>{let a=ask(p,d);if(!a)throw Error("Required: "+p);return a},num=(p,d,min=0,max=Number.MAX_SAFE_INTEGER)=>{let raw=ask(p,d),n=Number(raw);if(!raw||!Number.isSafeInteger(n)||n<min||n>max)throw Error("Invalid number: "+p);return n},yes=(p,d=false)=>{let a=ask(p+" (y/n)",d?"y":"n").toLowerCase();if(!["y","n"].includes(a))throw Error("Enter y or n");return a==="y"};
 function pick(p,rows,label=x=>String(x)){
  if(!rows.length)throw Error("No choices: "+p);let page=0,filtered=rows;
  while(true){let slice=filtered.slice(page*20,page*20+20);say(p+" ("+filtered.length+" choices, page "+(page+1)+")");slice.forEach((x,i)=>say((i+1)+". "+label(x)));
   let a=ask("Number, n/p page, /search, ! cancel");
   if(a==="n"){if((page+1)*20<filtered.length)page++;continue}if(a==="p"){page=Math.max(0,page-1);continue}if(a.startsWith("/")){filtered=rows.filter(x=>label(x).toLowerCase().includes(a.slice(1).toLowerCase()));page=0;continue}
   let i=Number(a);if(Number.isInteger(i)&&i>=1&&i<=slice.length)return slice[i-1];say("Choose a displayed number.")
  }
 }
 const opt=(p,a)=>pick(p,a),st=()=>w.state,own=x=>w.actor===null||x.owner===w.actor,groups=()=>st().groups.filter(own),sites=()=>st().sites.filter(own),grp=(p="Army",a=groups())=>pick(p,a,g=>g.id+" | "+g.owner+" | "+g.hex+" | food "+g.stock+"/"+g.capacity+" | MP "+(st().rules.movement-g.spent)),site=(p="Site",a=sites())=>pick(p,a,d=>d.id+" | "+d.owner+" | "+d.hex+" | food "+d.stock+"/"+d.capacity+" | recruits "+(d.recruitCap-d.recruited)),hex=(p="Hex",a=st().hexes)=>pick(p,a,h=>h.id+" | "+h.terrain+" | "+(h.owner??"unassigned")+" "+(st().sites.find(d=>d.hex===h.id)?.id??"")),places=()=>[...groups().map(g=>({id:"group:"+g.id,hex:g.hex,owner:g.owner})),...sites().map(d=>({id:"site:"+d.id,hex:d.hex,owner:d.owner}))],plabel=x=>x.id+" | "+x.owner+" | "+x.hex,
 lotLabel=l=>l.quantity+" × "+l.cohort.profile+" "+(l.cohort.code??"")+" / "+l.cohort.label+" | "+l.status+" | "+l.owner+" | "+(l.place??"unplaced"),ll=(p,a)=>pick(p,a,lotLabel);
 function moves(a){let result=[];while(a.length){let l=ll("Select physical lot",a),quantity=num("Quantity",l.quantity,1,l.quantity);result.push({lotId:l.id,quantity});a=a.filter(x=>x.id!==l.id);if(!a.length||!yes("Add another lot"))break}if(!result.length)throw Error("No eligible physical lots");return result}
 const selectedLots=(p,status)=>C.lots(w,{place:p}).filter(l=>own(l)&&status.includes(l.status)),mobile=["ready","regrouping","wounded","damaged","disabled"];
 function commit(e){let input={...e,reason:e.reason??"Player order"};let trial=C.order(w,api.ledger,api.refs,input);let before=st();say("Preview: "+input.kind+"; turn "+before.turn+" → "+trial.state.turn+", food consumed +"+(trial.state.food.consumed-before.food.consumed)+", groups "+before.groups.length+" → "+trial.state.groups.length);if(input.kind==="march")say("Traversed "+trial.state.events.at(-1).traversed.join(" → "));if(input.kind==="end-month")say({groups:trial.state.groups.map(g=>({id:g.id,stock:g.stock,supply:g.lastSupply})),sites:trial.state.sites.map(d=>({id:d.id,stock:d.stock,supply:d.lastSupply}))});if(yes("Confirm order")){w=trial;dirty=true;say("Order accepted.")}}
 function view(){let v=S.view(st());say((v.calendar?v.calendar.era+" "+v.calendar.year+" month "+v.calendar.month:"Turn "+v.turn)+" | day "+v.day+" | "+v.phase+" | "+(w.actor??"Referee/all factions"));for(let g of v.groups.filter(own)){let n={};for(let l of C.lots(w,{place:"group:"+g.id})){let k=l.cohort.domain+"/"+l.status;n[k]=(n[k]??0)+l.quantity}say(g.id+" ("+g.owner+") @ "+g.hex+" | food "+g.stock+"/"+g.capacity+" | daily "+g.dailyDemand+" | "+JSON.stringify(n))}for(let d of v.sites.filter(own))say(d.id+" @ "+d.hex+" | "+d.owner+" | food "+d.stock+"/"+d.capacity+" | fort "+d.fort);say({contacts:v.contacts,sieges:v.sieges,engagements:v.engagements,recovery:st().roster.plans.filter(p=>p.status==="pending"),food:v.food})}
 function map(){let h=hex("Map center"),radius=num("Radius",3,0,12),m=C.map(w,h.id,radius);say(m.legend);let tag=o=>o===null?"--":(st().factions.indexOf(o)+1).toString(36).padStart(2,"0");say("Control: "+st().factions.map(o=>tag(o)+"="+o).join(", ")+", -- unassigned");m.cells.forEach((row,i)=>say(" ".repeat(i*2)+row.map(x=>x?x.symbol+" "+tag(x.owner)+" "+x.id.padStart(7):"              ").join(" ")));for(let row of m.cells)for(let x of row.filter(Boolean))if(x.site||x.groups.length||x.id===h.id)say(x.id+" | "+x.terrain+" | "+(x.owner??"unassigned")+" | "+(x.site??"")+" "+x.groups.join(", "))}
 function inspect(){let scope=opt("Roster scope",["Selected faction","Army","Site","Unplaced","All"]),p=scope==="Army"?"group:"+grp().id:scope==="Site"?"site:"+site().id:scope==="Unplaced"?"unplaced":undefined,query=ask("Filter profile/role/quality (blank=all)"),a=C.lots(w,{place:p,owner:scope==="Selected faction"?w.actor??undefined:undefined,query});let counts={};for(let l of a){let k=l.cohort.domain+" / "+l.status;counts[k]=(counts[k]??0)+l.quantity}say(counts);if(a.length&&yes("Inspect individual lot"))say(ll("Roster lot",a))}
 function route(g,to,freight=false){let r=S.route(st(),g.owner,g.hex,to,{freight});if(!r||!r.edges)throw Error("No nontrivial permitted route");say("Route: "+r.edges+" hexes, "+r.nominalMiles+" miles, "+r.cost+" MP");return r.path}
 function orderMenu(){
 let k=opt("Campaign order",["march","retreat","occupy","form","recruit","deploy","seal","transfer","split","merge","disband","load","unload","freight","depot","garrison","siege","lift-siege","surrender-site","capture-site","relation","permission","draft","disposition","prisoner","schedule","cancel-plan","end-month"]),e={kind:k},g,d,a,b;
 switch(k){
 case "march":g=grp();e.group=g.id;{let path=route(g,hex("Destination").id),prefix=[],cost=0,budget=st().rules.movement-g.spent,food=g.stock,demand=S.demand(st(),g);for(let i=1;i<path.length;i++){let n=S.edge(st(),path[i-1],path[i]);if(cost+n>budget||(cost+n)*demand>food)break;cost+=n;prefix.push(path[i])}if(!prefix.length)throw Error("No affordable step");say("Affordable prefix: "+prefix.join(" → ")+" ("+cost+" MP, "+cost*demand+" food)");e.path=prefix.slice(0,num("Hexes to march",prefix.length,1,prefix.length));if(C.lots(w,{place:"group:"+g.id}).some(l=>l.cohort.domain==="hardware"))e.transportEvidence=text("Feasible transport evidence");}break;
 case "retreat":g=grp();e.group=g.id;e.to=hex("Adjacent retreat hex",st().hexes.filter(h=>S.dist(h,st().hexes.find(x=>x.id===g.hex))===1)).id;break;
 case "occupy":e.group=grp().id;break;
 case "form":case "garrison":d=site();e.site=d.id;e.group=text("New army ID");e.moves=moves(selectedLots("site:"+d.id,mobile));e.capacity=num("Carrying capacity",10000);e.stock=num("Initial food",0,0,Math.min(d.stock,e.capacity));break;
 case "recruit":case "deploy":d=site();e.site=d.id;e.evidence=text("Mobilisation/placement evidence");e.moves=moves(C.lots(w,{place:k==="deploy"?"unplaced":"site:"+d.id,owner:d.owner}).filter(l=>l.owner===d.owner&&(k==="deploy"?["inactive","ready"].includes(l.status):l.status==="inactive")));break;
 case "seal":case "end-month":break;
 case "transfer":a=pick("Origin",places(),plabel);b=pick("Destination",places().filter(x=>x.id!==a.id&&x.hex===a.hex&&x.owner===a.owner),plabel);e.from=a.id;e.to=b.id;e.moves=moves(selectedLots(a.id,mobile));break;
 case "split":g=grp();e.group=g.id;e.newGroup=text("Detachment ID");e.moves=moves(selectedLots("group:"+g.id,mobile));e.capacity=num("Transferred capacity",Math.floor(g.capacity/2),1,g.capacity);e.stock=num("Transferred food",Math.min(e.capacity,Math.floor(g.stock/2)),0,Math.min(g.stock,e.capacity));break;
 case "merge":g=grp();e.group=g.id;e.into=grp("Merge into",groups().filter(x=>x.id!==g.id&&x.hex===g.hex&&x.owner===g.owner)).id;break;
 case "disband":case "load":case "unload":g=grp();e.group=g.id;d=site("Co-located site",st().sites.filter(x=>x.hex===g.hex));e.site=d.id;if(k!=="disband")e.quantity=num("Food quantity",undefined,1);break;
 case "freight":a=site("Source depot");b=site("Destination depot",st().sites.filter(x=>x.id!==a.id));e.from=a.id;e.to=b.id;e.path=route(a,b.hex,true);e.quantity=num("Food quantity",undefined,1,a.stock);break;
 case "depot":g=grp();e.group=g.id;e.site=text("New depot ID");e.capacity=num("Capacity",10000,1);e.stock=num("Initial food",0,0,Math.min(g.stock,e.capacity));e.evidence=text("Depot establishment evidence");break;
 case "siege":case "capture-site":case "surrender-site":g=grp();e.group=g.id;d=site("Local settlement",st().sites.filter(x=>x.hex===g.hex));e.site=d.id;if(k==="siege")e.siege=text("Siege ID");else e.evidence=text("Adjudication evidence");if(k==="surrender-site")e.moves=moves(C.lots(w,{owner:d.owner}).filter(l=>l.owner===d.owner&&["ready","inactive","regrouping","wounded","damaged","disabled"].includes(l.status)&&places().concat(st().groups.map(x=>({id:"group:"+x.id,hex:x.hex})),st().sites.map(x=>({id:"site:"+x.id,hex:x.hex}))).some(p=>p.id===l.place&&p.hex===d.hex)));break;
 case "lift-siege":{let z=pick("Active siege",st().sieges.filter(x=>x.status==="active"&&(!w.actor||x.attacker===w.actor)),x=>x.id+" at "+x.site);e.siege=z.id;e.actor=z.attacker;break}
 case "relation":e.a=opt("Faction A",st().factions);e.b=opt("Faction B",st().factions.filter(x=>x!==e.a));e.relation=opt("Relationship",["hostile","neutral","allied"]);e.evidence=text("Agreement evidence");break;
 case "permission":e.owner=w.actor??opt("Granting faction",st().factions);e.actor=opt("Receiving faction",st().factions.filter(x=>x!==e.owner));e.transit=yes("Allow transit");e.supply=yes("Allow supply");e.evidence=text("Agreement evidence");break;
 case "draft":d=site();e.site=d.id;e.faction=d.owner;e.stockId=text("New external draft stock ID");e.quantity=num("Draft animals",undefined,1);e.evidence=text("Provenance");break;
 case "disposition":{let l=ll("Located noncaptured lot",C.lots(w).filter(l=>own(l)&&l.place&&!["committed","captured","dead","destroyed"].includes(l.status)));e.moves=[{lotId:l.id,quantity:num("Quantity",l.quantity,1,l.quantity),to:opt("New status",["inactive",...B.allowed(l.cohort.domain)].filter(x=>x!=="captured"&&x!==l.status))}];e.evidence=text("Disposition evidence");break}
 case "prisoner":{let l=ll("Captive",C.lots(w,{status:"captured"}));e.lotId=l.id;e.quantity=num("Quantity",l.quantity,1,l.quantity);if(l.cohort.domain==="hardware"&&yes("Appropriate captured hardware"))e.newOwner=l.custodian;e.status=opt("Disposition",B.allowed(l.cohort.domain).filter(x=>!["captured","unassessed"].includes(x)));e.toPlace=pick("Destination",places(),plabel).id;e.evidence=text("Custody adjudication");break}
 case "schedule":{let l=ll("Recovering lot",C.lots(w).filter(l=>own(l)&&l.place&&["wounded","regrouping","damaged"].includes(l.status)));e.plans=[{id:text("Plan ID"),lotId:l.id,quantity:num("Quantity",l.quantity,1,l.quantity),to:({wounded:"regrouping",regrouping:"ready",damaged:"ready"})[l.status],due:num("Due campaign day",st().day+30,st().day),evidence:text("Recovery assumption")}];break}
 case "cancel-plan":e.planId=pick("Pending plan",st().roster.plans.filter(x=>x.status==="pending"),x=>x.id+" | "+x.quantity+" due "+x.due).id;break;
 }commit(e)
 }
 function reportCounts(c,n){say(c.profile+" "+(c.role??c.label??"")+" side "+c.side+" | "+n+" physical "+c.domain);if(!yes("Assess this component"))return null;let counts={},left=n;for(let k of B.allowed(c.domain).filter(k=>k!=="unassessed")){if(!left)break;let q=num(k,0,0,left);if(q)counts[k]=q;left-=q}if(left)say(left+" remain unassessed");return {componentId:c.id,counts,evidence:text("Assessment evidence","Manual tabletop/referee assessment")}}
 function reports(cs){return cs.map(c=>reportCounts(c,c.quantity)).filter(Boolean)}
 function buildBattle(){
 if(w.actor!==null)throw Error("Switch to referee for joint battle orders");let mode=opt("Battle preparation",["Guided battle","Advanced source request file","Advanced structured request editor"]),request,groups,componentGroups,musterEvidence;
 if(mode==="Guided battle"){
  let h=hex("Encounter hex",st().hexes.filter(h=>st().groups.filter(g=>g.hex===h.id).length>=2)),gs=st().groups.filter(g=>g.hex===h.id),g0=grp("Side 0 army",gs),g1=grp("Side 1 army",gs.filter(g=>g.owner!==g0.owner)),system=opt("Battle system",["SBG","WotR","LB"]),id=text("Battle ID","battle-"+(st().engagements.length+1)),selected=[];
  let packages=[],cat=require("./evs_tactical_manifest.cjs").catalog(api.ledger);
  for(let [side,g] of [[0,g0],[1,g1]]){
   let a=C.lots(w,{place:"group:"+g.id,status:"ready"}),personnel=a.filter(l=>l.cohort.kind==="ordinary"||system!=="LB"&&l.cohort.roleStockId);
   say("Select side "+side+" from "+g.id);
   if(personnel.length&&yes("Commit ordinary/specialist personnel",true))selected.push(...moves(personnel).map(x=>({...x,side})));
   if(system!=="LB"){
    let remaining=new Map(a.map(l=>[l.id,l.quantity]));
    const chooseParts=(p,filter,required)=>{let result=[];while(required){let l=ll(p,a.filter(x=>remaining.get(x.id)>0&&filter(x)).map(x=>({...x,quantity:remaining.get(x.id)})));let q=num("Quantity",Math.min(required,l.quantity),1,Math.min(required,l.quantity));remaining.set(l.id,l.quantity-q);result.push({lotId:l.id,quantity:q});required-=q}return result};
    while(yes("Commit hero, creature or equipment package")){
     let l=ll("Special principal",a.filter(l=>remaining.get(l.id)>0&&cat.some(c=>c.id===l.cohort.stockId&&!c.includedInOrdinary&&c.modes.includes("encounter"))).map(l=>({...l,quantity:remaining.get(l.id)}))),r=cat.find(c=>c.id===l.cohort.stockId),q=num("Quantity",l.quantity,1,l.quantity);remaining.set(l.id,l.quantity-q);
     let p={id:"asset-"+(packages.length+1),primary:{lotId:l.id,quantity:q,side},evidence:text("Current package/location evidence")};
     if(r.crewPer)p.crewParts=chooseParts("Matching crew",x=>x.cohort.kind==="crew"&&x.cohort.faction===r.faction&&(r.kind==="mumak"?x.cohort.profile==="mumcrew":x.cohort.profile===r.profile&&x.cohort.sourceRow===r.sourceRow),q*r.crewPer);
     if(r.requiresTroll)p.trollParts=chooseParts("Existing Troll operators",x=>x.cohort.kind==="giant"&&x.cohort.profile==="troll",q);
     if(r.kind==="marauder")p.riderParts=chooseParts("Existing Marauder riders",x=>x.cohort.kind==="marauderCrew",3*q);
     if(r.kind==="chariot"){p.horsesPerVehicle=Number(opt("Horses per vehicle",["2","4"]));let z=chooseParts("Registered draft horse pool",x=>x.cohort.kind==="draft",q*p.horsesPerVehicle);if(z.length!==1)throw Error("Use a single registered draft lot for this package");p.draft=z[0]}
     if(r.kind==="broodling")p.parentEncounter=opt("Parent queen/Shelob package ID",packages.filter(x=>x.primary.side===side).map(x=>x.id));
     packages.push(p)
    }
   }
  }
  let mounted=selected.some(x=>{let l=C.lots(w).find(l=>l.id===x.lotId);return ["HC","LC","CA"].includes(l.cohort.code.slice(1))}),muster=mounted?yes("Confirm actual paired mounts at selected armies"):false;if(mounted&&!muster)throw Error("Mount muster required");if(muster||packages.length)musterEvidence=text("Current mount/package muster evidence");
  let opts={muster};if(system==="LB"){opts.M=num("LB scale M",1,1);opts.rounding=opt("Packet rounding",["strict","nearest"])}
  let p=system==="LB"?C.ordinaryRequest(w,api.ledger,system,id,h.id,selected,opts):C.tabletopRequest(w,api.ledger,system,id,h.id,selected,packages,muster);
  if(system==="LB"){say(p.allocation.sides);if(yes("Place counters manually before start")){let units=p.allocation.units.map(u=>{say(u.id+" "+u.code+" side "+u.side);let zone=num("Zone (-1=undeployed)",-1,-1,19);return {...u,zone:zone<0?null:zone,facing:zone<0?null:num("Facing 0=N,1=E,2=S,3=W",u.side?0:2,0,3)}});opts.config={startTurn:1,AL:num("Attack limit",4,3,5),units};p=C.ordinaryRequest(w,api.ledger,system,id,h.id,selected,opts)}}
  ({request,groups,componentGroups}=p);
 }else{
  if(mode==="Advanced source request file")request=io.load(text("Advanced battle request file"));
  else {let E=require("./campaign_request_editor.cjs"),h=hex("Encounter hex",st().hexes.filter(h=>st().groups.filter(g=>g.hex===h.id).length>=2)),sys=opt("Battle system",["SBG","WotR","LB"]),id=text("Battle ID","battle-"+(st().engagements.length+1));request=E.edit(E.skeleton(sys,id,st().day,h.id),w,api.ledger,io,{pick,text,ask,yes,say})}
  let m=api.U.buildManifest(api.ledger,request);componentGroups={};for(let c of m.components){say(c.quantity+" "+c.profile+" "+(c.role??c.label??"")+" side "+c.side);componentGroups[c.id]=grp("Assign local army",st().groups.filter(g=>g.hex===m.location)).id}groups=[...new Set(Object.values(componentGroups))];musterEvidence=ask("Current package muster evidence (blank if none)")||undefined
 }
 let p=C.battleOrder(w,api.ledger,api.refs,request,groups,componentGroups,musterEvidence);say({system:p.manifest.scopes,physical:B.physicalTotals(p.manifest),components:p.manifest.components.map(c=>({side:c.side,profile:c.profile,quantity:c.quantity,scope:c.scope,target:c.target,group:componentGroups[c.id]}))});if(yes("Reserve these actual assets")){w=C.startDraft(p.trial,p.manifest.battleId);dirty=true;say("Battle reserved. Use Battle desk.")}
 }
 function packing(d,scope){
 let m=d.fates.manifest,options=P.options(m,scope,api.refs),cs=m.components.filter(c=>c.scope===scope),left=new Map(cs.map(c=>[c.id,c.quantity])),plan=[];
 while(cs.some(c=>left.get(c.id)>0)){
  let c=pick("Principal component (or finish)",[null,...cs.filter(c=>left.get(c.id)>0)],x=>x?left.get(x.id)+" × "+x.profile+" "+(x.role??x.label??"")+" side "+x.side:"Finish; keep remaining components unrepresented");if(!c)break;
  let choice=pick("Source profile / manual physical recipe",[null,...options.find(x=>x.componentId===c.id).choices.filter(x=>x.points!==null)],x=>x?x.profile+" | "+(x.role??"")+" | "+x.points+" pts | company "+x.companySize:"Manual/unpriced recipe");
  let items=num("Number of models/companies/items",1,1),line={id:"line-"+(plan.length+1),items,members:[]};
  if(choice){line.reference={table:choice.table,line:choice.line};line.roleEvidence=text("Role/equipment choice evidence","Explicit player source-profile selection")}else{line.profile=text("Manual profile",c.profile);line.reason=text("Manual recipe provenance")}
  let add=x=>{let quantity=num("Physical "+x.profile+" count",Math.min(left.get(x.id),items*(choice?.companySize??1)),1,left.get(x.id));line.members.push({componentId:x.id,quantity});left.set(x.id,left.get(x.id)-quantity)};
  add(c);while(yes("Add paired mount/crew/other member"))add(pick("Same-side member",cs.filter(x=>x.side===c.side&&left.get(x.id)>0&&!line.members.some(y=>y.componentId===x.id)),x=>left.get(x.id)+" × "+x.profile+" "+x.kind));
  if(!choice)line.perItem=line.members.map(x=>({componentId:x.componentId,quantity:x.quantity/items}));
  plan.push(line);P.pack(m,scope,api.refs,plan);
 }return plan
 }
 function battleDesk(){
 if(w.actor!==null)throw Error("Switch to referee for joint battle assessments");let b=pick("Active battle",st().engagements.filter(x=>x.status==="reserved"),x=>x.id+" @ "+x.hex+" | "+x.groups.join(", "));w=C.startDraft(w,b.id);dirty=true;
 const update=a=>{w=C.draft(w,b.id,a,api.refs);dirty=true},get=()=>w.drafts.find(x=>x.id===b.id);
 while(true){let d=get(),f=d.fates,m=f.manifest;say({battle:b.id,scopes:f.scopes,reserveAssessed:f.reserveAssessed,finalized:f.finalized,packed:Object.keys(d.rosters),LB:d.transcript?{turn:d.transcript.finalState.turn,ended:d.transcript.finalState.ended}:null});
 let k=opt("Battle desk",["Inspect manifest/fates","Pack tabletop roster","Record tabletop outcome","Play/resume LB","Import LB transcript","Record LB outcome","Cancel scope","Assess reserves","Finalize","Post settlement","Export manifest","Export roster","Export settlement","Cancel entire battle","Back"]);
 if(k==="Back")return;
 if(k==="Inspect manifest/fates"){say({components:m.components,rows:f.rows});continue}
 if(k==="Export manifest"){io.save(text("New file path"),m);continue}
 if(k==="Export roster"){let scope=opt("Packed scope",Object.keys(d.rosters));io.save(text("New file path"),d.rosters[scope]);continue}
 if(k==="Export settlement"){io.save(text("New file path"),F.exportSettlement(f));continue}
 if(k==="Cancel entire battle"){if(yes("Cancel reservation and discard battle draft")){w=C.order(w,api.ledger,api.refs,{kind:"cancel-battle",battleId:b.id});dirty=true;return}continue}
 if(k==="Pack tabletop roster"){let scope=pick("Open tabletop scope",f.scopes.filter(x=>x.status==="open"&&x.system!=="LB"),x=>x.id+" "+x.system).id;let plan=packing(d,scope);let roster=P.pack(m,scope,api.refs,plan);api.U.validateRosterRoles(st().roster,m,roster,api.refs);say({lines:roster.lines,points:roster.points,residuals:roster.residuals});if(yes("Keep roster"))update({kind:"pack",scope,plan});continue}
 if(k==="Record tabletop outcome"){
  let scope=pick("Packed open scope",f.scopes.filter(x=>x.status==="open"&&d.rosters[x.id]),x=>x.id+" "+x.system).id,r=d.rosters[scope],field=opt("Field possession",["Unresolved","Side 0","Side 1"]),event={fieldPossession:field==="Unresolved"?null:Number(field.at(-1)),fieldStatus:text("Field status / withdrawal description"),removals:[],reports:[],residualReports:[]};
  for(let l of r.lines){say(l.id+" "+l.profile+" side "+l.side+" × "+l.items);event.removals.push({lineId:l.id,removed:num("Models/companies removed (not deaths)",0,0,l.items)});for(let p of l.members){let a=reportCounts(m.components.find(c=>c.id===p.componentId),p.quantity);if(a)event.reports.push({...a,lineId:l.id})}}
  for(let p of r.residuals){let a=reportCounts(m.components.find(c=>c.id===p.componentId),p.quantity);if(a)event.residualReports.push(a)}update({kind:"tabletop",scope,event});continue
 }
 if(k==="Import LB transcript"){update({kind:"transcript",document:io.load(text("Transcript file"))});continue}
 if(k==="Play/resume LB"){if(m.scopes[0].system!=="LB")throw Error("Not an LB battle");let {M,A,Q}=C.tactical(m.config),session=d.transcript?M.replay(d.transcript):M.create(m.config),mode=opt("AI controllers",["Neither","Side 0","Side 1","Both"]),aiSides=mode==="Neither"?[]:mode==="Both"?[0,1]:[Number(mode.at(-1))],seed=num("Dice seed for this play session",1234,0,4294967295);
  if(mode==="Both"){if(!yes("Resolve using both tactical AIs"))continue;Q.auto(session,{aiSides,die:A.dice(seed)})}else if(yes("Use advanced JSON tactical console instead of guided menu"))api.tacticalConsole(M,Q,A,session,{read:io.read,write:io.write,save:io.save,die:A.dice(seed)},{aiSides});else require("./campaign_lb_menu.cjs")(M,Q,A,session,io,{aiSides,die:A.dice(seed)},{pick,num,yes,say});
  update({kind:"transcript",document:M.exportSession(session)});continue
 }
 if(k==="Record LB outcome"){if(!d.transcript?.finalState.ended)throw Error("Terminal transcript required");let policy=opt("Ordinary casualty estimates",["Manual only","low","medium","high"]),event={reports:reports(m.components.filter(c=>c.scope==="main"))};if(policy!=="Manual only"){event.estimatePolicy=F.policy(policy);say(F.forecast(m,d.transcript.finalState,event.estimatePolicy));if(!yes("Accept provisional estimate for unreported eligible troops"))continue;event.acceptEstimatedFates=true}update({kind:"LB",event});continue}
 if(k==="Cancel scope"){let scope=pick("Open scope",f.scopes.filter(x=>x.status==="open"),x=>x.id).id;update({kind:"cancel-scope",scope,event:{reports:reports(m.components.filter(c=>c.scope===scope))}});continue}
 if(k==="Assess reserves"){update({kind:"reserves",event:{reports:reports(m.components.filter(c=>c.scope==="reserve"))}});continue}
 if(k==="Finalize"){if(yes("Finalize; unassessed remain unavailable"))update({kind:"finalize"});continue}
 if(k==="Post settlement"){let custody={},capturePlaces={};for(let row of f.rows.filter(x=>x.counts.captured)){let c=m.components.find(c=>c.id===row.componentId),other=st().roster.battles.find(x=>x.id===b.id).sides[1-c.side],owner=opt("Custodian for "+row.counts.captured+" "+c.profile,[...other,"unknown"]);custody[c.id]=owner;if(owner!=="unknown")capturePlaces[c.id]=pick("Local custody destination",places().filter(p=>p.hex===b.hex&&p.owner===owner),plabel).id}let trial=C.settle(w,api.ledger,api.refs,b.id,custody,capturePlaces);if(yes("Apply settlement exactly once to campaign")){w=trial;dirty=true;return}continue}
 }
 }
 say("EVS manual campaign | ! cancels any prompt | Referee controls all factions; no hidden information.");
 while(true){try{
 let k=opt("Main menu — "+(w.actor??"Referee")+" — turn "+st().turn,["Overview","Switch faction","Map","Inspect roster","Issue order","Prepare battle","Battle desk","Journal","Save","Load","Quit"]);
 if(k==="Overview")view();else if(k==="Switch faction"){let a=opt("Controller",["Referee / all",...st().factions]);w=C.select(w,a==="Referee / all"?null:a);dirty=true}
 else if(k==="Map")map();else if(k==="Inspect roster")inspect();else if(k==="Issue order")orderMenu();else if(k==="Prepare battle")buildBattle();else if(k==="Battle desk")battleDesk();
 else if(k==="Journal"){say(st().events.map(e=>({id:e.id,turn:e.turn,kind:e.kind,reason:e.reason})));if(st().events.length&&yes("Inspect full order"))say(pick("Order",st().events,e=>e.id+" "+e.kind))}
 else if(k==="Save"){io.save(text("New save file"),w);dirty=false;say("Saved workspace including battle drafts.")}
 else if(k==="Load"){if(dirty&&!yes("Discard unsaved changes"))continue;let data=io.load(text("Save path"));w=data.schema==="EVS-player-workspace-v1"?C.replay(api.ledger,api.refs,data):C.create(S.replay(api.ledger,api.refs,data));dirty=false;say("Loaded and replay-verified.")}
 else if(k==="Quit"){if(!dirty||yes("Quit without saving unsaved changes"))return w}
 }catch(e){say("Rejected: "+e.message);if(io.ended?.())return w}}
}
module.exports=play;
