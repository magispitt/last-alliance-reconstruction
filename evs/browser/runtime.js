/* EVS v81a: campaign facade over statically linked browser modules and local reference data. */
(function(){
 "use strict";
 const modules=Object.create(null),data=Object.create(null);
 globalThis.EVSModules=modules;
 globalThis.EVSData=function(name,value){
  if(Object.hasOwn(data,name))throw Error("Duplicate reference: "+name);
  data[name]=value;
 };
 // Compatibility accessor for UI and developer diagnostics: returns an already
 // initialized API. It does not load, compile, or invoke a module.
 function moduleAPI(id){
  if(typeof id!=="string"||!id.startsWith("./")||!Object.hasOwn(modules,id.slice(2)))throw Error("Unknown game module: "+id);
  return modules[id.slice(2)];
 }
 function source(name){
  if(!Object.hasOwn(data,name))throw Error("Missing EVS reference: "+name);
  return data[name];
 }
 let context;
 function init(){
  if(context)return context;
  const C=modules["campaign_player.cjs"],S=modules["strategic_campaign.cjs"],P=modules["tabletop_roster.cjs"],O=modules["evs_opening_v64a.cjs"];
  if(!C||!S||!P||!O)throw Error("Incomplete game bundle");
  const ledger=JSON.parse(source("v47a_lb_reconstruction.json"));
  const refs=P.references({
   SBG:source("v46b_sbg_points_by_model.csv"),WotR:source("v46a_wotr_points_by_profile.csv"),
   SBGIndependent:source("v46b_sbg_independent_points.csv"),WotRIndependent:source("v46a_wotr_independent_points.csv")});
  context={C,S,P,O,ledger,refs,source};return context;
 }
 function open(selection){const {C,O,ledger,refs}=init();const choice=selection??globalThis.document?.getElementById("opening-choice")?.value??"v81a";if(!["v81a","p02e-v1","p02f-v1","p02f-v2","p02f-v3"].includes(choice))throw Error("Unknown opening");const opening=choice==="p02e-v1"?modules["evs_opening_p02e.cjs"]:choice==="p02f-v1"?modules["evs_opening_p02f.cjs"]:choice==="p02f-v2"?modules["evs_opening_p02f_v2.cjs"]:choice==="p02f-v3"?modules["evs_opening_p02f_v3.cjs"]:O;return C.create(opening.opening(ledger,refs,source))}
 function resume(document){
  const {C,S,ledger,refs}=init(),d=typeof document==="string"?JSON.parse(document.replace(/^\uFEFF/,"")):document;
  if(d?.schema==="EVS-player-workspace-v1"){
   if(!Object.hasOwn(d,"command")&&!Object.hasOwn(d,"logistics")&&!Object.hasOwn(d,"recon"))return C.replay(ledger,refs,d);
   const {command,logistics,recon,...base}=d,x=C.replay(ledger,refs,base);
   for(const k of Object.keys(d)){if(k==="command"){if(!globalThis.EVSCommand)throw Error("Campaign command module required to load this save");globalThis.EVSCommand.validate(x.state,command);x.command=command}if(k==="logistics"){if(!globalThis.EVSLogistics)throw Error("Logistics module required to load this save");globalThis.EVSLogistics.validate(x.state,logistics);x.logistics=logistics}if(k==="recon"){const R=modules["reconnaissance.cjs"];if(!R)throw Error("Reconnaissance module required to load this save");R.validate(x.state,recon);x.recon=recon}}
   return x;
  }
  return C.create(S.replay(ledger,refs,d));
 }
 // P10: the month's reconnaissance is worked out from the month's actual movements just before the
 // month closes, and the new month's starting positions are remembered for the next one.
 function order(w,input){const {C,S,ledger,refs}=init(),R=modules["reconnaissance.cjs"];const conflict=globalThis.EVSLogistics?.orderConflicts?.(w,input);if(conflict)throw Error(conflict);if(!R)return C.order(w,ledger,refs,input);w=R.prime(w);if(input?.kind!=="end-month")return C.order(w,ledger,refs,input);if(globalThis.EVSLogistics?.monthEnd)w=globalThis.EVSLogistics.monthEnd(w);const next=C.order(w,ledger,refs,input),m=R.month(w,S);return {...next,recon:R.startOf(m.recon,next.state)}}
 function resourceBatch(w,inputs){const {C,ledger,refs}=init();return C.resourceBatch(w,ledger,refs,inputs)}
 function runVerification(){const {ledger,refs}=init();return modules["verify_v55b.cjs"](moduleAPI,ledger,refs,source)}
 globalThis.EVS=Object.freeze({version:"v81a",open,resume,order,resourceBatch,serialize:w=>JSON.stringify(w),context:init,module:moduleAPI,runVerification});
})();
