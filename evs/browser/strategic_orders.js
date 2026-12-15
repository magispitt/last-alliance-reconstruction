/* v58a: form-driven strategic orders. All legality and execution delegated to EVS.order. */
(function(root){
"use strict";
const E=root.EVS,M=root.EVSMapModel;
const specs={
 march:"March army",retreat:"Retreat army",occupy:"Occupy cleared hex",form:"Form army",recruit:"Recruit local reserves",transfer:"Transfer physical lots",split:"Split army",merge:"Merge armies",disband:"Disband army",load:"Load supplies",unload:"Unload supplies",freight:"Send freight",depot:"Establish forward depot",garrison:"Form emergency garrison",siege:"Begin siege","lift-siege":"Lift siege","surrender-site":"Adjudicate surrender","capture-site":"Capture cleared settlement",relation:"Set basic relationship",permission:"Grant transit / supply",draft:"Register external draft animals",disposition:"Adjudicate asset status",prisoner:"Resolve captive custody",schedule:"Schedule recovery","cancel-plan":"Cancel recovery plan",deploy:"Initial placement (setup)",seal:"Seal initial setup","cancel-battle":"Cancel battle reservation"
};
const mobile=["ready","regrouping","wounded","damaged","disabled"],referee=new Set(["relation","surrender-site","capture-site","prisoner","seal","cancel-battle"]);
const assert=(x,m)=>{if(!x)throw Error(m)},num=(n,min=0)=>{let v=Number(n);assert(n!==""&&Number.isSafeInteger(v)&&v>=min,"Enter a whole number of at least "+min);return v};
function planMarch(w,group,to){
 const s=w.state,S=E.context().S,g=s.groups.find(x=>x.id===group);assert(g,"Choose an army");
 const r=S.route(s,g.owner,g.hex,to);assert(r?.edges,"No permitted nontrivial route to destination");
 let path=[],cost=0,demand=S.demand(s,g),budget=Math.min(s.rules.movement-g.spent,s.rules.monthDays-g.marchDays);
 for(let i=1;i<r.path.length;i++){let n=S.edge(s,r.path[i-1],r.path[i]);if(cost+n>budget||(cost+n)*demand>g.stock)break;cost+=n;path.push(r.path[i])}
 assert(path.length,"No affordable step this month: check movement and carried supplies");
 return {route:r,path,cost,food:cost*demand,demand};
}
function routeFreight(w,a,b){
 const s=w.state,S=E.context().S,r=S.route(s,a.owner,a.hex,b.hex,{freight:true});assert(r?.edges,"No permitted freight route");assert(r.edges<=s.rules.freightRange,"Route exceeds freight range ("+s.rules.freightRange+" hexes)");return r
}
function summarize(w,next){
 const a=w.state,b=next.state,e=b.events.at(-1),lines=[specs[e.kind]??e.kind,"Turn "+a.turn+" · "+e.reason];
 const compare=(before,after,fields,label)=>{for(const x of after){let old=before.find(y=>y.id===x.id);if(!old){lines.push(label+" "+x.id+" created at "+(x.hex??"—"));old={}}const delta=fields.filter(k=>old[k]!==x[k]).map(k=>k+" "+(old[k]??"—")+" → "+(x[k]??"—"));if(delta.length)lines.push(label+" "+x.id+": "+delta.join("; "))}for(const x of before)if(!after.some(y=>y.id===x.id))lines.push(label+" "+x.id+" removed")};
 compare(a.groups,b.groups,["hex","stock","capacity","spent","marchDays","shortage"],"Army");compare(a.sites,b.sites,["owner","stock","capacity","recruited"],"Site");
 if(e.kind==="march")lines.push("Actual march: "+e.traversed.join(" → ")+(e.halted?" (halted by contact)":""));
 if(e.moves?.length){lines.push("Explicit lot quantities: "+M.fmt(e.moves.reduce((n,x)=>n+x.quantity,0))+" across "+e.moves.length+" lots");for(const m of e.moves){const l=a.roster.lots.find(x=>x.id===m.lotId),c=a.roster.cohorts.find(x=>x.id===l?.cohortId);lines.push("  "+m.quantity+" × "+(c?.label??c?.profile??m.lotId)+" · "+(l?.status??"")+" @ "+(l?.place??"unplaced")+(m.to?" → "+m.to:""))}}
 if(e.quantity!==undefined)lines.push("Quantity: "+M.fmt(e.quantity));
 for(const k of ["evidence","transportEvidence","relation","a","b","actor","owner","transit","supply","stockId","status","planId","siege","toPlace","newOwner"])if(e[k]!==undefined)lines.push(k+": "+e[k]);
 if(e.plans?.length)for(const p of e.plans)lines.push("Recovery "+p.id+": "+p.quantity+" to "+p.to+" on day "+p.due);
 const totals=s=>{let m={};for(const l of s.roster.lots){let key=l.owner+" / "+l.status;m[key]=(m[key]??0)+l.quantity}return m},x=totals(a),y=totals(b);
 for(const key of new Set([...Object.keys(x),...Object.keys(y)]))if((x[key]??0)!==(y[key]??0))lines.push(key+": "+M.fmt(x[key]??0)+" → "+M.fmt(y[key]??0));
 if(a.sieges.length!==b.sieges.length||JSON.stringify(a.sieges)!==JSON.stringify(b.sieges))lines.push("Sieges: "+b.sieges.map(z=>z.id+" "+z.status).join(", "));
 if(e.kind==="diplomacy"){const D=E.module("./diplomacy.cjs"),r=e.result;lines.push("Diplomatic "+e.action+" · "+(r.outcome??"recorded"));if(r.total!==null&&r.total!==undefined)lines.push("Dice: "+e.dice.join(" + ")+"; modifier "+r.modifier+"; total "+r.total);lines.push("Goodwill → "+D.attitudes[r.attitudeAfter+2]+" ("+r.attitudeAfter+")");if(e.terms)lines.push("Terms: "+e.terms);if(r.agreement)lines.push("Participation: "+D.levels[e.level]+"; review turn "+(e.expires??"unscheduled"));for(const x of b.relations){let old=a.relations.find(y=>[y.a,y.b].includes(x.a)&&[y.a,y.b].includes(x.b));if(old?.kind!==x.kind)lines.push(x.a+" / "+x.b+": "+(old?.kind??"neutral")+" → "+x.kind)}for(const x of b.permissions){let old=a.permissions.find(y=>y.actor===x.actor&&y.owner===x.owner);if(old?.transit!==x.transit||old?.supply!==x.supply)lines.push(x.actor+" in "+x.owner+": transit "+x.transit+", supply "+x.supply)}}
 const contacts=E.context().S.contacts(b);if(contacts.length)lines.push("Hostile contacts: "+contacts.map(c=>c.hex).join(", "));
 return lines.join("\n");
}
function create(panel,hooks){
 const doc=document,el=(tag,text)=>{let n=doc.createElement(tag);if(text!==undefined)n.textContent=text;return n},btn=(text,fn)=>{let n=el("button",text);n.type="button";n.addEventListener("click",fn);return n};
 let base=null,kind="march",form=null,fields={},moves=[],route=null,context=null;
 const select=el("select"),body=el("div"),notice=el("p"),routeInfo=el("p"),preview=btn("Preview order",submit),reset=btn("Reset form",()=>render());
 select.id="order-kind";body.id="order-fields";notice.id="order-error";notice.setAttribute("role","status");routeInfo.id="route-info";preview.id="order-preview";
 panel.append(select,body,routeInfo,notice,preview,reset);
 select.addEventListener("change",()=>{kind=select.value;render()});
 function row(label,input){let l=el("label");l.className="order-field";l.append(el("span",label),input);body.append(l);return input}
 function choice(key,label,options,preferred,onChange){
  const s=el("select");s.id="order-"+key;for(const [v,t] of options){let o=el("option",t);o.value=v;s.append(o)}
  if(options.some(x=>x[0]===preferred))s.value=preferred;else s.value=options[0]?.[0]??"";
  fields[key]=s;row(label,s);if(onChange)s.addEventListener("change",onChange);return s
 }
 function input(key,label,value="",type="text",min=0,max){
  const n=el("input");n.id="order-"+key;n.type=type;n.value=String(value);if(type==="number"){n.min=String(min);n.step="1";if(max!==undefined)n.max=String(max)}
  fields[key]=n;row(label,n);return n
 }
 const value=k=>fields[k]?.value??"",quantity=(k,min=0)=>num(value(k),min),required=k=>{let v=value(k).trim();assert(v,"Required: "+k);return v};
 function check(key,label,checked=false){const n=el("input");n.id="order-"+key;n.type="checkbox";n.checked=checked;fields[key]=n;row(label,n);return n}
 function lots(items,label="Choose physical lots"){
  let title=el("h3",label+" ("+items.length+")"),table=el("div");table.className="order-lots";body.append(title,table);moves=[];
  for(const l of items){let n=el("input");n.type="number";n.min="0";n.max=String(l.quantity);n.step="1";n.value="0";n.setAttribute("aria-label","Quantity for "+l.cohort.label+" "+l.id);
   const line=el("label");line.className="lot-choice";line.append(el("span",(l.cohort.label??l.cohort.profile)+" · "+l.status+" · "+M.fmt(l.quantity)+" available"),n);table.append(line);moves.push({lot:l,input:n})}
  if(!items.length)table.append(el("p","No eligible lots here. Choose another location or order."));
  const actions=el("div");actions.className="order-actions";actions.append(btn("Select all",()=>{for(const x of moves)x.input.value=String(x.lot.quantity)}),btn("Clear",()=>{for(const x of moves)x.input.value="0"}));body.append(actions)
 }
 function selectedMoves(){const a=moves.map(x=>({lotId:x.lot.id,quantity:num(x.input.value||"0")})).filter(x=>x.quantity>0);assert(a.length,"Select at least one lot quantity");for(const m of a)assert(m.quantity<=moves.find(x=>x.lot.id===m.lotId).lot.quantity,"Selected quantity exceeds lot");return a}
 function render(keep={}){
  body.replaceChildren();notice.textContent="";routeInfo.textContent="";fields={};moves=[];route=null;hooks.route([],[]);
  if(!base)return;const s=base.state,C=E.context().C,S=E.context().S,actor=base.actor,own=x=>!actor||x.owner===actor,allLots=C.lots(base),gs=s.groups.filter(own),ds=s.sites.filter(own);
  const labelG=g=>g.id+" · "+g.owner+" @ "+g.hex,labelD=d=>(d.name??d.id)+" · "+d.owner+" @ "+d.hex;
  const opts=(a,label)=>a.map(x=>[x.id,label(x)]),preferred=(key,defaultVal)=>keep[key]??defaultVal;
  const changed=()=>render(Object.fromEntries(Object.entries(fields).map(([k,n])=>[k,n.value])));
  const group=(key="group",list=gs,label="Army")=>{let n=choice(key,label,opts(list,labelG),preferred(key,context?.type==="army"?context.id:undefined),changed);return list.find(x=>x.id===n.value)};
  const site=(key="site",list=ds,label="Settlement")=>{let n=choice(key,label,opts(list,labelD),preferred(key,context?.type==="site"?context.id:undefined),changed);return list.find(x=>x.id===n.value)};
  const places=[...gs.map(g=>({id:"group:"+g.id,hex:g.hex,owner:g.owner,label:labelG(g)})),...ds.map(d=>({id:"site:"+d.id,hex:d.hex,owner:d.owner,label:labelD(d)}))];
  const at=(p,status,owner)=>allLots.filter(l=>l.place===p&&status.includes(l.status)&&(!owner||l.owner===owner));
  const evidence=(label="Evidence / referee rationale")=>input("evidence",label,preferred("evidence",""));
  let g,d,a,b,l,z;
  if(referee.has(kind)&&actor){notice.textContent="Switch to Referee to issue this joint order.";return}
  if(s.phase!=="setup"&&["deploy","seal"].includes(kind)){notice.textContent="Initial setup is already sealed.";return}
  switch(kind){
   case "march":
    g=group();if(!g)break;input("to","Destination hex (q,r) — click map or type",preferred("to",g.hex));body.append(btn("Use selected map hex",()=>{let h=hooks.location();if(h)fields.to.value=h;else notice.textContent="Select a hex first."}));
    body.append(btn("Calculate route",()=>{try{route=planMarch(base,g.id,value("to").replace(/\s/g,""));fields.steps.max=String(route.path.length);fields.steps.value=String(route.path.length);routeInfo.textContent=route.route.edges+" hexes / "+route.route.nominalMiles+" miles total; "+route.path.length+" affordable this month, "+route.cost+" movement, "+M.fmt(route.food)+" food.";hooks.route(route.route.path,route.path)}catch(e){notice.textContent=e.message;hooks.route([],[])}}));
    input("steps","Hexes to march (0 = maximum affordable)",preferred("steps",0),"number");
    if(at("group:"+g.id,mobile).some(l=>l.cohort.domain==="hardware"))input("transportEvidence","Feasible hardware transport evidence",preferred("transportEvidence",""));
    break;
   case "retreat":g=group();if(g){const h=s.hexes.find(x=>x.id===g.hex);choice("to","Adjacent retreat hex",opts(s.hexes.filter(x=>S.dist(x,h)===1),x=>x.id+" · "+x.terrain+" · "+(x.owner??"unassigned")),preferred("to"));}break;
   case "occupy":group();break;
   case "form":case "garrison":d=site();if(d){input("newGroup","New army ID",preferred("newGroup","army-"+(s.events.length+1)));input("capacity","Carrying capacity",preferred("capacity",10000),"number");input("stock","Initial food",preferred("stock",0),"number");lots(at("site:"+d.id,["ready","regrouping","wounded","damaged"],d.owner))}break;
   case "recruit":case "deploy":d=site();if(d){evidence();lots(kind==="deploy"?allLots.filter(l=>!l.place&&l.owner===d.owner&&["inactive","ready"].includes(l.status)):at("site:"+d.id,["inactive"],d.owner));if(kind==="recruit")routeInfo.textContent="Recruitment remaining: "+M.fmt(d.recruitCap-d.recruited)}break;
   case "transfer":{let x=choice("from","Origin",opts(places,p=>p.label),preferred("from",context?.type==="army"?"group:"+context.id:context?.type==="site"?"site:"+context.id:undefined),changed);a=places.find(p=>p.id===x.value);if(a){choice("to","Co-located destination",opts(places.filter(p=>p.id!==a.id&&p.owner===a.owner&&p.hex===a.hex),p=>p.label),preferred("to"));lots(at(a.id,mobile,a.owner))}}break;
   case "split":g=group();if(g){input("newGroup","Detachment ID",preferred("newGroup","detachment-"+(s.events.length+1)));input("capacity","Transferred capacity",preferred("capacity",Math.floor(g.capacity/2)),"number",1,g.capacity);input("stock","Transferred food",preferred("stock",Math.floor(g.stock/2)),"number",0,g.stock);lots(at("group:"+g.id,mobile,g.owner))}break;
   case "merge":g=group();if(g)group("into",gs.filter(x=>x.id!==g.id&&x.hex===g.hex&&x.owner===g.owner),"Merge into");break;
   case "load":case "unload":case "disband":g=group();if(g){d=site("site",ds.filter(x=>x.hex===g.hex),"Co-located site");if(kind!=="disband")input("quantity","Food quantity",preferred("quantity",1),"number",1)}break;
   case "freight":a=site("from",ds,"Source depot");if(a){b=site("to",ds.filter(x=>x.id!==a.id),"Destination depot");input("quantity","Food quantity",preferred("quantity",1),"number",1,a.stock);if(b)body.append(btn("Calculate freight route",()=>{try{let r=routeFreight(base,a,b);routeInfo.textContent=r.edges+" hexes · "+r.cost+" route cost";hooks.route(r.path,r.path.slice(1))}catch(e){notice.textContent=e.message}}))}break;
   case "depot":g=group();if(g){input("newSite","New depot ID",preferred("newSite","depot-"+(s.events.length+1)));input("capacity","Capacity",preferred("capacity",10000),"number",1);input("stock","Initial food",preferred("stock",0),"number");evidence()}break;
   case "siege":case "capture-site":case "surrender-site":g=group();if(g){d=site("site",s.sites.filter(x=>x.hex===g.hex),"Local settlement");if(kind==="siege")input("siege","Siege ID",preferred("siege","siege-"+(s.events.length+1)));else evidence();if(kind==="surrender-site"&&d){let local=new Set([...s.groups.filter(x=>x.hex===d.hex).map(x=>"group:"+x.id),...s.sites.filter(x=>x.hex===d.hex).map(x=>"site:"+x.id)]);lots(allLots.filter(l=>local.has(l.place)&&l.owner===d.owner&&[...mobile,"inactive"].includes(l.status)&&l.cohort.domain!=="nonfield"&&l.cohort.kind!=="administrative"))}}break;
   case "lift-siege":choice("siege","Active siege",opts(s.sieges.filter(x=>x.status==="active"&&(!actor||actor===x.attacker)),x=>x.id+" · "+x.site),preferred("siege"));break;
   case "relation":choice("a","Faction A",s.factions.map(x=>[x,x]),preferred("a",context?.type==="faction"?context.id:undefined),changed);choice("b","Faction B",s.factions.filter(x=>x!==value("a")).map(x=>[x,x]),preferred("b"));choice("relation","Relationship",["hostile","neutral","allied"].map(x=>[x,x]),preferred("relation","neutral"));evidence();break;
   case "permission":choice("owner","Granting faction",(actor?[actor]:s.factions).map(x=>[x,x]),preferred("owner"),changed);choice("actor","Receiving faction",s.factions.filter(x=>x!==value("owner")).map(x=>[x,x]),preferred("actor"),changed);{let prior=s.permissions.find(p=>p.owner===value("owner")&&p.actor===value("actor"));check("transit","Allow military transit",prior?.transit??false);check("supply","Allow supply",prior?.supply??false);}evidence();break;
   case "draft":d=site();if(d){input("stockId","External stock ID",preferred("stockId","draft-"+(s.events.length+1)));input("quantity","Draft animals",preferred("quantity",1),"number",1);evidence("External stock provenance (referee adjudication)")}break;
   case "disposition":case "prisoner":case "schedule":{
    const eligible=allLots.filter(l=>l.place&&(kind==="prisoner"?l.status==="captured":own(l)&&(kind==="schedule"?["wounded","regrouping","damaged"].includes(l.status):!["committed","captured","dead","destroyed"].includes(l.status))));
    const n=choice("lotId","Physical lot",opts(eligible,l=>(l.cohort.label??l.cohort.profile)+" · "+l.owner+" · "+l.status+" · "+l.quantity+" @ "+l.place),preferred("lotId"),changed);l=eligible.find(x=>x.id===n.value);if(!l)break;
    input("quantity","Quantity",preferred("quantity",l.quantity),"number",1,l.quantity);evidence();
    if(kind==="schedule"){input("planId","Recovery plan ID",preferred("planId","recovery-"+(s.events.length+1)));input("due","Due campaign day",preferred("due",s.day+30),"number",s.day);routeInfo.textContent="Recovery to "+({wounded:"regrouping",regrouping:"ready",damaged:"ready"})[l.status]}
    else{const allowed=E.module("./battle_components.cjs").allowed(l.cohort.domain).filter(x=>x!=="captured"&&x!==l.status&&(kind!=="prisoner"||x!=="unassessed"));choice("status","Resulting status",(kind==="disposition"?["inactive",...allowed].filter(x=>x!==l.status):allowed).map(x=>[x,x]),preferred("status"));
     if(kind==="prisoner"){if(l.cohort.domain==="hardware"&&l.custodian!=="unknown")check("appropriation","Appropriate captured hardware (explicit referee decision)");choice("toPlace","Local custody destination",opts(places,p=>p.label),preferred("toPlace"))}
    }break}
   case "cancel-plan":choice("planId","Pending recovery plan",opts(s.roster.plans.filter(p=>p.status==="pending"&&(!actor||s.roster.lots.find(l=>l.id===p.lotId)?.owner===actor)),p=>p.id+" · "+p.quantity+" due "+p.due),preferred("planId"));break;
   case "cancel-battle":choice("battleId","Reserved battle",opts(s.engagements.filter(x=>x.status==="reserved"),x=>x.id+" @ "+x.hex),preferred("battleId"));break;
  }
  if(!body.children.length&&kind!=="seal"&&!notice.textContent)notice.textContent="No eligible location or stock. Select another order or faction.";
 }
 function build(){
  const s=base.state,e={kind,reason:"Browser strategic order: "+specs[kind]},g=s.groups.find(x=>x.id===value("group")),d=s.sites.find(x=>x.id===value("site"));
  const pick=(...keys)=>{for(const k of keys)e[k]=required(k)},quant=(...keys)=>{for(const k of keys)e[k]=quantity(k)},evidence=()=>{e.evidence=required("evidence")};
  switch(kind){
   case "march":pick("group");{const p=planMarch(base,g.id,required("to").replace(/\s/g,"")),n=quantity("steps")||p.path.length;assert(n<=p.path.length,"Requested steps exceed affordable route");e.path=p.path.slice(0,n);if(fields.transportEvidence)e.transportEvidence=required("transportEvidence");hooks.route(p.route.path,e.path)}break;
   case "retreat":pick("group","to");break;case "occupy":pick("group");break;
   case "form":case "garrison":pick("site");e.group=required("newGroup");quant("capacity","stock");e.moves=selectedMoves();break;
   case "recruit":case "deploy":pick("site");evidence();e.moves=selectedMoves();break;
   case "transfer":pick("from","to");e.moves=selectedMoves();break;
   case "split":pick("group","newGroup");quant("capacity","stock");e.moves=selectedMoves();break;
   case "merge":pick("group","into");break;
   case "disband":case "load":case "unload":pick("group","site");if(kind!=="disband")e.quantity=quantity("quantity",1);break;
   case "freight":pick("from","to");e.quantity=quantity("quantity",1);e.path=routeFreight(base,s.sites.find(x=>x.id===e.from),s.sites.find(x=>x.id===e.to)).path;hooks.route(e.path,e.path.slice(1));break;
   case "depot":pick("group");e.site=required("newSite");quant("capacity","stock");evidence();break;
   case "siege":pick("group","site","siege");break;
   case "capture-site":case "surrender-site":pick("group","site");evidence();if(kind==="surrender-site")e.moves=selectedMoves();break;
   case "lift-siege":pick("siege");e.actor=s.sieges.find(x=>x.id===e.siege).attacker;break;
   case "relation":pick("a","b","relation");evidence();break;
   case "permission":pick("owner","actor");e.transit=fields.transit.checked;e.supply=fields.supply.checked;evidence();break;
   case "draft":pick("site","stockId");e.faction=d.owner;e.quantity=quantity("quantity",1);evidence();break;
   case "disposition":e.moves=[{lotId:required("lotId"),quantity:quantity("quantity",1),to:required("status")}];evidence();break;
   case "prisoner":pick("lotId","status","toPlace");e.quantity=quantity("quantity",1);if(fields.appropriation?.checked)e.newOwner=s.roster.lots.find(l=>l.id===e.lotId).custodian;evidence();break;
   case "schedule":{const id=required("lotId"),l=s.roster.lots.find(x=>x.id===id);e.plans=[{id:required("planId"),lotId:id,quantity:quantity("quantity",1),to:({wounded:"regrouping",regrouping:"ready",damaged:"ready"})[l.status],due:quantity("due",s.day),evidence:required("evidence")}];break}
   case "cancel-plan":pick("planId");break;case "cancel-battle":pick("battleId");break;case "seal":break;
   default:throw Error("Unsupported order");
  }return e
 }
 function submit(){try{notice.textContent="";assert(base&&!hooks.pending(),"Cancel or commit the current preview first.");const e=build();hooks.preview(e)}catch(e){notice.textContent=e.message}}
 function update(w,sel,pending){
  const changed=w!==base;if(changed){base=w;context=sel;select.replaceChildren();if(w)for(const [k,label] of Object.entries(specs)){if(["deploy","seal"].includes(k)&&w.state.phase!=="setup")continue;const n=el("option",label);n.value=k;select.append(n)}select.value=kind;if(!select.value){kind="march";select.value=kind}render()}
  const locked=!w||pending;select.disabled=locked;preview.disabled=locked;reset.disabled=locked;for(const n of body.querySelectorAll("input,select,button"))n.disabled=locked;
 }
 return {update,selection(sel,hex){context=sel;if(kind==="march"&&fields.to&&hex){fields.to.value=hex;hooks.route([],[]);routeInfo.textContent=""}},use(sel){context=sel;hooks.route([],[]);render()},setKind(k,values={}){if(specs[k]){kind=k;select.value=k;render(values)}},build,submit};
}
root.EVSOrders=Object.freeze({specs,planMarch,routeFreight,summarize,create});
})(globalThis);
