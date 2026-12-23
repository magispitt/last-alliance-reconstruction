"use strict";
// Structured advanced source request editor. All data is still checked by
// the authoritative tactical manifest builder; no automatic asset creation.
const K=require("./campaign_commitment.cjs"),U=require("./unified_roster.cjs"),C=require("./campaign_player.cjs"),Grades=require("./troop_grades.cjs");
const cp=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)},badKey=k=>["__proto__","prototype","constructor"].includes(k);
function skeleton(system,id,day,hex){
 const base={system,id,day,location:hex,ordinary:[],specialCommitments:[],specialAllocations:[],options:{embeddedLinks:{},draftTeams:{},escortLinks:{},handoffGroups:{},handoffLinks:{}}};
 if(system!=="LB")return base;
 return {system,reservation:{id,day,location:hex,reason:"Manual advanced battle",commitments:[]},scale:{M:1,rounding:"strict",maxDistortion:.2},config:{startTurn:1,AL:4,units:[],generals:[],terrain:{},keyZones:[7,12],campZones:[null,null]},specialRequest:{M:1,commitments:[],allocations:[]},options:base.options}
}
const templates={
 "Ordinary commitment":{stockId:"",quantity:1,side:0},
 "Special commitment":{stockId:"",quantity:1,side:0,locationEvidence:"Explicit local ready asset",mobilizationConfirmed:true},
 "Special allocation":{id:"",mode:"encounter",side:0,parts:[],system:"SBG",reason:"Manual local assignment"},
 "Asset part":{stockId:"",quantity:1},
 "Native counter":{id:"",code:"AHI",side:0,zone:null,facing:null},
 "Named general":{id:"",code:"IC",side:0,zone:null},
 "Physical membership link":{componentId:"",quantity:1},
 "Draft stock":{stockId:"",quantity:2,faction:"",evidence:"Explicit registered local draft stock"}
};
function allocation(ledger,request){ok(request.system==="LB","LB request required");let r=request.reservation;return K.allocate(K.reserve(K.create(ledger,{assumption:"Preview only",day:r.day}),r),r.id,request.scale)}
function fillCounters(ledger,request){let x=cp(request),a=allocation(ledger,x),old=x.config.units??[],specialTargets=new Set((x.specialRequest?.allocations??[]).filter(a=>a.mode==="counter").map(a=>a.target));
 if(x.specialRequest)x.specialRequest.M=x.scale.M;
 x.config.units=[...a.units.map(u=>{let prior=old.find(o=>o.id===u.id&&o.code===u.code&&o.side===u.side);return prior?{...u,zone:prior.zone??null,facing:prior.facing??null}:u}),...old.filter(u=>specialTargets.has(u.id)&&!a.units.some(a=>a.id===u.id))];return x}
