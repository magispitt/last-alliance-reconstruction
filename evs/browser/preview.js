(function(){
 "use strict";
 const el=id=>document.getElementById(id),status=el("status"),summary=el("summary");
 let w=null,trial=null;
 function sync(){
  el("advance").disabled=!w||!!trial;el("save").disabled=!w;
  el("confirm").disabled=!trial;el("cancel").disabled=!trial;
  if(!w)return;
  const {S}=EVS.context(),s=(trial||w).state,c=S.calendar(s);
  summary.textContent=(trial?"PREVIEW — not committed\n":"CURRENT CAMPAIGN\n")+c.era+" "+c.year+" / month "+c.month+"\n"+s.hexes.length.toLocaleString()+" hexes · "+s.sites.length+" sites · "+s.groups.length+" armies\n"+s.roster.cohorts.length+" conserved cohorts\n"+s.roster.lots.filter(l=>l.status==="ready").reduce((n,l)=>n+l.quantity,0).toLocaleString()+" ready physical assets\n"+s.events.length+" recorded orders";
 }
 function action(fn){try{fn();sync()}catch(e){status.textContent="Error: "+e.message;sync()}}
 el("start").addEventListener("click",()=>action(()=>{if(w&&!window.confirm("Replace this session? Export a save first if you wish to keep it."))return;w=EVS.open();trial=null;status.textContent="Opening campaign created."}));
 el("advance").addEventListener("click",()=>action(()=>{trial=EVS.order(w,{kind:"end-month",reason:"Browser preview"});status.textContent="Preview only. Confirm to advance."}));
 el("confirm").addEventListener("click",()=>action(()=>{w=trial;trial=null;status.textContent="Month advanced."}));
 el("cancel").addEventListener("click",()=>action(()=>{trial=null;status.textContent="Preview cancelled."}));
 el("save").addEventListener("click",()=>action(()=>{const url=URL.createObjectURL(new Blob([EVS.serialize(w)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="EVS-turn-"+w.state.turn+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent="Save exported."}));
 el("load").addEventListener("change",async()=>{try{const f=el("load").files[0];if(!f)return;if(w&&!window.confirm("Replace this session with the imported save?"))return;const candidate=EVS.resume(await f.text());w=candidate;trial=null;status.textContent="Save replayed and loaded."}catch(e){status.textContent="Import failed: "+e.message}finally{el("load").value="";sync()}});
 try{EVS.context();el("start").disabled=false;el("load").disabled=false;status.textContent="Local engine ready."}catch(e){status.textContent="Engine load failed: "+e.message}
 sync();
})();
