/* EVS v83u: campaign facade over statically linked browser modules and local reference data. */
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
 // Every war has its own peoples and prices: a starting point (lb/starts.cjs) names its ledger and price tables. The
 // context is that of the campaign last opened, loaded or played on.
 const contexts=new Map();let current=null;
 const starts=()=>modules["starts.cjs"],startOf=genesis=>starts().of({genesis})??starts().STARTS[0];
 function init(start=current??starts()?.STARTS[0]){
  if(contexts.has(start?.books))return contexts.get(start.books);
  const C=modules["campaign_player.cjs"],S=modules["strategic_campaign.cjs"],P=modules["tabletop_roster.cjs"],O=modules["evs_opening_v64a.cjs"];
  if(!C||!S||!P||!O||!start)throw Error("Incomplete game bundle");
  const {ledger:name,prices,lists}=start.books;let ledger=JSON.parse(source(name)),refs=P.references(Object.fromEntries(Object.entries(prices).map(([table,file])=>[table,source(file)])));
  if(lists)({ledger,refs}=modules["ledger_data.cjs"].make(ledger,refs,JSON.parse(source(lists))));
  const context={C,S,P,O,ledger,refs,source};contexts.set(start.books,context);return context;
 }
 const enter=(start,x)=>{current=start;return x};
 // Every war's openings are listed with its starting point.
 const listed=id=>starts().opening(id);
 function build(choice){const o=listed(choice);if(!o)throw Error("Unknown opening");const {ledger,refs}=init(starts().STARTS.find(x=>x.openings.includes(o)));return modules[o.module??"opening_data.cjs"].opening(ledger,refs,source,o)}
 // P17 compact saves name their opening and carry signatures instead of copying the whole map.
 // Two independent 32-bit FNV-1a passes: tamper-evident fingerprints, not a secret key.
 // Text in parts gives the same fingerprint as the whole.
 function sig(text){let a=0x811c9dc5,b=0x9747b28c,n=0;for(const part of typeof text==="string"?[text]:text){for(let i=0;i<part.length;i++,n++){const c=part.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b^c^(n&255),16777619)}}return (a>>>0).toString(36)+"-"+(b>>>0).toString(36)+"-"+n.toString(36)}
 const geneses=new Map();
 function remember(choice,s){const g=s.genesis;geneses.set(choice,{genesis:g,sig:sig(JSON.stringify(g))})}
 function openingOf(choice){if(!geneses.has(choice))remember(choice,build(choice));return geneses.get(choice)}
 function open(selection){const choice=selection??globalThis.document?.getElementById("opening-choice")?.value??"v81a",s=build(choice);remember(choice,s);const start=startOf(s.genesis);return enter(start,init(start).C.create(s))}
 // The orders and battles are most of a long campaign's text. They are frozen and stay in it, so each is written out
 // once. pieces(o) is the text of JSON.stringify(o) in parts, which a fingerprint can read without joining them.
 const texts=new WeakMap(),LISTS=new Set(["events","battles"]);
 function entry(e){if(!e||typeof e!=="object"||!Object.isFrozen(e))return JSON.stringify(e)??"null";let t=texts.get(e);if(t===undefined)texts.set(e,t=JSON.stringify(e));return t}
 function pieces(o,out=[]){
  let sep="{";
  for(const k of Object.keys(o)){const v=o[k];
   if(LISTS.has(k)&&Array.isArray(v)){out.push(sep+JSON.stringify(k)+":[");v.forEach((e,i)=>{if(i)out.push(",");out.push(entry(e))});out.push("]")}
   else if(k==="roster"&&v&&typeof v==="object"){out.push(sep+JSON.stringify(k)+":");pieces(v,out)}
   else{const t=JSON.stringify(v);if(t===undefined)continue;out.push(sep+JSON.stringify(k)+":"+t)}
   sep=","}
  out.push(sep==="{"?"{}":"}");return out}
 // save(): the compact export file. serialize(): the whole workspace, for in-memory copies and checks.
 function save(w){
  const {state:s,schema,...rest}=w;if(schema!=="EVS-player-workspace-v1")return JSON.stringify(w);
  const choice=s.genesis.openingVersion??"v81a",gs=sig(JSON.stringify(s.genesis)),known=!!listed(choice)&&openingOf(choice).sig===gs;
  return pieces({schema:"EVS-save-v2",opening:known?choice:null,genesisSig:gs,...(known?{}:{genesis:s.genesis}),events:s.events,stateSig:sig(pieces(s)),...rest}).join("");
 }
 function resume(document){
  let d=typeof document==="string"?JSON.parse(document.replace(/^\uFEFF/,"")):document,state;
  const start=startOf((d?.schema==="EVS-save-v2"?d.opening!==null?openingOf(d.opening).genesis:d.genesis:d?.schema==="EVS-player-workspace-v1"?d.state?.genesis:d?.genesis)??{}),{C,S,ledger,refs}=init(start);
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
   if(!Object.hasOwn(d,"command")&&!Object.hasOwn(d,"logistics")&&!Object.hasOwn(d,"recon"))return enter(start,C.replay(ledger,refs,d,state));
   const {command,logistics,recon,...base}=d,x=C.replay(ledger,refs,base,state);
   for(const k of Object.keys(d)){if(k==="command"){if(!globalThis.EVSCommand)throw Error("Campaign command module required to load this save");globalThis.EVSCommand.validate(x.state,command);x.command=command}if(k==="logistics"){if(!globalThis.EVSLogistics)throw Error("Logistics module required to load this save");globalThis.EVSLogistics.validate(x.state,logistics);x.logistics=logistics}if(k==="recon"){const R=modules["reconnaissance.cjs"];if(!R)throw Error("Reconnaissance module required to load this save");R.validate(x.state,recon);x.recon=recon}}
   return enter(start,x);
  }
  return enter(start,C.create(S.replay(ledger,refs,d)));
 }
 function own(w){const start=startOf(w.state.genesis);return enter(start,init(start))}
 // P10: the month's reconnaissance is worked out from the month's actual movements just before the
 // month closes, and the new month's starting positions are remembered for the next one.
 function order(w,input){const {C,S,ledger,refs}=own(w),R=modules["reconnaissance.cjs"];const conflict=globalThis.EVSLogistics?.orderConflicts?.(w,input);if(conflict)throw Error(conflict);if(!R)return C.order(w,ledger,refs,input);w=R.prime(w);if(input?.kind==="campaign-dice"){const next=C.order(w,ledger,refs,input);return {...next,recon:R.reseed(next.recon??w.recon,next.state)}}if(input?.kind!=="end-month")return C.order(w,ledger,refs,input);if(globalThis.EVSLogistics?.monthEnd)w=globalThis.EVSLogistics.monthEnd(w);const next=C.order(w,ledger,refs,input),m=R.month(w,S);return {...next,recon:R.startOf(m.recon,next.state)}}
 function resourceBatch(w,inputs){const {C,ledger,refs}=own(w);return C.resourceBatch(w,ledger,refs,inputs)}
 function runVerification(){const {ledger,refs}=init();return modules["verify_v55b.cjs"](moduleAPI,ledger,refs,source)}
 globalThis.EVS=Object.freeze({version:"v83u",open,resume,order,resourceBatch,serialize:w=>JSON.stringify(w),save,context:()=>init(),module:moduleAPI,runVerification});
})();
