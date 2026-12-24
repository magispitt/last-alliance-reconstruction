/* EVS v83o: campaign facade over statically linked browser modules and local reference data. */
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
 const OPENINGS=["v81a","p02e-v1","p02f-v1","p02f-v2","p02f-v3","p02f-v4","p02f-v5","p02f-v6","p02f-v7","p02f-v8","p02f-v9"];
 function build(choice){const {C,O,ledger,refs}=init();if(!OPENINGS.includes(choice))throw Error("Unknown opening");const opening=choice==="p02e-v1"?modules["evs_opening_p02e.cjs"]:choice==="p02f-v1"?modules["evs_opening_p02f.cjs"]:choice==="p02f-v2"?modules["evs_opening_p02f_v2.cjs"]:choice==="p02f-v3"?modules["evs_opening_p02f_v3.cjs"]:choice==="p02f-v4"?modules["evs_opening_p02f_v4.cjs"]:choice==="p02f-v5"?modules["evs_opening_p02f_v5.cjs"]:choice==="p02f-v6"?modules["evs_opening_p02f_v6.cjs"]:choice==="p02f-v7"?modules["evs_opening_p02f_v7.cjs"]:choice==="p02f-v8"?modules["evs_opening_p02f_v8.cjs"]:choice==="p02f-v9"?modules["evs_opening_p02f_v9.cjs"]:O;return opening.opening(ledger,refs,source)}
 // P17 compact saves name their opening and carry signatures instead of copying the whole map.
 // Two independent 32-bit FNV-1a passes: tamper-evident fingerprints, not a secret key.
 function sig(text){let a=0x811c9dc5,b=0x9747b28c;for(let i=0;i<text.length;i++){const c=text.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b^c^(i&255),16777619)}return (a>>>0).toString(36)+"-"+(b>>>0).toString(36)+"-"+text.length.toString(36)}
 const geneses=new Map();
 function remember(choice,s){const g=s.genesis;geneses.set(choice,{genesis:g,sig:sig(JSON.stringify(g))})}
 function openingOf(choice){if(!geneses.has(choice))remember(choice,build(choice));return geneses.get(choice)}
 function open(selection){const choice=selection??globalThis.document?.getElementById("opening-choice")?.value??"v81a",s=build(choice);remember(choice,s);return init().C.create(s)}
 // save(): the compact export file. serialize(): the whole workspace, for in-memory copies and checks.
 function save(w){
  const {state:s,schema,...rest}=w;if(schema!=="EVS-player-workspace-v1")return JSON.stringify(w);
  const choice=s.genesis.openingVersion??"v81a",gs=sig(JSON.stringify(s.genesis)),known=OPENINGS.includes(choice)&&openingOf(choice).sig===gs;
  return JSON.stringify({schema:"EVS-save-v2",opening:known?choice:null,genesisSig:gs,...(known?{}:{genesis:s.genesis}),events:s.events,stateSig:sig(JSON.stringify(s)),...rest});
 }
 function resume(document){
  const {C,S,ledger,refs}=init();let d=typeof document==="string"?JSON.parse(document.replace(/^\uFEFF/,"")):document,state;
  if(d?.schema==="EVS-save-v2"){
   const {schema,opening,genesisSig,genesis:own,events,stateSig,...rest}=d;let genesis=own;
   if(opening!==null){const o=openingOf(opening);if(o.sig!==genesisSig)throw Error("This save was made from a different version of the "+opening+" opening");genesis=o.genesis}
   else if(!genesis||sig(JSON.stringify(genesis))!==genesisSig)throw Error("Save opening fingerprint mismatch");
   if(!Array.isArray(events))throw Error("Save has no event journal");
   const fits=text=>sig(text)===stateSig;try{state=S.journal(ledger,refs,genesis,events,{careful:false,fits})}catch{state=null}
   state??=S.journal(ledger,refs,genesis,events,{fits});if(!state||JSON.stringify(state.events)!==JSON.stringify(events))throw Error("strategic journal/snapshot mismatch");
   d={schema:"EVS-player-workspace-v1",state,actor:rest.actor,drafts:rest.drafts,...rest};
  }
  if(d?.schema==="EVS-player-workspace-v1"){
   if(!Object.hasOwn(d,"command")&&!Object.hasOwn(d,"logistics")&&!Object.hasOwn(d,"recon"))return C.replay(ledger,refs,d,state);
   const {command,logistics,recon,...base}=d,x=C.replay(ledger,refs,base,state);
   for(const k of Object.keys(d)){if(k==="command"){if(!globalThis.EVSCommand)throw Error("Campaign command module required to load this save");globalThis.EVSCommand.validate(x.state,command);x.command=command}if(k==="logistics"){if(!globalThis.EVSLogistics)throw Error("Logistics module required to load this save");globalThis.EVSLogistics.validate(x.state,logistics);x.logistics=logistics}if(k==="recon"){const R=modules["reconnaissance.cjs"];if(!R)throw Error("Reconnaissance module required to load this save");R.validate(x.state,recon);x.recon=recon}}
   return x;
  }
  return C.create(S.replay(ledger,refs,d));
 }
 // P10: the month's reconnaissance is worked out from the month's actual movements just before the
 // month closes, and the new month's starting positions are remembered for the next one.
 function order(w,input){const {C,S,ledger,refs}=init(),R=modules["reconnaissance.cjs"];const conflict=globalThis.EVSLogistics?.orderConflicts?.(w,input);if(conflict)throw Error(conflict);if(!R)return C.order(w,ledger,refs,input);w=R.prime(w);if(input?.kind==="campaign-dice"){const next=C.order(w,ledger,refs,input);return {...next,recon:R.reseed(next.recon??w.recon,next.state)}}if(input?.kind!=="end-month")return C.order(w,ledger,refs,input);if(globalThis.EVSLogistics?.monthEnd)w=globalThis.EVSLogistics.monthEnd(w);const next=C.order(w,ledger,refs,input),m=R.month(w,S);return {...next,recon:R.startOf(m.recon,next.state)}}
 function resourceBatch(w,inputs){const {C,ledger,refs}=init();return C.resourceBatch(w,ledger,refs,inputs)}
 function runVerification(){const {ledger,refs}=init();return modules["verify_v55b.cjs"](moduleAPI,ledger,refs,source)}
 globalThis.EVS=Object.freeze({version:"v83o",open,resume,order,resourceBatch,serialize:w=>JSON.stringify(w),save,context:init,module:moduleAPI,runVerification});
})();
