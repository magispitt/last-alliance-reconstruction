/* v60a: browser battle desk. All rules and physical accounting remain in canonical engines. */
(function(root){
"use strict";
const E=root.EVS, J=x=>JSON.stringify(x,null,2), clone=x=>JSON.parse(JSON.stringify(x));
function node(tag,text){const x=document.createElement(tag);if(text!==undefined)x.textContent=String(text);return x}
function create(host,hooks){
 let aiChoice="1",diceSeed=1234,usePhysicalDice=false;
 let w=null,locked=false,activeId=null,scopeId="main",last=null,lastLock=null;
 const ctx=()=>E.context(), C=()=>ctx().C,B=()=>E.module("./battle_components.cjs"), F=()=>E.module("./battle_fates.cjs");
 function put(p,tag,text){let x=node(tag,text);p.append(x);return x}
 function run(fn){try{fn()}catch(e){hooks.message("Battle rejected: "+e.message)}}
 function btn(p,label,fn,disabled=false){let x=put(p,"button",label);x.type="button";x.disabled=disabled;x.addEventListener("click",()=>run(fn));return x}
 function field(p,label,value="",type="text"){let l=put(p,"label",label+" "),x=put(l,"input");x.type=type;x.setAttribute("aria-label",label);x.value=String(value);return x}
 function number(p,label,value,max,min=0){let x=field(p,label,value,"number");x.min=min;x.max=max;x.step=1;return x}
 function select(p,label,items,value){let l=put(p,"label",label+" "),x=put(l,"select");x.setAttribute("aria-label",label);for(let [v,t] of items){let o=put(x,"option",t);o.value=v}x.value=value!==undefined?value:(items[0]?.[0]??"");return x}
 function area(p,label,value){let l=put(p,"label",label),x=put(l,"textarea");x.setAttribute("aria-label",label);x.rows=5;x.value=typeof value==="string"?value:J(value);return x}
 function pre(p,value){let x=put(p,"pre",typeof value==="string"?value:J(value));x.style.maxHeight="24rem";x.style.overflow="auto";return x}
 function details(p,label){let x=put(p,"details");put(x,"summary",label);return x}
 function check(p,label){let l=put(p,"label"),x=put(l,"input");x.type="checkbox";x.setAttribute("aria-label",label);l.append(node("span",label));return x}
 function integer(x,min=0){let n=Number(x.value);if(x.value===""||!Number.isSafeInteger(n)||n<min)throw Error("Invalid whole number");return n}
 function requireRef(){if(!w||locked||w.actor!==null)throw Error("Set Control to Referee, and confirm or cancel the plan below the map first")}
 function commit(candidate,label){requireRef();if(root.confirm(label)){hooks.commit(candidate,label)}}
 function draft(action,label){requireRef();let next=C().draft(w,activeId,action,ctx().refs);commit(next,label)}
 function download(name,obj){let url=URL.createObjectURL(new Blob([typeof obj==="string"?obj:J(obj)],{type:typeof obj!=="string"?"application/json":/\.csv$/.test(name)?"text/csv":"text/html"})),a=node("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 function table(p,headers,rows){let t=put(p,"table"),h=put(t,"thead"),r=put(h,"tr");headers.forEach(x=>put(r,"th",x));let b=put(t,"tbody");rows.forEach(row=>{let z=put(b,"tr");row.forEach(x=>{let c=put(z,"td");if(typeof x==="object"&&x!==null)c.append(x);else c.textContent=String(x??"—")})});return t}
 function reserve(p,evidence){requireRef();const {C,ledger,refs}=ctx();let q=C.battleOrder(w,ledger,refs,p.request,p.groups,p.componentGroups,evidence||undefined);activeId=q.manifest.battleId;scopeId="main";hooks.preview(C.startDraft(q.trial,activeId),"Reserve battle "+activeId+"\n"+J({scopes:q.manifest.scopes,physical:B().physicalTotals(q.manifest),components:q.manifest.components.map(c=>({side:c.side,profile:c.profile,quantity:c.quantity,scope:c.scope,group:p.componentGroups[c.id]}))}));}
 function setup(p){
  let box=details(p,"Prepare battle at a hostile contact"),s=w.state,contacts=ctx().S.contacts(s),hexes=[...new Set(contacts.map(c=>c.hex))];
  box.open=hexes.length>0&&!s.engagements.some(e=>e.status==="reserved");if(!hexes.length){put(box,"p","No hostile contact. Select your army and right-click an enemy army to engage it, or march into a hostile army's hex. Existing reserved battles are below.");}
  else{
   let h=select(box,"Encounter hex",hexes.map(x=>[x,x])),sys=select(box,"System",["LB","SBG","WotR"].map(x=>[x,x]),"SBG"),id=field(box,"Battle ID","battle-"+(s.engagements.length+1)),enc=put(box,"div"),body=put(box,"div");let touched=false;
   enc.className="encounter-assessment";
   // P12: encounter class from stance and awareness (DAW p.67 matrix); referee may override with a reason.
   function assess(){
    enc.replaceChildren();const P=root.EVSPlay;if(!P?.encounter)return;let e;try{e=P.encounter(w,h.value)}catch(x){put(enc,"p","Encounter assessment unavailable: "+x.message);return}
    put(enc,"h4","Encounter assessment");put(enc,"pre",P.encounterSummary(e));
    if(e.recommended&&["LB","SBG","WotR"].includes(e.recommended)&&!touched&&sys.value!==e.recommended){sys.value=e.recommended;groups()}
    const done=(w.recon?.encounters??[]).filter(x=>x.hex===h.value&&x.turn===e.turn);if(done.length)put(enc,"p","Already recorded this month: "+done.map(x=>x.class+(x.system?" ("+x.system+")":"")).join(", ")+".");
    const X=E.module("./encounter_matrix.cjs"),ov=details(enc,"Your ruling"),cls=select(ov,"Encounter class",[["","Use the matrix result"],...Object.entries(X.CLASSES).map(([k,v])=>[k,v.label])],""),osys=select(ov,"Ruleset",[["","Class default"],...Object.keys(X.SYSTEMS).map(k=>[k,X.SYSTEMS[k]])],""),why=field(ov,"Reason for override"),rg=select(ov,"Rearguard side (rearguard classes only)",[["","From stances / awareness"],["0","Side 0"],["1","Side 1"]],"");
    function settle(label){requireRef();const o=cls.value||osys.value||rg.value?{id:cls.value||undefined,system:osys.value||undefined,...(rg.value?{rearguardSide:Number(rg.value)}:{})}:null,r=P.settleEncounter(w,h.value,{override:o,reason:why.value});commit(r.next,r.summary+"\n\n"+label)}
    btn(enc,"Record classification",()=>settle("Record this encounter?"));
    // After a settled battle both sides are still in the hex: the referee decides who steps back.
    {const c=root.EVSPlay.contacts(w).find(c=>c.hex===h.value),x=c&&P.settledAt?.(w,c);if(x){put(enc,"p","Battle "+x.id+" here is settled. Decide what happens next before the campaign continues.");btn(enc,"After the battle: step the side that lost the field back",()=>{requireRef();const r=P.afterBattle(w,h.value);commit(r.next,r.summary+"\n\nApply these retreats?")})}}
    // P13: participants, reinforcements, objectives and exceptions without hand-picking lots.
    if(P.brief&&e.classification?.id!=="no-battle"){const bx=details(enc,"Battle brief and automatic participants"),muster=check(bx,"Confirm actual paired mounts for cavalry"),det=field(bx,"Armies in the vanguard or rearguard, if the class limits who fights (ids, comma separated)"),out=put(bx,"pre","");out.style.maxHeight="24rem";out.style.overflow="auto";
     const make=()=>P.brief(w,h.value,{system:sys.value,id:id.value,muster:muster.checked,detachments:det.value.trim()?det.value.split(",").map(x=>x.trim()).filter(Boolean):null}),show=()=>{try{out.textContent=P.briefText(make())}catch(x){out.textContent="Brief unavailable: "+x.message}};
     bx.addEventListener("toggle",()=>{if(bx.open)show()});muster.addEventListener("change",show);det.addEventListener("change",show);sys.addEventListener("change",()=>{if(bx.open)show()});
     btn(bx,"Reserve all participants",()=>{requireRef();const b=make();if(!b.request)throw Error("No automatic reservation: "+(b.exceptions.slice(-1)[0]??"see the brief"));if(b.exceptions.length&&!root.confirm("Reserve despite these points?\n- "+b.exceptions.join("\n- ")))return;reserve(b.request,b.request.musterEvidence??"")});
     btn(bx,"Print battle brief",()=>{const b=make(),esc=x=>String(x).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[c]),html="<!doctype html><meta charset=utf-8><title>Battle brief "+esc(b.hex)+"</title><pre style='font:12pt/1.4 serif;white-space:pre-wrap'>"+esc(P.briefText(b))+"</pre>",win=root.open?.("","_blank");if(!win){download("battle-brief-"+b.hex.replace(",","_")+".html",html);return}win.document.write(html);win.document.close();win.focus();win.print?.()});
     btn(bx,"Download battle brief (JSON)",()=>{const b=make(),{request,...rest}=b;download("battle-brief-"+b.hex.replace(",","_")+".json",{...rest,request:request?{request:request.request,groups:request.groups,componentGroups:request.componentGroups}:null})});
    }
    if(e.classification?.id==="no-battle"||!e.classification)btn(enc,"No battle: step back",()=>{if(!cls.value&&e.classification?.id!=="no-battle")cls.value="no-battle";settle("Record no battle and step the evading side back?")});
   }
   btn(box,"Use inspected hex",()=>{let x=hooks.location();if(!hexes.includes(x))throw Error("Select a hostile contact on the map");h.value=x;touched=false;assess();groups()});
   function groups(){
    body.replaceChildren();let names=root.EVSMapModel?.armyNames(s),nameOf=id=>names?.get(id)??id,gs=s.groups.filter(g=>g.hex===h.value),a=select(body,"Side 0 army",gs.map(g=>[g.id,nameOf(g.id)+" · "+g.id])),b=select(body,"Side 1 army",[]),lots=put(body,"div");
    function sides(){b.replaceChildren();for(let g of gs.filter(g=>g.owner!==gs.find(x=>x.id===a.value)?.owner)){let o=put(b,"option",nameOf(g.id)+" · "+g.id);o.value=g.id}b.value=b.children[0]?.value??"";renderLots()}
    function renderLots(){
     lots.replaceChildren();let selected=[],all=[];
     for(let [side,g] of [[0,a.value],[1,b.value]]){
      let ls=C().lots(w,{place:"group:"+g,status:"ready"});all.push(...ls.map(l=>({side,lotId:l.id,quantity:l.quantity,cohort:l.cohort})));
      put(lots,"h4","Side "+side+" — "+g);
      let rows=ls.filter(l=>l.cohort.kind==="ordinary"&&!l.cohort.roleStockId||sys.value!=="LB"&&l.cohort.roleStockId).map(l=>{let x=node("input");x.type="number";x.min=0;x.max=l.quantity;x.step=1;x.value=l.quantity;selected.push({side,lotId:l.id,x,max:l.quantity});return [root.EVSMapModel.troopName(l.cohort),l.cohort.role||l.cohort.code,l.quantity,x]});
      table(lots,["Profile","Role / class","Available","Send in"],rows);if(rows.length)put(lots,"p","Every available soldier fights unless you lower a number here.");
     }
     let scale=number(lots,"LB scale M",1,100000,1),rounding=select(lots,"LB rounding",[["strict","Strict"],["nearest","Nearest"]]),muster=check(lots,"Confirm actual paired mounts / packages"),evidence=field(lots,"Current muster evidence");
     let extra=details(lots,"Special assets / advanced configuration"),pk=area(extra,"Tabletop packages (explicit JSON array)",[]),cfg=area(extra,"Optional LB config (null = undeployed native counters)",null);
     pre(details(extra,"Local physical lot identities"),all.map(x=>({side:x.side,lotId:x.lotId,quantity:x.quantity,kind:x.cohort.kind,profile:x.cohort.profile,stockId:x.cohort.stockId,role:x.cohort.role})));
     put(extra,"p","Tabletop package: {primary:{lotId,quantity,side},id,evidence,crewParts:[{lotId,quantity}],trollParts,riderParts,draft:{lotId,quantity},horsesPerVehicle,parentEncounter}. Only applicable fields; engine validates all physical members.");
     const picks=()=>selected.map(x=>({side:x.side,lotId:x.lotId,quantity:integer(x.x)})).filter(x=>x.quantity),nativeOpts=()=>({M:integer(scale,1),rounding:rounding.value,muster:muster.checked});
     if(sys.value==="LB"){
      let deploy=details(lots,"Optional native pre-deployment");
      btn(deploy,"Generate native counter placement form",()=>{requireRef();let {C,ledger}=ctx(),plan=C.ordinaryRequest(w,ledger,"LB",id.value,h.value,picks(),nativeOpts()),form=put(deploy,"div"),AL=number(form,"Attack limit",4,5,3),startTurn=number(form,"Start turn",1,10,1),rows=[];
       for(let u of plan.allocation.units){let z=number(form,u.id+" · "+u.code+" · side "+u.side+" · zone (-1 = reserve)",-1,19,-1),f=select(form,"Facing",[[0,"North"],[1,"East"],[2,"South"],[3,"West"]],u.side?"0":"2");rows.push([u,z,f])}
       btn(form,"Use these placements",()=>{let config={startTurn:integer(startTurn,1),AL:integer(AL,3),units:rows.map(([u,z,f])=>{let n=integer(z,-1);return {...u,zone:n<0?null:n,facing:n<0?null:Number(f.value)}})};C.ordinaryRequest(w,ledger,"LB",id.value,h.value,picks(),{...nativeOpts(),config});cfg.value=J(config);form.remove();hooks.message("Native placement validated. Check the battle, then confirm it.")});
      });
     }
     btn(lots,"Check the battle",()=>{requireRef();let opts={...nativeOpts(),config:JSON.parse(cfg.value)||undefined};let {ledger,C}=ctx(),plan=sys.value==="LB"?C.ordinaryRequest(w,ledger,"LB",id.value,h.value,picks(),opts):C.tabletopRequest(w,ledger,sys.value,id.value,h.value,picks(),JSON.parse(pk.value),muster.checked);reserve(plan,evidence.value)});
    }
    a.addEventListener("change",sides);b.addEventListener("change",renderLots);sides()
   }
   h.addEventListener("change",()=>{touched=false;assess();groups()});sys.addEventListener("change",()=>{touched=true;groups()});assess();groups();
  }
  let adv=details(box,"Advanced source request / multi-army / adapted LB"),req=area(adv,"Canonical request, groups and componentGroups",{request:{system:"SBG",id:"battle-"+(s.engagements.length+1),day:s.day,location:hexes[0]??"",ordinary:[]},groups:[],componentGroups:{}}),ev=field(adv,"Current package muster evidence");
  btn(adv,"Inspect manifest and assign local groups",()=>{let q=JSON.parse(req.value),m=E.module("./unified_roster.cjs").buildManifest(E.module("./troop_grades.cjs").forCampaign(ctx().ledger,w.state),q.request);let gs=s.groups.filter(g=>g.hex===m.location);let d=put(adv,"div"),pairs=m.components.map(c=>[c,select(d,c.id+" · side "+c.side+" · "+c.profile+" × "+c.quantity,gs.map(g=>[g.id,g.id+" · "+g.owner]),q.componentGroups?.[c.id])]);btn(d,"Copy assignments into request",()=>{q.componentGroups=Object.fromEntries(pairs.map(([c,x])=>[c.id,x.value]));q.groups=[...new Set(Object.values(q.componentGroups))];req.value=J(q);d.remove()})});
  btn(adv,"Check this battle",()=>reserve(JSON.parse(req.value),ev.value));
 }
 function assessment(p,m,parts){
  let entries=[];
  for(let part of parts){let c=m.components.find(x=>x.id===part.componentId),d=details(p,"Side "+c.side+" · "+c.profile+" · "+part.quantity+" "+c.domain+(part.lineId?" · "+part.lineId:""));let evidence=field(d,"Evidence"),fields=B().allowed(c.domain).filter(k=>k!=="unassessed").map(k=>[k,number(d,k,0,part.quantity)]);entries.push({part,c,evidence,fields})}
  return ()=>entries.flatMap(({part,c,evidence,fields})=>{let counts=Object.fromEntries(fields.map(([k,x])=>[k,integer(x)]).filter(([k,v])=>v));if(!Object.keys(counts).length&&!evidence.value.trim())return [];if(!evidence.value.trim())throw Error("Evidence required for "+c.profile);if(Object.values(counts).reduce((a,b)=>a+b,0)>part.quantity)throw Error("Disposition exceeds component count");return [{componentId:c.id,counts,evidence:evidence.value,...(part.lineId?{lineId:part.lineId}:{})}]})
 }
 // Automatic roster plan: for each principal component pick the bulk source row (largest
 // item pool; matching role where the troops have one), pack as many whole items as the
 // physical troops fill, attach paired mounts, and keep each line only if the canonical
 // packer accepts it. Engines, chariots and mûmakil bring the crew and teams that came with them. Remainders stay as explicit residuals. Edit or extend lines afterwards.
 function autoPlan(m,scopeId,stock=w.state.roster){
  const P=ctx().P,refs=ctx().refs,system=m.scopes.find(x=>x.id===scopeId).system,cs=m.components.filter(c=>c.scope===scopeId),opts=P.options(m,scopeId,refs);
  const left=new Map(cs.map(c=>[c.id,c.quantity])),used=new Map(),plan=[],skipped=[],companion=new Set(["pairedMount","draft","crew","mount","marauderCrew"]);
  for(const c of [...cs].filter(c=>!companion.has(c.kind)&&c.part!=="companion").sort((a,b)=>b.quantity-a.quantity)){
   const choices=(opts.find(o=>o.componentId===c.id)?.choices??[]).filter(x=>x.points!==null).map(x=>({...x,ref:refs.find(r=>r.table===x.table&&r.line===x.line)})).filter(x=>x.ref)
    .sort((a,b)=>(c.role?(P.roleMatch(c.role,b.role)?1:0)-(P.roleMatch(c.role,a.role)?1:0):0)||b.itemsAvailable-a.itemsAvailable);
   const mounts=cs.filter(x=>x.kind==="pairedMount"&&x.riderComponent===c.id),team=c.part==="primary"?cs.filter(x=>x.assignment===c.assignment&&x.part==="companion"):[];let done=false,why="no priced "+system+" source row for "+c.profile;
   for(const x of choices){
    const key=x.table+":"+x.line,per=system==="SBG"?x.ref.dimensions:{personnel:0,creature:0,hardware:0,[x.ref.primaryDomain]:x.ref.size,...(x.ref.unit==="mounted"?{personnel:x.ref.size,creature:x.ref.size}:{})};
    const own=per[c.domain]||0;if(!own){why="source row does not count "+c.domain;continue}
    const mountPer=c.domain==="personnel"?per.creature||0:0,mountLeft=mounts.reduce((n,y)=>n+left.get(y.id),0);
    const crewed=team.length>0;
    const other=Object.entries(per).filter(([k,v])=>v&&k!==c.domain&&!(k==="creature"&&mountPer&&mounts.length)&&!(crewed&&team.some(y=>y.domain===k)));if(other.length){why=x.profile+" needs "+other.map(([k])=>k).join(", ")+" from other components";continue}
    let items=Math.min(Math.floor(left.get(c.id)/own),x.itemsAvailable-(used.get(key)??0),mountPer&&!crewed?Math.floor(mountLeft/mountPer):Infinity);
    // What each crew gives: the entry's own number of models in SBG, the whole crew in WotR.
    const crew=n=>{if(!crewed)return [];if(system==="WotR")return team.map(y=>({componentId:y.id,quantity:y.quantity*n/c.quantity}));
     return Object.entries(per).filter(([k,v])=>v&&k!==c.domain).flatMap(([k,v])=>{let need=v*n;const got=[];for(const y of team.filter(y=>y.domain===k)){const q=Math.min(need,left.get(y.id));if(q){got.push({componentId:y.id,quantity:q});need-=q}}return got})};
    while(items>0){
     const members=[{componentId:c.id,quantity:items*own},...crew(items)];let need=crewed?0:items*mountPer;
     for(const y of mounts){if(!need)break;const q=Math.min(need,left.get(y.id));if(q){members.push({componentId:y.id,quantity:q});need-=q}}
     let k=plan.length+1;while(plan.some(l=>l.id==="auto-"+k))k++;
     const line={id:"auto-"+k,items,members,reference:{table:x.table,line:x.line},roleEvidence:"Auto roster: "+(x.role??x.profile)+" chosen as the default representation of "+c.profile+"; edit if the referee rules otherwise"};
     try{const packed=P.pack(m,scopeId,refs,[...plan,line]);E.module("./unified_roster.cjs").validateRosterRoles(stock,m,packed,refs);plan.push(line);for(const mm of members)left.set(mm.componentId,left.get(mm.componentId)-mm.quantity);used.set(key,(used.get(key)??0)+items);done=true;break}
     catch(e){why=e.message;if(/capacity|overdraw/.test(e.message)&&items>1){items=Math.floor(items/2);continue}break}
    }
    if(done)break;
   }
   if(!done)skipped.push({id:c.id,quantity:c.quantity,component:c.profile+" (side "+c.side+", "+c.quantity+")",reason:why});
  }
  return {plan,skipped,residual:[...left].filter(([,n])=>n>0).map(([id,n])=>{const c=cs.find(x=>x.id===id);return {component:(c?.profile??id)+" (side "+c?.side+")",quantity:n}})};
 }
 function packing(p,d,scope){
  const m=d.fates.manifest,P=ctx().P,cs=m.components.filter(c=>c.scope===scope.id),opts=P.options(m,scope.id,ctx().refs),old=d.actions.filter(a=>a.kind==="pack"&&a.scope===scope.id).at(-1);
  let box=details(p,"Pack "+scope.system+" roster — source references or explicit recipes"),output=node("div"),plan=area(box,"Roster plan (editable JSON)",old?.plan??[]),principal=select(box,"Principal",cs.map(c=>[c.id,"Side "+c.side+" · "+c.profile+" · "+c.quantity+" "+c.domain])),editor=put(box,"div");
  function line(){
   editor.replaceChildren();let c=cs.find(x=>x.id===principal.value);if(!c)return;
   let choices=opts.find(x=>x.componentId===c.id).choices.filter(x=>x.points!==null),r=select(editor,"Source profile",[["","Manual / unpriced"],...choices.map((x,i)=>[String(i),x.profile+" · "+(x.role??x.options??"")+" · "+x.points+" pts · size "+x.companySize])]),n=number(editor,"Models / companies / items",1,c.quantity,1),role=field(editor,"Role / recipe evidence"),profile=field(editor,"Manual profile",c.profile),members=[];
   table(editor,["Same-side component","Available","Physical count"],cs.filter(x=>x.side===c.side).map(x=>{let inp=node("input");inp.type="number";inp.min=0;inp.max=x.quantity;inp.value=x.id===c.id?1:0;members.push([x,inp]);return [x.profile+" · "+x.kind+" · "+x.id,x.quantity,inp]}));
   btn(editor,"Add validated line to plan",()=>{let a=JSON.parse(plan.value),items=integer(n,1),ms=members.map(([x,v])=>({componentId:x.id,quantity:integer(v)})).filter(x=>x.quantity);if(!ms.some(x=>x.componentId===c.id))throw Error("Principal member required");let k=1;while(a.some(x=>x.id==="line-"+k))k++;let l={id:"line-"+k,items,members:ms};if(r.value!==""){let x=choices[Number(r.value)];l.reference={table:x.table,line:x.line};l.roleEvidence=role.value}else{l.profile=profile.value;l.reason=role.value;l.perItem=ms.map(x=>({componentId:x.componentId,quantity:x.quantity/items}))}a.push(l);P.pack(m,scope.id,ctx().refs,a);plan.value=J(a);hooks.message("Line validated; save the roster to keep the plan.")});
  }
  principal.addEventListener("change",line);line();
  const auto=put(box,"div");auto.className="auto-roster";put(auto,"p","Auto-generate packs every troop type into whole source-priced "+(scope.system==="SBG"?"models":"companies")+" using the default (bulk) role; then edit only the exceptions.");
  btn(auto,"Auto-generate roster",()=>{const a=autoPlan(m,scope.id);plan.value=J(a.plan);const r=P.pack(m,scope.id,ctx().refs,a.plan);output.replaceChildren();
   put(output,"p",a.plan.length+" lines · side 0: "+r.points[0].known+" pts · side 1: "+r.points[1].known+" pts. Review, then Keep roster in battle draft.");
   if(a.skipped.length)pre(details(output,a.skipped.length+" troop types need a manual line"),a.skipped);
   if(a.residual.length)pre(details(output,"Left over after whole "+(scope.system==="SBG"?"models":"companies")+" ("+a.residual.reduce((n,x)=>n+x.quantity,0)+")"),a.residual);
   hooks.message("Auto roster built: "+a.plan.length+" lines"+(a.skipped.length?"; "+a.skipped.length+" troop types need a manual line":"")+".")});
  btn(box,"Preview roster",()=>{let r=P.pack(m,scope.id,ctx().refs,JSON.parse(plan.value));E.module("./unified_roster.cjs").validateRosterRoles(w.state.roster,m,r,ctx().refs);output.replaceChildren();pre(output,r)});
  btn(box,"Keep roster in battle draft",()=>draft({kind:"pack",scope:scope.id,plan:JSON.parse(plan.value)},"Keep validated roster?"));box.append(output);
 }
 // Setup packet (P14): one printable / CSV / JSON packet per scope from the validated roster or LB
 // allocation. Table scale (or a points target) is a gameplay parameter for the packet only.
 function packetContext(d){const m=d.fates.manifest,rb=w.state.roster.battles.find(x=>x.id===activeId),h=w.state.hexes.find(x=>x.id===m.location);
  const base={sides:[0,1].map(i=>rb?.sides?.[i]?.length?rb.sides[i].join(" + "):"Side "+i),terrain:h?.terrain??null,date:root.document?.getElementById?.("date")?.textContent??null};
  // P14 polish: carry the encounter brief (class, objectives, stance and awareness, reinforcements) onto the sheet.
  let extra={};try{const P=root.EVSPlay;if(P?.brief){const b=P.brief(w,m.location,{system:d.fates.manifest.system??null,request:false}),rec=(w.recon?.encounters??[]).filter(x=>x.hex===m.location).pop();extra=P.packetContext(b);if(rec){const X=E.module("./encounter_matrix.cjs");extra.encounter=(X.CLASSES[rec.class]?.label??rec.class)+(rec.reason?" (referee: "+rec.reason+")":"")}}}catch{extra={}}
  const W=root.EVSWotRScenarios;if(d.scenario&&W){const s=W.sheet(d.scenario);extra.objectives=[s.title,...s.parts.flatMap(([t,l])=>l.map(y=>t+": "+y))];extra.objectivesNote=s.source}
  return {...base,...extra,sides:base.sides,terrain:base.terrain??extra.terrain??null,date:base.date??extra.date}}
 function setupPacket(p,d,r){
  const T=E.module("./tabletop_packet.cjs"),lb=!r,unit=lb?"counter":r.system==="SBG"?"model":"company",box=put(p,"div");box.className="roster-sheet-tools";
  put(box,"h4","Setup packet"+(lb?"":" — 1 "+unit+" on the table per N campaign "+T.plural(unit)));
  let scaleIn=lb?null:number(box,"Table scale N",1,100000,1),pts=lb?null:number(box,"…or fit the larger side to points (0 = use scale)",0,1000000,0),keep=lb?null:check(box,"Keep at least one of every profile");if(keep)keep.checked=true;
  const make=()=>{const ctx=packetContext(d);if(lb)return T.packet(d.fates.manifest,null,{context:ctx});const target=integer(pts,0);return T.tabletop(d.fates.manifest,r,{scale:integer(scaleIn,1),targetPoints:target||undefined,keepEveryProfile:keep.checked,context:ctx})};
  const warnResidual=x=>{const n=x.sides.reduce((a,s)=>a+(s.totals.residualTroops??s.totals.unrepresented??0),0);return !n||root.confirm(n+" physical troops are not represented in this packet (listed on the sheet). Continue?")};
  btn(box,"Print setup sheet",()=>{const x=make();if(!warnResidual(x))return;const html=T.html(x),win=root.open?.("","_blank");if(!win){download(activeId+"-"+x.scope+"-setup.html",html);return}win.document.write(html);win.document.close();win.focus();win.print?.();hooks.message("Setup sheet opened"+(x.system==="LB"?"":" at 1:"+x.scale)+".")});
  btn(box,"Download setup CSV",()=>{const x=make();download(activeId+"-"+x.scope+"-setup.csv",T.csv(x))});
  btn(box,"Download setup packet (JSON)",()=>{const x=make();download(activeId+"-"+x.scope+"-setup.json",x)});
  if(!lb){const preview=put(box,"p");btn(box,"Preview table counts",()=>{const x=make();preview.textContent="1:"+x.scale+" · "+x.sides.map(s=>(x.context.sides[s.side])+": "+s.totals.tableItems+" "+T.plural(unit)+", "+s.totals.tablePoints+" pts"+(s.totals.unpricedLines?" + "+s.totals.unpricedLines+" unpriced":"")).join(" · ")})}
 }
 function tabletop(p,d,scope){
  packing(p,d,scope);let r=d.rosters[scope.id];if(!r)return;
  table(p,["Side","Profile","Items","Known points"],r.lines.map(x=>[x.side,x.profile,x.items,x.points]));pre(details(p,"Roster totals and unrepresented residuals"),{points:r.points,residuals:r.residuals,notes:r.notes});btn(p,"Export tabletop roster",()=>{const n=r.residuals.reduce((a,x)=>a+x.quantity,0);if(n&&!root.confirm(n+" physical troops are not represented on this roster (left over or needing a manual line). Export anyway?"))return;download(activeId+"-"+scope.id+"-roster.json",r)});
  setupPacket(p,d,r);
  quickResult(p,d,scope,r);
  let box=details(p,"Record tabletop outcome"),pos=select(box,"Field possession",[["","Unresolved"],["0","Side 0"],["1","Side 1"]]),status=field(box,"Field status / evidence"),rem=[];
  for(let l of r.lines)rem.push([l.id,number(box,l.profile+" removed (not deaths)",0,l.items)]);
  let reports=assessment(box,d.fates.manifest,r.lines.flatMap(l=>l.members.map(x=>({...x,lineId:l.id})))),residuals=assessment(box,d.fates.manifest,r.residuals),withdraw=area(box,"Withdrawal records (optional canonical JSON array)",[]);
  btn(box,"Record explicit tabletop result",()=>draft({kind:"tabletop",scope:scope.id,event:{fieldPossession:pos.value===""?null:Number(pos.value),fieldStatus:status.value,removals:rem.map(([lineId,x])=>({lineId,removed:integer(x)})),reports:reports(),residualReports:residuals(),withdrawals:JSON.parse(withdraw.value)}},"Record outcome? Unreported physical members remain unavailable."));
 }
 // P15: enter the table's totals per side once; the campaign records, finalizes and previews the
 // one-time settlement in a single step (cancel discards all of it).
 function quickResult(p,d,scope,r){
  const R=E.module("./battle_result.cjs"),tot=R.totals(d.fates.manifest,r),rb=w.state.roster.battles.find(x=>x.id===activeId);
  let box=details(p,"Quick result: record totals and settle"),pos=select(box,"Quick field possession",[["","Unresolved"],["0","Side 0 holds the field"],["1","Side 1 holds the field"]]),ev=field(box,"Quick result evidence","Tabletop game result");
  const inputs=[0,1].map(side=>{const t=tot[side],name=rb?.sides?.[side]?.join(", ")??"Side "+side;put(box,"h4","Side "+side+" · "+name+" · engaged "+Object.entries(t).map(([k,v])=>v.toLocaleString("en-US")+" "+k).join(", "));
   const x={};for(const [k,label] of [["dead","Personnel killed"],["wounded","Personnel wounded"],["captured","Personnel captured"],["missing","Personnel missing"]])if(t.personnel)x[k]=number(box,label+" (side "+side+")",0,t.personnel);
   if(t.creature)x.creaturesDead=number(box,"Mounts/creatures killed (side "+side+")",0,t.creature);if(t.hardware)x.hardwareDestroyed=number(box,"Hardware destroyed (side "+side+")",0,t.hardware);
   x.survivors=select(box,"Other engaged troops (side "+side+")",[["ready","Ready"],["regrouping","Regrouping"],["unassessed","Leave unassessed"]]);return x});
  const reserves=check(box,"Troops held back return ready");reserves.checked=true;
  btn(box,"Record the result and check it",()=>{requireRef();const {C:Cx,ledger,refs}=ctx();
   const sides=inputs.map(x=>Object.fromEntries(Object.entries(x).filter(([k])=>k!=="survivors").map(([k,v])=>[k,integer(v)]))),q=R.quick(d.fates.manifest,r,{sides,survivors:inputs.map(x=>x.survivors.value)});
   let next=C().draft(w,activeId,{kind:"tabletop",scope:scope.id,event:{fieldPossession:pos.value===""?null:Number(pos.value),fieldStatus:ev.value,removals:[],reports:q.reports,residualReports:q.residualReports,withdrawals:[]}},refs),f=()=>next.drafts.find(x=>x.id===activeId).fates;
   if(f().scopes.some(x=>x.status==="open"))return hooks.commit(next,"Result recorded for "+scope.id+"; record the other open scopes, then settle.");
   if(!f().reserveAssessed)next=C().draft(next,activeId,{kind:"reserves",event:{reports:reserves.checked?f().manifest.components.filter(c=>c.scope==="reserve").map(c=>({componentId:c.id,counts:{ready:c.quantity},evidence:"Uncommitted reserve returns ready"})):[]}},refs);
   next=C().draft(next,activeId,{kind:"finalize"},refs);
   const custody=Object.fromEntries(f().rows.filter(x=>x.counts.captured).map(x=>[x.componentId,"unknown"]));
   hooks.preview(Cx.settle(next,ledger,refs,activeId,custody,{}),"Quick result for "+activeId+": recorded, finalized and settled once. Captives are held in unknown custody at the battlefield; reassign them with prisoner orders if needed.");
  });
 }
 function tactical(p,d){
  let m=d.fates.manifest,{M,A,Q}=C().tactical(m.config),session=d.transcript?M.replay(d.transcript):M.create(m.config),v=M.view(session);
  put(p,"h3","Lost Battles — turn "+v.turn+" · "+v.phase+" · side "+(v.side??v.nextSide)+" · commands "+v.commands);
  put(p,"p","Score "+J(v.score)+" · "+(v.ended?"Terminal; field loser "+v.fieldLoser:"In progress"));
  const grid=put(p,"div");grid.className="lb-grid";let command;
  for(let z of v.board.flat()){let tile=put(grid,"div");tile.className="lb-zone";put(tile,"strong","Zone "+z.zone+(z.terrain.length?" · "+z.terrain.join(", "):""));if(z.lead)put(tile,"small","Lead: "+z.lead);for(let u of z.units){let t=put(tile,"button",u.id+" "+u.code+" "+["↑","→","↓","←"][u.facing]+" "+u.status+(u.activated?" ✓":""));t.className="lb-side-"+u.side;t.disabled=v.ended;t.addEventListener("click",()=>{if(!command)return;run(()=>{let q=JSON.parse(command.value);if(q.kind!=="activate")q={kind:"activate",ids:[],actions:[],options:{mode:"normal"}};q.ids=q.ids.includes(u.id)?q.ids.filter(x=>x!==u.id):[...q.ids,u.id];command.value=J(q)})})}for(let g of z.generals)put(tile,"small","General "+g.id+" "+g.code)}
  pre(details(p,"Reserves, removed units, support and handoffs"),{undeployed:v.undeployed,removed:v.removed,support:v.specialSupport,packets:v.specialPackets,handoffs:v.handoffs,pending:v.pending});
  btn(p,"Export tactical transcript",()=>download(activeId+"-LB.json",M.exportSession(session)));
  if(v.ended){let box=details(p,"Record LB result"),reports=assessment(box,m,m.components.filter(c=>c.scope==="main").map(c=>({componentId:c.id,quantity:c.quantity}))),policy=select(box,"Casualty estimate",[["","Manual only"],...["low","medium","high"].map(x=>[x,x+" (provisional)"])]),withdraw=area(box,"Withdrawal records (optional)",[]),accept=check(box,"Explicitly accept provisional estimates for unreported eligible personnel");
   btn(box,"Inspect estimate",()=>{if(!policy.value)throw Error("Choose an estimate policy");pre(box,F().forecast(m,session.state,F().policy(policy.value)))});
   btn(box,"Record LB outcome",()=>draft({kind:"LB",event:{reports:reports(),withdrawals:JSON.parse(withdraw.value),...(policy.value?{estimatePolicy:F().policy(policy.value),acceptEstimatedFates:accept.checked}:{})}},"Record terminal tactical result?"));return}
  let ai=select(p,"AI controls",[["","Neither"],["0","Side 0"],["1","Side 1"],["0,1","Both"]],aiChoice),seed=number(p,"Dice seed (per command or batch)",diceSeed,4294967295),physical=check(p,"Enter physical combat dice instead of seeded rolls");physical.checked=usePhysicalDice;ai.addEventListener("change",()=>{aiChoice=ai.value});seed.addEventListener("change",()=>{diceSeed=integer(seed)});physical.addEventListener("change",()=>{usePhysicalDice=physical.checked});
  command=area(p,"Native command (board counters toggle activation selection)",{kind:session.state.phase==="ready"?"begin":session.state.pending?"attack":"activate",...(session.state.phase==="ready"?{roll:3,weatherRoll:3,options:{}}:session.state.pending?{}:{ids:[],actions:[],options:{mode:"normal"}})});
  let mode=select(p,"Activation mode",["normal","discount","double","triple","fastDeployment"].map(x=>[x,x])),zone=number(p,"Zone",session.state.side?17:2,19),face=select(p,"Facing",[["0","North"],["1","East"],["2","South"],["3","West"]],session.state.side?"0":"2");
  let unit=select(p,"Reserve / eligible unit",[["","Select"],...session.state.units.filter(x=>x.side===session.state.side&&!x.activated&&["fresh","spent"].includes(x.status)).map(x=>[x.id,x.id+" "+x.code+" @ "+(x.zone??"reserve")])]);
  function act(fn){let q=JSON.parse(command.value);if(q.kind!=="activate")q={kind:"activate",ids:[],actions:[],options:{}};q.options={...q.options,mode:mode.value};fn(q);command.value=J(q)}
  btn(p,"Toggle selected unit",()=>act(q=>{if(!unit.value)throw Error("Choose unit");q.ids=q.ids.includes(unit.value)?q.ids.filter(x=>x!==unit.value):[...q.ids,unit.value]}));
  for(let kind of ["deploy","turn","move","attack","exit"])btn(p,"Add "+kind,()=>act(q=>q.actions.push({kind,...(kind==="deploy"?{zone:integer(zone),facing:Number(face.value)}:kind==="turn"?{facing:Number(face.value)}:{})})));
  btn(p,"Clear activation",()=>{command.value=J({kind:"activate",ids:[],actions:[],options:{mode:mode.value}})});
  function ask(label,defaultValue){let x=root.prompt(label,defaultValue);if(x===null)throw Error("Cancelled. Nothing changed");return x}
  function settings(){aiChoice=ai.value;diceSeed=integer(seed);usePhysicalDice=physical.checked;let aiSides=ai.value?ai.value.split(",").map(Number):[],rng=A.dice((diceSeed+session.journal.length)>>>0),die=()=>{if(!physical.checked)return rng();let n=Number(ask("Physical D6 roll",""));if(!Number.isInteger(n)||n<1||n>6)throw Error("Expected D6 roll");return n};
   let human=(p,s,side)=>{let c=p.context,label="Side "+side+" · "+p.kind+"\n"+J(c);
    if(p.kind==="allOut"||p.kind==="rally")return root.confirm(label+"\nOK = yes, Cancel = no");
    let sample=p.kind==="attacker"?{id:c.choices[0]?.id,bonus:false}:p.kind==="advance"?(c.commander?{ids:[],commander:false}:[]):p.kind==="support"?null:c.eligible?.[0]?.id;
    return JSON.parse(ask(label+"\nEnter JSON decision (IDs as quoted strings).",J(sample)))
   };return {aiSides,die,human}}
  btn(p,"Prepare begin with dice",()=>{let o=settings();command.value=J({kind:"begin",roll:o.die(),weatherRoll:o.die(),options:{}})});
  btn(p,"Prepare attack resolution",()=>{command.value=J({kind:"attack"})});
  btn(p,"Prepare finish turn",()=>{command.value=J({kind:"finish"})});
  let gen=select(p,"Commander",[["","Select"],...session.state.generals.filter(x=>x.side===session.state.side&&x.status==="active"&&x.code[1]==="C").map(x=>[x.id,x.id])]);
  btn(p,"Prepare commander move",()=>{if(!gen.value)throw Error("Choose commander");command.value=J({kind:"commander",id:gen.value,zone:integer(zone)})});
  btn(p,"Preview activation",()=>pre(p,M.preview(session,JSON.parse(command.value))));
  btn(p,"Hint (not executed)",()=>{if(session.state.phase!=="acting"||session.state.pending)throw Error("Hint requires active turn without pending attack");command.value=J(A.select(session.state,{}).command)});
  function play(auto){requireRef();let o=settings(),copy=M.replay(M.exportSession(session));if(auto){if(!root.confirm("Execute AI actions until a human turn or battle end? Human defense prompts may still occur."))return;let n=Q.auto(copy,o);if(!n)throw Error("No AI action available")}else Q.apply(copy,JSON.parse(command.value),o);let next=C().draft(w,activeId,{kind:"transcript",document:M.exportSession(copy)},ctx().refs);hooks.commit(next,"The battle record is saved in the campaign.");}
  btn(p,"Execute command",()=>play(false));btn(p,"Run AI until human turn / battle end",()=>play(true));
 }
 function desk(p,d,b){
  let f=d.fates,m=f.manifest;
  put(p,"p","Reserved at "+b.hex+" · "+b.groups.join(", ")+" · "+(f.finalized?"Finalized":"In progress"));
  btn(p,"Export manifest",()=>download(activeId+"-manifest.json",m));
  pre(details(p,"Troops and what became of them"),{components:m.components,rows:f.rows});
  let sc=select(p,"Battle scope",f.scopes.map(x=>[x.id,x.id+" · "+x.system+" · "+x.status]),scopeId);if(!sc.value)sc.value=f.scopes[0].id;scopeId=sc.value;sc.addEventListener("change",()=>{scopeId=sc.value;render()});
  let scope=f.scopes.find(x=>x.id===scopeId);
  if(scope.status==="open"){
   if(scope.system==="LB"){tactical(p,d);if(d.fates.manifest.config)setupPacket(p,d,null);let imp=details(p,"Import native transcript (JSON)"),t=area(imp,"Transcript",{});btn(imp,"Validate and retain transcript",()=>draft({kind:"transcript",document:JSON.parse(t.value)},"Import validated transcript?"))}
   else tabletop(p,d,scope);
   let cancel=details(p,"Cancel this unplayed scope"),reports=assessment(cancel,m,m.components.filter(c=>c.scope===scope.id).map(c=>({componentId:c.id,quantity:c.quantity})));btn(cancel,"Cancel scope with explicit fates",()=>draft({kind:"cancel-scope",scope:scope.id,event:{reports:reports()}},"Cancel this scope? Unreported assets remain unassessed."));
  }
  if(!f.reserveAssessed&&!f.finalized){let box=details(p,"Troops held back"),reports=assessment(box,m,m.components.filter(c=>c.scope==="reserve").map(c=>({componentId:c.id,quantity:c.quantity})));btn(box,"Record reserve assessment",()=>draft({kind:"reserves",event:{reports:reports()}},"Record reserves? Unreported assets remain unavailable."))}
  if(!f.finalized)btn(p,"Finalize battle fates",()=>draft({kind:"finalize"},"Finalize all scopes and reserves? Unassessed assets stay unavailable."),!f.reserveAssessed||f.scopes.some(x=>x.status==="open"));
  if(f.finalized){let box=details(p,"Post finalized settlement to strategic campaign"),custody={},places={},rb=w.state.roster.battles.find(x=>x.id===activeId);
   for(let row of f.rows.filter(x=>x.counts.captured)){let c=m.components.find(x=>x.id===row.componentId),v=select(box,"Custodian · "+c.profile+" × "+row.counts.captured,[["unknown","Unknown"],...rb.sides[1-c.side].map(x=>[x,x])]),p2=select(box,"Local custody place",[["","None"]]);function options(){p2.replaceChildren();let list=[["","None"],...w.state.groups.filter(g=>g.hex===b.hex&&g.owner===v.value).map(g=>["group:"+g.id,g.id]),...w.state.sites.filter(s=>s.hex===b.hex&&s.owner===v.value).map(s=>["site:"+s.id,s.id])];for(let [id,label] of list){let o=put(p2,"option",label);o.value=id}p2.value=""}v.addEventListener("change",options);options();custody[c.id]=v;places[c.id]=p2}
   btn(box,"Export settlement",()=>download(activeId+"-settlement.json",F().exportSettlement(f)));
   btn(box,"Check the final result",()=>{requireRef();let cs=Object.fromEntries(Object.entries(custody).map(([k,v])=>[k,v.value])),ps=Object.fromEntries(Object.entries(places).filter(([k,v])=>cs[k]!=="unknown"&&v.value).map(([k,v])=>[k,v.value]));let {C,ledger,refs}=ctx();hooks.preview(C.settle(w,ledger,refs,activeId,cs,ps),"Post finalized settlement "+activeId+" exactly once. Retreat, occupation and capture-site are separate strategic orders.\n"+J(f.rows))})
  }
  btn(p,"Cancel the whole battle",()=>{requireRef();hooks.preview(E.order(w,{kind:"cancel-battle",battleId:activeId}),"Cancel the whole battle and drop what was entered?")})
 }
 // The three-step guide sits on top; the full desk stays below it, folded, for special cases.
 const guide=root.EVSBattleGuide&&root.EVSPlay?root.EVSBattleGuide.create({put,btn,field,number,select,details,check,autoPlan,setupPacket},{names:hooks.names,commit:(candidate,message,report)=>{requireRef();hooks.commit(candidate,message,report)},open:id=>{activeId=id;scopeId="main"},rerender:()=>render(),settle:()=>{hooks.message?.("The computer settles battles between the other sides from now on. Press Continue.");render()}}):null;
 let moreOpen=false;
 function render(){
  host.replaceChildren();if(!w){put(host,"p","Load a campaign to prepare battles.");return}if(locked||w.actor!==null){put(host,"p","To use the battle desk, set Control to Referee, and confirm or cancel the plan below the map.");return}
  let battles=w.state.engagements.filter(b=>b.status==="reserved");if(battles.length&&!battles.some(b=>b.id===activeId))activeId=battles[0].id;
  if(guide){run(()=>guide.render(host,w,{battles,activeId,contacts:root.EVSPlay.contacts(w),location:hooks.location()}));const more=details(host,"More options");more.id="battle-more";more.open=moreOpen;more.addEventListener("toggle",()=>{moreOpen=more.open});full(more,battles)}else full(host,battles)
 }
 function full(host,battles){
  setup(host);if(!battles.length){put(host,"p","No reserved battles.");return}
  let sel=select(host,"Reserved battle",battles.map(b=>[b.id,b.id+" · "+b.hex]),activeId);sel.addEventListener("change",()=>{activeId=sel.value;scopeId="main";render()});let b=battles.find(x=>x.id===activeId),d=w.drafts.find(x=>x.id===activeId);
  if(!d)btn(host,"Open battle draft",()=>{requireRef();hooks.commit(C().startDraft(w,activeId),"Battle draft opened.")});else desk(host,d,b)
 }
 return {unattended:(world,hex,estimates=true)=>guide?.unattended(world,hex,estimates)??null,open(id){requireRef();if(!w.state.engagements.some(b=>b.id===id&&b.status==="reserved"))throw Error("Reserved battle required");activeId=id;scopeId="main";render()},update(workspace,pending){w=workspace;locked=pending;if(last===w&&lastLock===locked)return;last=w;lastLock=locked;render()}};
}
root.EVSBattles={create};
})(globalThis);