function edit(initial,w,ledger,io,ui){
 ledger=Grades.forCampaign(ledger,w.state);
 let root=cp(initial);const {pick,text,ask,yes,say}=ui,opts=(p,a,label)=>pick(p,a,label),hex=root.system==="LB"?root.reservation.location:root.location,local=C.lots(w,{status:"ready"}).filter(l=>l.place?.startsWith("group:")&&w.state.groups.some(g=>g.id===l.place.slice(6)&&g.hex===hex));
 function catalogIds(){let a=[];for(let l of local){for(let [id,kind] of [[l.cohort.stockId,"source stock"],[l.cohort.roleStockId,"embedded role"]])if(id&&!a.some(x=>x.id===id))a.push({id,description:kind+" | "+l.cohort.profile+" "+l.cohort.label+" | "+l.owner+" | "+l.place})}return a}
 function stock(){return opts("Local source identity",catalogIds(),x=>x.description+" | "+x.id).id}
 function targets(){return (root.config?.units??[]).map(u=>u.id).concat((root.config?.generals??[]).map(g=>g.id))}
 function memberIds(){if(root.system!=="LB")return (root.ordinary??[]).map((x,i)=>JSON.stringify(["ordinary",null,x.stockId,i]));let a=allocation(ledger,root);return [...a.units.flatMap(u=>a.membership[u.id].members.map((m,i)=>JSON.stringify(["ordinary",u.id,m.stockId,i]))),...a.reserves.map((m,i)=>JSON.stringify(["ordinary",null,m.stockId,i]))]}
 function value(prior){
  let k=opts("Value type",["Text","Number","Boolean","Null","Empty object","Empty list","Template","Local stock identity","Counter/general target","Ordinary component identity","Faction","Assignment ID"]);
  switch(k){case "Text":return ask("Text",typeof prior==="string"?prior:undefined);case "Number":{let v=Number(text("Number",typeof prior==="number"?prior:undefined));ok(Number.isFinite(v),"finite number required");return v}case "Boolean":return yes("True",prior===true);case "Null":return null;case "Empty object":return {};case "Empty list":return [];case "Template":return cp(templates[opts("Template",Object.keys(templates))]);case "Local stock identity":return stock();case "Counter/general target":return opts("Target",targets());case "Ordinary component identity":return opts("Component identity",memberIds());case "Faction":return opts("Faction",w.state.factions);case "Assignment ID":return opts("Assignment", (root.specialRequest?.allocations??root.specialAllocations??[]).map(a=>a.id))}
 }
 function editNode(node,path){
  if(node===null||typeof node!=="object")return value(node);
  let arr=Array.isArray(node);
  while(true){let keys=Object.keys(node);say(path+" | "+(arr?"list":"object")+" | "+keys.length+" entries");let k=opts("Structured request editor",["Edit entry","Add entry","Delete entry","Duplicate entry","Inspect current node","Back"],x=>x);
   if(k==="Back")return node;
   if(k==="Inspect current node"){say(node);continue}
   if(k==="Add entry"){let key;if(arr)key=node.length;else{
     if(path.endsWith(".embeddedLinks")&&yes("Build assignment/stock compound key",true)){let id=opts("Assignment", (root.specialRequest?.allocations??root.specialAllocations??[]).map(a=>a.id));key=JSON.stringify([id,stock()])}else key=text("New field name");ok(!badKey(key)&&!Object.hasOwn(node,key),"unsafe or duplicate field")
    }let v=value();node[key]=v;continue
   }
   let key=opts("Entry",keys,k=>k+" : "+(node[k]&&typeof node[k]==="object"?(Array.isArray(node[k])?"list":"object")+" ("+Object.keys(node[k]).length+")":String(node[k])));
   if(k==="Edit entry"){node[key]=editNode(node[key],path+"."+key);continue}
   if(k==="Delete entry"){if(yes("Delete "+key)){if(arr)node.splice(Number(key),1);else delete node[key]}continue}
   if(arr)node.push(cp(node[key]));else{let newKey=text("Duplicate field name");ok(!badKey(newKey)&&!Object.hasOwn(node,newKey),"unsafe or duplicate field");node[newKey]=cp(node[key])}
  }
 }
 while(true){
  try{let k=opts("Advanced request",["Edit fields","Generate ordinary LB counters","Inspect request","Validate and finish","Export unfinished request","Cancel"]);
   if(k==="Cancel")throw Error("Cancelled");
   if(k==="Edit fields"){root=editNode(root,"request");continue}
   if(k==="Generate ordinary LB counters"){root=fillCounters(ledger,root);say(allocation(ledger,root).sides);continue}
   if(k==="Inspect request"){say(root);continue}
   if(k==="Export unfinished request"){io.save(text("New request file"),root);continue}
   let m=U.buildManifest(ledger,root);say({scopes:m.scopes,components:m.components.map(c=>({id:c.id,profile:c.profile,quantity:c.quantity,side:c.side,scope:c.scope}))});return root
  }catch(e){if(e.message==="Cancelled"||io.ended?.())throw e;say("Request rejected: "+e.message)}
 }
}
module.exports={skeleton,templates,fillCounters,edit};
