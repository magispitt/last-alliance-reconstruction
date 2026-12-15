/* EVS v56a browser module loader. No filesystem, network, eval or Node globals. */
(function(root){
 "use strict";
 const factories=new Map(),cache=new Map(),data=new Map();
 function unique(map,key,value){if(map.has(key))throw Error("Duplicate EVS resource: "+key);map.set(key,value)}
 root.EVSRegister=(name,factory)=>unique(factories,name,factory);
 root.EVSData=(name,value)=>unique(data,name,value);
 function load(id){
  if(typeof id!=="string"||!id.startsWith("./"))throw Error("Unavailable browser module: "+id);
  const name=id.slice(2);
  if(cache.has(name))return cache.get(name).exports;
  const f=factories.get(name);if(!f)throw Error("Missing browser module: "+name);
  const module={exports:{}};cache.set(name,module);
  try{f.call(module.exports,module,module.exports,load);return module.exports}
  catch(e){cache.delete(name);throw e}
 }
 load.main=null;
 function source(name){if(!data.has(name))throw Error("Missing EVS reference: "+name);return data.get(name)}
 let context;
 function init(){
  if(context)return context;
  const C=load("./campaign_player.cjs"),S=load("./strategic_campaign.cjs"),P=load("./tabletop_roster.cjs"),O=load("./evs_opening_v55a.cjs");
  const ledger=JSON.parse(source("v47a_lb_reconstruction.json")),refs=P.references({
   SBG:source("v46b_sbg_points_by_model.csv"),WotR:source("v46a_wotr_points_by_profile.csv"),
   SBGIndependent:source("v46b_sbg_independent_points.csv"),WotRIndependent:source("v46a_wotr_independent_points.csv")});
  context={C,S,P,O,ledger,refs,source};return context
 }
 function open(){const {C,O,ledger,refs}=init();return C.create(O.opening(ledger,refs,source))}
 function resume(document){
  const {C,S,ledger,refs}=init(),d=typeof document==="string"?JSON.parse(document.replace(/^\uFEFF/,"")):document;
  if(d?.schema==="EVS-player-workspace-v1")return C.replay(ledger,refs,d);
  return C.create(S.replay(ledger,refs,d))
 }
 function order(w,input){const {C,ledger,refs}=init();return C.order(w,ledger,refs,input)}
 function runVerification(){const {ledger,refs}=init();return load("./verify_v55b.cjs")(load,ledger,refs,source)}
 root.EVS=Object.freeze({version:"v62a",open,resume,order,serialize:w=>JSON.stringify(w),context:init,module:load,runVerification});
})(globalThis);
