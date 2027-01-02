/* v82g: the campaign keeps itself in this browser. Every committed change is written to one slot shortly after it
   happens; previews never are. Starting, importing or restoring another campaign keeps the one before it. */
(function(root){
"use strict";
const SLOT="autosave",PREVIOUS="named:previous campaign",WAIT=500;
function create({store,record,onState=()=>{},delay=root.setTimeout?.bind(root),session=Date.now()+"-"+Math.random().toString(36).slice(2)}){
 let last=null,pending=null,timer=null,fresh=true,failed=false,queue=Promise.resolve();
 // fresh: this slot may hold another campaign (from an earlier visit, another tab or before "New campaign").
 async function write(w,keep){
  const old=await store.get(SLOT);if(old&&(keep||old.session!==session))await store.put({...old,key:PREVIOUS});
  await store.put({...record(SLOT,w),session});
 }
 function flush(){
  timer=null;const w=pending,keep=fresh;pending=null;if(!w)return queue;fresh=false;
  return queue=queue.then(()=>write(w,keep)).then(()=>{failed=false;if(!pending)onState("saved")},e=>{fresh=fresh||keep;failed=true;onState("failed",e.message)});
 }
 return {
  changed(w){if(!w||w===last)return;last=w;pending=w;onState("saving");if(timer!==null)return;if(delay){timer=1;delay(flush,WAIT)}else flush()},
  // Another campaign is about to be opened; `same` when it is the saved one itself.
  replaced(same=false){flush();fresh=!same;last=null},
  adopt(){return store.get(SLOT).then(r=>r?store.put({...r,session}):null)},
  latest:()=>store.get(SLOT),flush,get failed(){return failed}
 }
}
root.EVSAutosave=Object.freeze({create,SLOT,PREVIOUS});
})(globalThis);
