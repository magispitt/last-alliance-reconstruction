/* v59a: event-driven referee diplomacy; all effects pass through the strategic journal. */
(function(root){
"use strict";
const E=root.EVS,D=E.module("./diplomacy.cjs"),M=root.EVSMapModel;
const circumstancesHelp={"shared-interest":"Both parties benefit from the proposal.", "shared-threat":"A credible common enemy threatens both groups.", "credible-protection":"The proposer can protect the recipient; do not also count shared threat.", "fair-offer":"Terms fairly compensate or benefit the recipient.", "prior-betrayal":"A demonstrated prior betrayal undermines trust.", "local-risk":"The request exposes the recipient's lands or people to danger.", "distant-war":"The recipient faces a distant or irrelevant war.", "historic-grievance":"A significant longstanding grievance affects this negotiation.", "overwhelming-force":"Credible military pressure; requires coercion."};
function calculate(s,a,b,request,selected,coercion,method,dice,direct){
 const goodwill=D.view(s).attitude(a,b),proposal=D.requests[request]?.mod??0,entries=[["Goodwill",goodwill],["Proposal difficulty",proposal],...selected.map(k=>[k.replaceAll("-"," "),D.circumstances[k]]),["Coercion",coercion?1:0]],modifier=entries.reduce((n,x)=>n+x[1],0);
 const validDice=dice.length===2&&dice.every(n=>Number.isInteger(n)&&n>=1&&n<=6),validCirc=selected.length<=3&&new Set(selected).size===selected.length&&!(selected.includes("shared-threat")&&selected.includes("credible-protection"))&&(!selected.includes("overwhelming-force")||coercion);
 const total=method==="dice"&&validDice?dice[0]+dice[1]+modifier:null,outcome=validCirc?(method==="direct"?direct:total===null?null:D.diceOutcome(total)):null;
 return {entries,modifier,total,outcome,validCirc,validDice}
}
function create(panel,hooks){
 const doc=document,el=(tag,text)=>{let n=doc.createElement(tag);if(text!==undefined)n.textContent=String(text);return n},btn=(text,fn)=>{let n=el("button",text);n.type="button";n.addEventListener("click",fn);return n};
 let base=null,shown=null,context=null,action="negotiate",fields={},checks=[],mode="dice",outcomeBox=null;
 const actions=el("select"),body=el("div"),profiles=el("div"),record=el("div"),notice=el("p"),localPreview=el("div"),submitButton=btn("Preview diplomatic decision",submit),use=btn("Use inspected faction as recipient",()=>{if(!context)return;const f=hooks.faction(context);if(f&&fields.b&&f!==val("a")){fields.b.value=f;renderProfiles();refreshOutcome()}else notice.textContent="Inspect a faction, army, settlement or owned hex first."});
 actions.id="dip-action";body.id="dip-fields";profiles.id="dip-profiles";record.id="dip-record";notice.id="dip-error";localPreview.id="dip-result";submitButton.id="dip-preview";use.id="dip-use";notice.setAttribute("role","status");
 for(const [v,t] of [["negotiate","Negotiate agreement"],["incident","Record diplomatic incident"],["end","End / breach agreement"]]){let n=el("option",t);n.value=v;actions.append(n)}actions.value=action;
 panel.append(actions,use,profiles,body,notice,submitButton,localPreview,record);
 actions.addEventListener("change",()=>{action=actions.value;render()});
 function row(label,n){let l=el("label");l.className="order-field";l.append(el("span",label),n);body.append(l);n._row=l;return n}
 function select(key,label,options,preferred,fn){let n=el("select");n.id="dip-"+key;for(const [v,t] of options){let o=el("option",t);o.value=String(v);n.append(o)}n.value=options.some(([v])=>String(v)===String(preferred))?String(preferred):String(options[0]?.[0]??"");fields[key]=n;row(label,n);if(fn)n.addEventListener("change",fn);return n}
 function input(key,label,value="",type="text"){let n=el(type==="textarea"?"textarea":"input");n.id="dip-"+key;if(type!=="textarea")n.type=type;n.value=String(value);fields[key]=n;row(label,n);return n}
 function tick(key,label){let n=el("input");n.type="checkbox";n.id="dip-"+key;fields[key]=n;row(label,n);return n}
 const val=k=>fields[k]?.value??"",checked=k=>!!fields[k]?.checked;
 function renderProfiles(){
  profiles.replaceChildren();if(!base)return;const s=(shown??base).state,v=D.view(s);
  if(action==="end")return;
  for(const [key,title] of [["a","Proposer / initiating faction"],["b","Recipient / affected faction"]]){
   let f=val(key);if(!f)continue;let p=D.profile(f),st=D.standing(s,f),box=el("section");box.className="dip-profile";
   box.append(el("h3",title+": "+f),el("p",p.alignment+" · "+p.ambition),el("p","Fear: "+p.fear),el("p","Affinity: "+p.affinity),el("p","Grievance: "+p.grievance),el("p",st.status+(st.patrons.length?" · "+st.patrons.map(x=>x.faction+" ("+x.type+")").join(", "):"")+"; opening sites retained "+st.retained+"/"+st.home),el("small",p.note));profiles.append(box)
  }
  if(val("a")&&val("b")&&val("a")!==val("b"))profiles.append(el("p","Political status: "+D.political(s,val("a"),val("b"))+" · Goodwill: "+D.attitudes[v.attitude(val("a"),val("b"))+2]+" ("+v.attitude(val("a"),val("b"))+")"));
 }
 function rollResult(){
  return calculate(base.state,val("a"),val("b"),val("request"),checks.filter(c=>c.input.checked).map(c=>c.key),checked("coercion"),val("method"),[Number(val("die1")),Number(val("die2"))],val("direct"))
 }
 function refreshOutcome(){
  if(!base||action!=="negotiate"||!outcomeBox||!fields.method)return;
  const r=rollResult(),accepted=["agreement","enthusiastic-agreement"].includes(r.outcome)||r.outcome==="counteroffer"&&checked("acceptCounteroffer");
  outcomeBox.replaceChildren();
  outcomeBox.append(el("strong",r.outcome?r.outcome.replaceAll("-"," ").replace(/^./,x=>x.toUpperCase()):r.validCirc?"Awaiting two D6 results":"Check modifiers"));
  const fmt=n=>(n>=0?"+":"")+n;
  outcomeBox.append(el("p",r.entries.map(([name,n])=>name+" "+fmt(n)).join(" · ")+" · Total modifier "+fmt(r.modifier)));
  if(r.total!==null)outcomeBox.append(el("p",val("die1")+" + "+val("die2")+" "+fmt(r.modifier)+" = "+r.total));
  if(!r.validCirc)outcomeBox.append(el("p","Select no more than three circumstances; do not combine shared threat and credible protection. Overwhelming force requires coercion."));
  if(r.outcome)outcomeBox.append(el("p",accepted?"Agreement terms must be recorded before previewing.":r.outcome==="counteroffer"?"Decide whether to accept limited terms.":"Record the refusal; no agreement or participation is created."));
  const thresholds=el("p","≤2 outraged refusal · 3–5 refusal · 6–8 counteroffer · 9–11 agreement · 12+ enthusiastic agreement");thresholds.className="dip-threshold";outcomeBox.append(thresholds);
  if(fields.acceptCounteroffer)fields.acceptCounteroffer._row.hidden=r.outcome!=="counteroffer";
  for(const k of ["terms","level","expires"])if(fields[k])fields[k]._row.hidden=!accepted;
  if(fields.changedCircumstance){const key=JSON.stringify([val("a"),val("b"),val("request"),val("request")==="join-war"?val("opponent")||null:null]);fields.changedCircumstance._row.hidden=!D.view(base.state).attempts.has(key)}
 }
 function stage(t){const h=el("h3",t);h.className="dip-stage";body.append(h)}
 function render(keep={}){
  body.replaceChildren();notice.textContent="";fields={};checks=[];outcomeBox=null;
  if(!base){profiles.replaceChildren();return}
  const s=base.state,v=D.view(s),factions=s.factions.map(f=>[f,f]),retained=k=>keep[k],f=hooks.faction(context);
  const rerender=()=>{let a={};for(const [k,n] of Object.entries(fields))a[k]=n.type==="checkbox"?n.checked:n.value;for(const c of checks)a["circ:"+c.key]=c.input.checked;render(a)};
  if(action==="end"){
   select("agreement","Active agreement",v.agreements.filter(a=>a.status==="active").map(a=>[a.id,a.a+" → "+a.b+" · "+D.requests[a.type].label]),retained("agreement"));
   tick("breach","Treat this as breach of agreement (−2 goodwill)").checked=!!retained("breach");
   input("evidence","Termination / breach rationale",retained("evidence")??"","textarea");renderProfiles();return
  }
  if(action==="negotiate")stage("1. Proposal and circumstances");
  select("a",action==="incident"?"Faction A":"Proposer",factions,retained("a")??base.actor??"Lindon",rerender);
  select("b",action==="incident"?"Faction B":"Recipient",factions.filter(x=>x[0]!==val("a")),retained("b")??f??"Dorwinion",rerender);
  if(action==="incident"){
   select("change","Goodwill change",[-2,-1,0,1,2].map(x=>[x,String(x)]),retained("change")??0);
   input("evidence","Incident / event and rationale",retained("evidence")??"","textarea");renderProfiles();return
  }
  select("request","Proposal",Object.entries(D.requests).map(([k,r])=>[k,r.label+" ("+(r.mod>0?"+":"")+r.mod+")"]),retained("request")??"passage",rerender);
  if(val("request")==="join-war")select("opponent","Opponent of intervention",factions.filter(x=>![val("a"),val("b")].includes(x[0])),retained("opponent")??"Mordor");
  tick("coercion","Coercion / ultimatum (+1 leverage, −1 goodwill)").checked=!!retained("coercion");
  const cbox=el("div");cbox.className="dip-circumstances";cbox.append(el("h3","Relevant circumstances (maximum three, no double-counting)"));
  for(const [k,n] of Object.entries(D.circumstances)){let l=el("label"),c=el("input");c.type="checkbox";c.id="dip-circ-"+k;c.checked=!!retained("circ:"+k);checks.push({key:k,input:c});l.title=circumstancesHelp[k];c.setAttribute("aria-label",k+": "+circumstancesHelp[k]);l.append(c,el("span",k.replaceAll("-"," ")+" ("+(n>0?"+":"")+n+")"),el("small",circumstancesHelp[k]));cbox.append(l)}body.append(cbox);
  stage("2. Resolve the proposal");
  select("method","Resolution method",[["dice","2D6 (optional referee roll)"],["direct","Direct referee decision"]],retained("method")??mode,rerender);mode=val("method");
  if(mode==="dice"){
   const d1=input("die1","First D6",retained("die1")??"","number"),d2=input("die2","Second D6",retained("die2")??"","number");for(const n of [d1,d2]){n.min="1";n.max="6";n.step="1"}
   body.append(btn("Roll two D6",()=>{if(d1.value||d2.value){notice.textContent="Use the recorded dice for this proposal; clear both only to correct an entry.";return}d1.value=String(1+Math.floor(Math.random()*6));d2.value=String(1+Math.floor(Math.random()*6));notice.textContent="Dice recorded. Review the result, then preview and commit.";refreshOutcome()}))
  }else select("direct","Referee outcome",["outraged-refusal","refusal","counteroffer","agreement","enthusiastic-agreement"].map(x=>[x,x.replaceAll("-"," ")]),retained("direct")??"agreement");
  outcomeBox=el("div");outcomeBox.className="dip-outcome";outcomeBox.setAttribute("role","status");body.append(outcomeBox);stage("3. Record decision");
  tick("acceptCounteroffer","If counteroffer, accept the explicitly limited terms below").checked=!!retained("acceptCounteroffer");
  input("terms","Agreement / conditional terms (required if accepted)",retained("terms")??"","textarea");
  select("level","Participation commitment",D.levels.map((x,i)=>[i,i+" · "+x]),retained("level")??0);
  input("expires","Review at campaign turn (optional; not automatic expiry)",retained("expires")??"","number");
  input("changedCircumstance","Material change since prior attempt (required on repeat)",retained("changedCircumstance")??"","textarea");
  input("evidence","Referee rationale / circumstances",retained("evidence")??"","textarea");
  renderProfiles();for(const n of Object.values(fields)){n.addEventListener("input",refreshOutcome);n.addEventListener("change",refreshOutcome)}for(const c of checks)c.input.addEventListener("change",refreshOutcome);refreshOutcome();
 }
 function build(){
  let e={kind:"diplomacy",action,reason:"Browser diplomacy: "+action,evidence:val("evidence").trim()};
  if(action==="end"){e.agreement=val("agreement");e.breach=checked("breach")}
  else{e.a=val("a");e.b=val("b");if(action==="incident")e.change=Number(val("change"));
   else Object.assign(e,{request:val("request"),opponent:val("opponent")||null,coercion:checked("coercion"),circumstances:checks.filter(c=>c.input.checked).map(c=>c.key),method:val("method"),dice:val("method")==="dice"?[Number(val("die1")),Number(val("die2"))]:null,direct:val("method")==="direct"?val("direct"):null,acceptCounteroffer:checked("acceptCounteroffer"),terms:val("terms").trim(),level:Number(val("level")),expires:val("expires").trim()===""?null:Number(val("expires")),changedCircumstance:val("changedCircumstance").trim()})
  }
  if(action==="negotiate"){const r=rollResult(),accepted=["agreement","enthusiastic-agreement"].includes(r.outcome)||r.outcome==="counteroffer"&&e.acceptCounteroffer;if(!accepted){e.terms="";e.level=0;e.expires=null}if(r.outcome!=="counteroffer")e.acceptCounteroffer=false}
  e.result=D.preview(base.state,e);return e
 }
 function submit(){try{notice.textContent="";if(!base||base.actor!==null||hooks.pending())throw Error("Use Referee control and finish any existing preview.");const e=build();hooks.preview(e)}catch(e){notice.textContent=e.message}}
 function renderRecord(){
  record.replaceChildren();if(!shown)return;const s=shown.state,v=D.view(s),rs=D.reviews(s);record.append(el("h3","Diplomatic reviews ("+rs.length+")"));
  const reviewList=el("div");reviewList.className="dip-scroll";if(!rs.length)reviewList.append(el("p","No current review triggers. No compulsory monthly negotiation."));
  for(const r of rs){let p=el("p",r.text);reviewList.append(p)}record.append(reviewList);
  record.append(el("h3","Agreement register ("+v.agreements.filter(a=>a.status==="active").length+" active)"));
  const list=el("div");list.className="dip-scroll";if(!v.agreements.length)list.append(el("p","No new agreements recorded. Opening alliances and permissions remain in force."));
  for(const a of v.agreements.slice().reverse()){let p=el("section");p.className="dip-agreement";p.append(el("strong",a.a+" → "+a.b+" · "+D.requests[a.type].label),el("p",a.status+(a.conditional?" · conditional":"")+(a.coerced?" · coerced":"")+(a.reviewDue?" · REVIEW DUE":"")),el("p",a.terms),el("small","Turn "+a.turn+" · participation "+a.level+" · review "+(a.expires??"unscheduled")+(a.opponent?" · against "+a.opponent:"")));list.append(p)}record.append(list);
  record.append(el("h3","Diplomatic journal"));let log=el("div");log.className="dip-scroll";
  for(const e of s.events.filter(e=>e.kind==="diplomacy").slice().reverse().slice(0,40)){let p=el("p","Turn "+e.turn+" · "+(e.action==="end"?e.agreement:e.a+" / "+e.b)+" · "+(e.result.outcome??e.action)+" · goodwill "+e.result.attitudeAfter+" · "+e.evidence);log.append(p)}if(!log.children.length)log.append(el("p","No decisions recorded."));record.append(log);
 }
 function update(w,active,sel,pending){
  const changed=w!==base;const refresh=active!==shown;base=w;shown=active;context=sel;
  if(changed)render();else if(refresh)renderProfiles();
  if(changed||refresh)renderRecord();
  localPreview.replaceChildren();if(w&&active!==w&&active?.state.events.at(-1)?.kind==="diplomacy"){localPreview.append(el("h3","UNCOMMITTED DIPLOMATIC DECISION"),el("p","Review the shared preview below the workspaces. Commit or cancel there."))}
  const locked=!w||w.actor!==null||pending;actions.disabled=locked;use.disabled=locked||!sel;submitButton.disabled=locked;for(const n of body.querySelectorAll("input,select,button,textarea"))n.disabled=locked;
  if(w?.actor!==null&&w)notice.textContent="Switch to Referee to adjudicate both parties.";
 }
 // Open the form already filled in, e.g. passage for a march planned on the campaign panel.
 function preset(a,b,request){action="negotiate";actions.value=action;render({a,b,request})}
 return {update,build,submit,preset};
}
root.EVSDiplomacy=Object.freeze({create,calculate});
})(globalThis);
