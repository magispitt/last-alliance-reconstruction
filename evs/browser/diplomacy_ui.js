/* Referee diplomacy: five proposals, each of which changes play; all effects pass through the strategic journal. */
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
// The five proposals that change play. Agreements of other kinds in older saves still load and are listed as records.
const PROPOSALS=["passage","supply","truce","alliance","join-war"],LABELS={passage:"Passage",supply:"Supplies",truce:"Peace",alliance:"Alliance","join-war":"Join a war"},label=k=>LABELS[k]??D.requests[k].label;
const PICK_THREE="Choose at most three reasons. A shared threat and credible protection count as one, and overwhelming force needs a threat.";
const realm=f=>root.EVSMapModel?.realm(f)??f,verb=(f,one,many)=>root.EVSMapModel?.verb(f,one,many)??one;
const FEEDS=(a,b)=>" "+a+" gives in: "+b+"'s armies may cross its land and draw food from its depots.";
function effect(k,a,b,foe,goes=" goes"){return ({passage:a+"'s armies may cross "+b+"'s land.",supply:a+"'s armies may draw food from "+b+"'s depots.",truce:"The war between "+a+" and "+b+" ends.",alliance:a+" and "+b+" may cross each other's land and share food.","join-war":b+goes+" to war with "+(foe||"the enemy you name")+"."})[k]??""}
// What everyone can see of a war: which allies stay out of it, and whether it comes near the lands of the people asked.
const lands=(s,f)=>s.sites.filter(d=>d.owner===f&&(d.production??0)>0),wealth=(s,f)=>lands(s,f).reduce((n,d)=>n+d.production,0);
const enemiesOf=(s,a)=>s.factions.filter(f=>f!==a&&D.political(s,a,f)==="hostile"&&(s.genesis.releaseTurn?.[f]??0)<=s.turn).sort((x,y)=>wealth(s,y)-wealth(s,x));
const outside=(s,a,foe)=>s.factions.filter(f=>f!==a&&f!==foe&&(s.genesis.releaseTurn?.[f]??0)<=s.turn&&lands(s,f).length&&D.political(s,a,f)==="allied"&&D.political(s,f,foe)==="neutral"&&!(D.camp(f)!=="free"&&D.camp(f)===D.camp(foe)));
function nearby(w,a,b,foe){
 const C=root.EVSCommand,s=w.state,reach=root.EVSEnvoys?.POLICY.sharedHexes,at=lands(s,b);if(!C||!reach||!foe||!at.length)return false;
 const spots=[...lands(s,foe).map(d=>d.hex),...(root.EVSSuggest?.enemies(w,a)??[]).filter(x=>x.owner===foe).map(x=>x.hex)];return at.some(d=>spots.some(h=>C.distance(d.hex,h)<=reach))}
// The reasons that hold as things stand, ticked in advance. The same ones the suggested proposals count.
function facts(w,a,b,request,foe,close=nearby(w,a,b,foe)){
 if(!foe||!["join-war","alliance"].includes(request)||!root.EVSCommand)return [];const s=w.state,ally=D.political(s,a,b)==="allied",fighting=D.political(s,b,foe)==="hostile";
 return [...(fighting?["shared-interest"]:[]),...(close||fighting||D.alarmed(s,b,foe)?["shared-threat"]:ally?[]:["distant-war"]),...(ally&&close?["local-risk"]:[]),...(D.view(s).agreements.some(x=>x.status==="breached"&&[x.a,x.b].includes(a)&&[x.a,x.b].includes(b))?["prior-betrayal"]:[])]}
// The chance of a yes, limited terms included: they take effect like any other agreement.
function yes(modifier,percent=100){let n=0;for(let x=1;x<=6;x++)for(let y=1;y<=6;y++)if(!D.diceOutcome(x+y+modifier).endsWith("refusal"))n++;return Math.round(n*percent/36)+"%"}
const when=(s,turn)=>root.EVSPlay?.date(s,turn)??"month "+(turn+1);
// What an ally's earlier refusal does to the chance, from D.patience.
const refused=(s,p)=>p.refused===null?"":"Refused in "+when(s,p.refused)+(p.cleared?", but the enemy has come into its land since, so that no longer counts.":p.recovers===null?"; that no longer counts.":", which leaves "+p.percent+"% of the usual chance. It recovers by "+when(s,p.recovers)+".");
// The engine keeps one live agreement of a kind per pair. An offered proposal has no effect in force, so a live
// agreement of the same kind is a leftover (for example a peace since broken by war) and is closed first.
function leftovers(s,a,b,request){
 const mutual=["alliance","truce"].includes(request);
 return D.view(s).agreements.filter(x=>x.status==="active"&&x.type===request&&(x.a===a&&x.b===b||mutual&&x.a===b&&x.b===a)&&request!=="join-war")
}
function create(panel,hooks){
 const doc=document,el=(tag,text,cls)=>{let n=doc.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;return n},btn=(text,fn,cls)=>{let n=el("button",text,cls);n.type="button";n.addEventListener("click",fn);return n};
 let base=null,shown=null,barred=false,context=null,fields={},checks=[],outcomeBox=null,rollButton=null,wasLocked=false;
 const body=el("div"),notice=el("p"),localPreview=el("div"),profiles=el("details"),record=el("div");
 body.id="dip-fields";profiles.id="dip-profiles";record.id="dip-record";notice.id="dip-error";localPreview.id="dip-result";notice.setAttribute("role","status");
 panel.append(body,notice,localPreview,profiles,record);
 function row(label,n,parent=body){let l=el("label");l.className="order-field";l.append(el("span",label),n);parent.append(l);n._row=l;return n}
 function select(key,label,options,preferred,fn,parent){let n=el("select");n.id="dip-"+key;const heads=new Map();for(const [v,t,under] of options){let o=el("option",t);o.value=String(v);if(!under){n.append(o);continue}if(!heads.has(under)){const g=el("optgroup");g.label=under;heads.set(under,g);n.append(g)}heads.get(under).append(o)}n.value=options.some(([v])=>String(v)===String(preferred))?String(preferred):String(options[0]?.[0]??"");fields[key]=n;row(label,n,parent);if(fn)n.addEventListener("change",fn);return n}
 function input(key,label,value="",type="text",parent){let n=el(type==="textarea"?"textarea":"input");n.id="dip-"+key;if(type!=="textarea")n.type=type;n.value=String(value);fields[key]=n;row(label,n,parent);return n}
 const val=k=>fields[k]?.value??"",checked=k=>!!fields[k]?.checked,signed=n=>(n>0?"+":"")+n;
 const rollFor=(s,a,b,request,why)=>calculate(s,a,b,request,why,false,"dice",[],null).modifier;
 const permission=(s,a,b)=>s.permissions.find(p=>p.actor===a&&p.owner===b);
 // Only proposals that would change something between these two factions are offered.
 function offers(s,a,b){
  const status=D.political(s,a,b),p=permission(s,a,b);if(status==="hostile")return ["truce"];if(status==="allied")return ["join-war"];
  return PROPOSALS.filter(k=>k!=="truce"&&!(k==="passage"&&p?.transit)&&!(k==="supply"&&p?.supply))
 }
 function preview(e,first=[]){
  try{
   notice.textContent="";if(!base||base.actor!==null||hooks.pending())throw Error("Set Control to Referee, and confirm or cancel the plan below the map first.");
   let cur=base;const before=first.map(a=>{const x={kind:"diplomacy",action:"end",agreement:a.id,breach:false,reason:"Browser diplomacy: end",evidence:"Referee: superseded by a new proposal"};x.result=D.preview(cur.state,x);cur=E.order(cur,x);return x});
   if(e.kind==="diplomacy")e.result=D.preview(cur.state,e);hooks.preview(e,before);return e
  }catch(x){notice.textContent=x.message;return null}
 }
 function rollResult(){
  const r=calculate(base.state,val("a"),val("b"),val("request"),checks.filter(c=>c.input.checked).map(c=>c.key),checked("coercion"),val("method"),[Number(val("die1")),Number(val("die2"))],val("direct"));
  // An ally who refused before: a yes also needs the second roll.
  if(needsSecond()&&r.outcome&&!r.outcome.endsWith("refusal")){const n=second();if(n===null)r.outcome=null;else if(n>left().percent){r.outcome="refusal";r.tooSoon=true}}
  return r
 }
 const left=()=>val("request")==="join-war"?D.patience(base.state,val("a"),val("b"),val("opponent")):null,needsSecond=()=>val("method")==="dice"&&(left()?.percent??100)<100;
 const second=()=>{const n=Number(val("again"));return val("again")!==""&&Number.isInteger(n)&&n>=1&&n<=100?n:null};
 const rolled=()=>val("method")==="direct"||val("die1")!==""&&val("die2")!==""&&(!needsSecond()||second()!==null);
 function build(){
  const r=rollResult(),request=val("request"),a=val("a"),b=val("b"),direct=val("method")==="direct",accepted=["agreement","enthusiastic-agreement"].includes(r.outcome)||r.outcome==="counteroffer",note=val("terms").trim(),what=label(request)+(request==="join-war"?" against "+val("opponent"):"");
  return {kind:"diplomacy",action:"negotiate",reason:"Browser diplomacy: negotiate",evidence:"Referee: "+a+" proposed "+what.toLowerCase()+" to "+b+(direct?" (referee decision)":" (2D6)"),a,b,request,opponent:request==="join-war"?val("opponent")||null:null,coercion:checked("coercion"),circumstances:checks.filter(c=>c.input.checked).map(c=>c.key),method:val("method"),dice:direct?null:[Number(val("die1")),Number(val("die2"))],direct:direct?val("direct"):null,acceptCounteroffer:r.outcome==="counteroffer",terms:accepted?note||what+(r.outcome==="counteroffer"?", on limited terms":""):"",level:0,expires:null,changedCircumstance:val("changedCircumstance").trim(),...(request==="join-war"?{again:{percent:left().percent,threat:left().threat,roll:needsSecond()?second():null}}:{})}
 }
 function submit(){
  if(!base||barred)return;const r=rollResult();
  if(!r.outcome){notice.textContent=r.validCirc?"Roll the dice first.":PICK_THREE;return}
  preview(build(),leftovers(base.state,val("a"),val("b"),val("request")))
 }
 function roll(){
  if(!base||barred||rollButton.disabled)return;const r=rollResult();if(!r.validCirc){notice.textContent=PICK_THREE;return}
  if(repeated()&&!val("changedCircumstance").trim()){notice.textContent="This was proposed before. Say what has changed since, then roll.";return}
  if(!rolled()){fields.die1.value=String(1+Math.floor(Math.random()*6));fields.die2.value=String(1+Math.floor(Math.random()*6));fields.again.value=String(1+Math.floor(Math.random()*100))}
  notice.textContent="";refreshOutcome();submit()
 }
 const repeated=()=>val("request")!=="join-war"&&D.view(base.state).attempts.has(JSON.stringify([val("a"),val("b"),val("request"),val("request")==="join-war"?val("opponent")||null:null]));
 function refreshOutcome(){
  if(!base||!outcomeBox)return;const r=rollResult(),sum=r.modifier;outcomeBox.replaceChildren();
  if(!r.validCirc)outcomeBox.append(el("strong","Too many reasons"),el("p",PICK_THREE));
  else if(!r.outcome){
   outcomeBox.append(el("strong",yes(sum,left()?.percent)+" yes"))
  }else outcomeBox.append(el("strong",({"outraged-refusal":"Outraged refusal (goodwill falls by 1)",refusal:r.tooSoon?"Refusal: asked again too soon":"Refusal",counteroffer:"Yes, on limited terms",agreement:"Agreement","enthusiastic-agreement":"Enthusiastic agreement (goodwill rises by 1)"})[r.outcome]));
  if(r.validCirc&&val("method")==="dice"){
   outcomeBox.append(el("p",(r.total===null?"2D6 ":val("die1")+" + "+val("die2")+" ")+signed(sum)+(r.total===null?"":" = "+r.total)+" · "+r.entries.filter((x,i)=>x[1]||i<2).map(([k,n])=>k+" "+signed(n)).join(" · ")));
   if(r.total===null)outcomeBox.append(el("p","6 or more is a yes"+(needsSecond()?", if a second roll of 1 to 100 is also "+left().percent+" or less":"")+".","dip-threshold"))
  }
  rollButton.textContent=rolled()?"Show the result":"Roll the dice";fields.changedCircumstance._row.hidden=!repeated()
 }
 const lastAsked=(s,a,b,request,opponent)=>D.view(s).attempts.get(JSON.stringify([a,b,request,request==="join-war"?opponent??null:null]));
 function relationsList(s,a){
  const v=D.view(s),box=el("div",undefined,"dip-relations"),foe=enemiesOf(s,a).find(f=>outside(s,a,f).length),out=new Set(foe?outside(s,a,foe):[]),groups=[["At war",[]],["Allied",[]],["Passage or supplies",[]],[foe?"Allied, but not at war with "+realm(foe)+" (click to ask them to join)":"",[]]];
  for(const f of s.factions)if(f!==a){const st=D.political(s,a,f),mine=permission(s,a,f),theirs=permission(s,f,a),has=p=>p&&(p.transit||p.supply);if(st==="hostile")groups[0][1].push([f,""]);else if(out.has(f)){const e=lastAsked(s,a,f,"join-war",foe);groups[3][1].push([f,e&&!e.result.agreement?"said no in "+when(s,e.turn):""])}else if(st==="allied")groups[1][1].push([f,""]);else if(has(mine)||has(theirs)){const what=p=>[p.transit?"passage":"",p.supply?"supplies":""].filter(Boolean).join(" and ");groups[2][1].push([f,[has(mine)?"gives "+what(mine):"",has(theirs)?"gets "+what(theirs):""].filter(Boolean).join(", ")])}}
  for(const [title,list] of groups){if(!list.length)continue;const p=el("div",undefined,"dip-relation");p.append(el("strong",title));for(const [f,note] of list){const g=v.attitude(a,f),b=btn(realm(f)+(note?" ("+note+")":""),()=>render({a,b:f,...(out.has(f)?{request:"join-war",opponent:foe}:{})}),"chip");b.title="Goodwill "+signed(g);b.disabled=wasLocked;p.append(b)}box.append(p)}
  if(!box.children.length)box.append(el("p","No wars, alliances or agreements.","subtle"));return box
 }
 function renderProfiles(){
  const open=profiles.open;profiles.replaceChildren();profiles.hidden=!base;if(!base)return;const s=(shown??base).state,f=val("b"),p=D.profile(f),st=D.standing(s,f);profiles.open=open;
  profiles.append(el("summary","About "+f));const box=el("section",undefined,"dip-profile");
  box.append(el("p",p.alignment+" · "+p.ambition),el("p","Fears: "+p.fear),el("p","Leans towards: "+p.affinity),el("p","Resents: "+p.grievance),el("p",(st.patrons.length?st.patrons.map(x=>st.status+" of "+x.faction).join(", ")+" · ":"")+"Holds "+st.retained+" of its "+st.home+" opening settlements"),el("small",p.note));profiles.append(box)
 }
 function render(keep={}){
  body.replaceChildren();notice.textContent="";fields={};checks=[];outcomeBox=null;if(!base){profiles.hidden=true;return}
  const s=base.state,v=D.view(s),armed=new Set(s.groups.map(g=>g.owner)),factions=[...s.factions.filter(f=>armed.has(f)).map(f=>[f,realm(f),"With an army"]),...s.factions.filter(f=>!armed.has(f)).map(f=>[f,realm(f),"Without an army"])],retained=k=>keep[k];
  const state=()=>{let a={};for(const [k,n] of Object.entries(fields))a[k]=n.type==="checkbox"?n.checked:n.value;for(const c of checks)a["circ:"+c.key]=c.input.checked;return a},rerender=()=>render(state()),anew=()=>render(Object.fromEntries(Object.entries(state()).filter(([k])=>!/^circ:|^coercion$|^changed|^die/.test(k))));
  select("a","Speaking for",factions,retained("a")??base.actor??"Lindon",()=>{chosen=true;hooks.speaker?.(val("a"));anew()});const a=val("a");
  body.append(relationsList(s,a));
  select("b","Talking to (or click them on the map)",factions.filter(x=>x[0]!==a),retained("b")??hooks.faction(context)??enemiesOf(s,a).flatMap(f=>outside(s,a,f))[0]??s.factions.find(f=>f!==a&&D.political(s,a,f)==="hostile")??"Dorwinion",()=>render({a,b:val("b")}));const b=val("b"),status=D.political(s,a,b);
  const line=el("p",({hostile:"At war",allied:"Allied",neutral:"Neutral"})[status]+" · goodwill "+signed(v.attitude(a,b))+" ("+D.attitudes[v.attitude(a,b)+2].toLowerCase()+")","dip-status");body.append(line);
  const options=offers(s,a,b);select("request","Proposal",options.map(k=>[k,label(k)+" ("+signed(D.requests[k].mod)+")"]),retained("request"),anew);const request=val("request"),wars=enemiesOf(s,a);
  if(request==="join-war"){const foes=s.factions.filter(f=>f!==a&&f!==b),mine=foes.filter(f=>D.political(s,a,f)==="hostile"&&D.political(s,b,f)!=="hostile");select("opponent","Against",(mine.length?mine:foes).map(f=>[f,realm(f)]),retained("opponent")??wars.find(f=>D.political(s,b,f)!=="hostile")??"Mordor",anew)}
  const terms=request==="truce"?D.terms(s,a,b):"peace",foe=request==="join-war"?val("opponent"):wars.find(f=>f!==b),close=nearby(base,a,b,foe),known=facts(base,a,b,request,foe,close),last=lastAsked(s,a,b,request,foe),later=last&&s.turn-last.turn;barred=terms===null;
  body.append(el("p",barred?realm(a)+" and "+realm(b)+" can't make peace: Good and Evil do not negotiate. A people of Men can give in, but the Númenóreans, Elves, Dwarves, Orcs and Sauron never do.":effect(request,realm(a),realm(b),val("opponent")&&realm(val("opponent")),verb(b," goes"," go"))+(terms==="submission"?FEEDS(realm(a),realm(b)):""),"dip-effect"));
  if(request==="join-war"&&known.length===0&&root.EVSCommand)body.append(el("p","No "+realm(foe)+" army is known near "+realm(b)+"'s lands. Once one is, a yes is likelier ("+yes(rollFor(s,a,b,request,facts(base,a,b,request,foe,true)),D.patience(s,a,b,foe).percent)+").","subtle"));
  if(last)body.append(el("p",request==="join-war"&&!last.result.agreement?refused(s,D.patience(s,a,b,foe)):"You asked in "+when(s,last.turn)+": "+(last.result.agreement?"yes.":"no. Ask again when something has changed. The other sides wait a year, or until they lose more land."),"subtle dip-last"));
  const news=!last?"":later>=(root.EVSEnvoys?.POLICY.againMonths??12)?later+" months have passed since.":close&&!last.circumstances.includes("shared-threat")?realm(foe)+" now threatens "+realm(b)+" too.":"";
  input("changedCircumstance","What has changed since?",retained("changedCircumstance")||news);
  const reasons=el("details",undefined,"dip-reasons"),picked=()=>checks.filter(c=>c.input.checked).length+(checked("coercion")?1:0),sum=el("summary"),title=()=>{sum.textContent="Reasons that change the odds"+(picked()?" ("+picked()+" chosen)":" (optional)")};reasons.append(sum);reasons.open=!!retained("reasonsOpen")||Object.keys(D.circumstances).some(k=>retained("circ:"+k)!==undefined&&retained("circ:"+k)!==known.includes(k))||!!retained("coercion");
  const grid=el("div",undefined,"dip-circumstances"),tick=(id,text,help,on)=>{let l=el("label"),c=el("input");c.type="checkbox";c.id=id;c.checked=!!on;l.title=help;c.setAttribute("aria-label",text+": "+help);l.append(c,el("span",text),el("small",help));grid.append(l);return c};
  fields.coercion=tick("dip-coercion","Threaten them (+1)","Always costs 1 goodwill. Needed for overwhelming force.",retained("coercion"));
  // Distance is not held against an ally asked to join a war.
  for(const [k,n] of Object.entries(D.circumstances))if(k!=="distant-war"||request!=="join-war"||status!=="allied")checks.push({key:k,input:tick("dip-circ-"+k,k.replaceAll("-"," ").replace(/^./,x=>x.toUpperCase())+" ("+signed(n)+")",circumstancesHelp[k],retained("circ:"+k)??known.includes(k))});
  reasons.append(el("p","Up to three, plus a threat.","subtle"),grid);body.append(reasons);
  outcomeBox=el("div",undefined,"dip-outcome");outcomeBox.setAttribute("role","status");body.append(outcomeBox);
  rollButton=btn("Roll the dice",roll,"primary big");rollButton.id="dip-roll";body.append(rollButton);reasons.hidden=outcomeBox.hidden=rollButton.hidden=barred;
  const own=el("details",undefined,"dip-own");own.append(el("summary","Use your own dice, or decide it yourself"));own.open=retained("method")==="direct"||!!retained("ownOpen");const holder=el("div",undefined,"dip-own-fields");own.append(holder);
  select("method","How",[["dice","My own 2D6"],["direct","I decide"]],retained("method")??"dice",()=>render({...state(),ownOpen:true}),holder);
  if(val("method")==="direct")select("direct","Answer",["agreement","enthusiastic-agreement","counteroffer","refusal","outraged-refusal"].map(x=>[x,x.replaceAll("-"," ").replace(/^./,c=>c.toUpperCase())]),retained("direct"),null,holder);
  for(const [k,t] of [["die1","First die"],["die2","Second die"]]){const d=input(k,t,retained(k)??"","number",holder);d.min="1";d.max="6";d.step="1";d._row.hidden=val("method")==="direct"}
  {const d=input("again","Second roll, 1 to 100",retained("again")??"","number",holder);d.min="1";d.max="100";d.step="1";d._row.hidden=!needsSecond()}
  input("terms","Terms or notes (optional)",retained("terms")??"","text",holder);
  const show=btn("Show the result",()=>submit());show.id="dip-preview";holder.append(show);own.hidden=barred;body.append(own);
  const change=el("div",undefined,"command-actions-row"),relation=(text,to,why)=>{const x=btn(text,()=>preview({kind:"relation",reason:"Browser diplomacy",a,b,relation:to,evidence:"Referee: "+why}));x.id="dip-"+to;change.append(x)};
  if(status!=="hostile")relation("Declare war on "+realm(b),"hostile",a+" declares war on "+b);
  if(status==="allied"&&!v.agreements.some(x=>x.status==="active"&&x.type==="alliance"&&[x.a,x.b].includes(a)&&[x.a,x.b].includes(b)))relation("End the alliance","neutral",a+" ends its alliance with "+b);
  body.append(change);
  title();const watch=()=>{title();refreshOutcome()};for(const n of [...Object.values(fields),...checks.map(c=>c.input)]){n.addEventListener("input",watch);n.addEventListener("change",watch)}
  renderProfiles();renderRecord();refreshOutcome();lock()
 }
 function renderRecord(){
  record.replaceChildren();if(!shown)return;const s=shown.state,v=D.view(s),all=v.agreements.filter(a=>a.status==="active"),me=val("a"),live=all.filter(x=>x.a===me||x.b===me),rest=all.filter(x=>!live.includes(x)),fold=(title)=>{const d=el("details",undefined,"dip-fold");d.append(el("summary",title));record.append(d);return d};
  const name=a=>D.requests[a.type].label;
  record.append(el("h3",realm(me)+(realm(me).endsWith("s")?"'":"'s")+" agreements made in play ("+live.length+")"));if(!live.length)record.append(el("p","None yet. Alliances and rights from the opening are in the list at the top.","subtle"));
  const draw=(list,into)=>{for(const a of list.slice().reverse()){let p=el("section",undefined,"dip-agreement");p.append(el("strong",realm(a.a)+" and "+realm(a.b)+": "+(PROPOSALS.includes(a.type)?label(a.type):name(a)+" (a record only)")),el("p","Since "+when(s,a.turn)+(a.terms.startsWith(PROPOSALS.includes(a.type)?label(a.type):"\0")?a.terms.slice(label(a.type).length).replace(/^, /," · "):" · "+a.terms)+(a.opponent&&!a.terms.includes(a.opponent)?" · against "+a.opponent:"")+(a.reviewDue?" · REVIEW DUE":"")));
   const end=(text,breach)=>{const x=btn(text,()=>preview({kind:"diplomacy",action:"end",agreement:a.id,breach,reason:"Browser diplomacy: end",evidence:"Referee: "+(breach?"agreement broken":"agreement ended")}));x.className="dip-end";return x},row=el("div",undefined,"command-actions-row");row.append(end("End it",false),end("Break it (goodwill falls by 2)",true));p.append(row);into.append(p)}};
  draw(live,record);if(rest.length)draw(rest,fold("Agreements between other sides ("+rest.length+")"));
  const notable=D.reviews(s).filter(r=>r.kind!=="border");if(notable.length){const d=fold("Worth a look ("+notable.length+")");for(const r of notable.slice(0,40))d.append(el("p",r.text))}
  const g=fold("Change goodwill by ruling"),n=el("select"),why=el("input");n.id="dip-change";why.id="dip-evidence";why.placeholder="What happened";for(const x of [2,1,-1,-2]){const o=el("option",signed(x));o.value=String(x);n.append(o)}n.value="1";
  const post=btn("Change goodwill between the two factions above",()=>{if(!why.value.trim()){notice.textContent="Say what happened first.";return}preview({kind:"diplomacy",action:"incident",a:val("a"),b:val("b"),change:Number(n.value),reason:"Browser diplomacy: incident",evidence:why.value.trim()})});post.id="dip-incident";g.append(n,why,post);
  const events=s.events.filter(e=>e.kind==="diplomacy").slice().reverse(),log=fold("History ("+events.length+")");
  for(const e of events.slice(0,40)){const x=e.action==="end"?v.agreements.find(a=>a.id===e.agreement):e;log.append(el("p","Turn "+e.turn+" · "+x.a+" and "+x.b+" · "+(e.action==="end"?(e.breach?"broke ":"ended ")+name(x):e.action==="incident"?"goodwill changed: "+e.evidence:D.requests[e.request].label+": "+(e.result.outcome==="counteroffer"?(e.result.agreement?"yes, on limited terms":"no"):e.result.outcome.replaceAll("-"," ")))+" · goodwill now "+signed(e.result.attitudeAfter)))}
  if(!events.length)log.append(el("p","Nothing yet."));lock()
 }
 function lock(){const all=[...body.querySelectorAll("input,select,button,textarea"),...record.querySelectorAll("input,select,button")];for(const n of all)n.disabled=wasLocked}
 let chosen=false,side=null;
 function update(w,active,sel,pending){
  const changed=w!==base,refresh=active!==shown,moved=JSON.stringify(sel??null)!==JSON.stringify(context??null);wasLocked=!w||w.actor!==null||pending;base=w;shown=active;context=sel;
  // The form speaks for the side being played, first to whoever it is at war with, until another speaker is picked.
  const played=changed&&w?hooks.playing?.(w)??null:side,taken=changed&&played&&played!==side;side=played;
  if(taken){chosen=false;render({a:played});hooks.speaker?.(played)}
  else if(changed)render(w?{a:val("a")||undefined,b:val("b")||undefined}:{});
  else if(refresh)renderProfiles();
  if(changed||refresh)renderRecord();
  // Inspecting a faction, army, settlement or hex on the map makes its owner the other party.
  // Until a speaker is chosen, a selected army speaks for its own side.
  if(moved&&w&&!pending&&!val("die1")){const f=hooks.faction(sel);if(!chosen&&sel?.type==="army"&&f&&w.state.factions.includes(f)){if(f!==val("a")){render({a:f});hooks.speaker?.(f)}}else if(f&&f!==val("a")&&f!==val("b")&&w.state.factions.includes(f))render({a:val("a"),b:f})}
  localPreview.replaceChildren();if(w&&active!==w&&["diplomacy","relation"].includes(active?.state.events.at(-1)?.kind))localPreview.append(el("p","Confirm or cancel this below the map.","notice"));
  lock();if(w&&w.actor!==null)notice.textContent="Set Control to Referee to speak for both sides."
 }
 // Open the form already filled in, e.g. passage for a march planned on the campaign panel.
 function preset(a,b,request,more={}){chosen=true;render({a,b,request,...more});hooks.speaker?.(a)}
 return {update,build,submit,preset};
}
// The decision in plain words, shown above the journal details in the shared preview.
function describe(e){
 if(e.kind==="relation")return realm(e.a)+" and "+realm(e.b)+({hostile:" will be at war.",neutral:" will no longer be allied.",allied:" will be allied."}[e.relation]??"");
 const g=e.result?.attitudeAfter,mood=" Goodwill between them: "+(g>0?"+":"")+g+".",A=realm(e.a),B=realm(e.b);
 if(e.action==="incident")return "Goodwill between "+A+" and "+B+" changes."+(g===undefined?"":mood);
 if(e.action==="end")return "The agreement between "+A+" and "+B+(e.breach?" is broken.":" ends.");
 if(e.result.submission)return A+verb(e.a," submits"," submit")+" to "+B+", and the war between them ends. "+B+"'s armies may cross its land and draw food from its depots.";
 const yes=e.result.agreement;return B+(yes?verb(e.b," agrees"," agree")+" to ":verb(e.b," turns"," turn")+" down ")+A+(A.endsWith("s")?"'":"'s")+" proposal: "+label(e.request).toLowerCase()+"."+(yes?" "+effect(e.request,A,B,e.opponent&&realm(e.opponent),verb(e.b," goes"," go")):(e.result.tooSoon?" They were asked again too soon after their last refusal.":"")+" Nothing changes between them."+(e.result.attitudeAfter<e.result.attitudeBefore?mood:""))
}
// Allies are never drawn into a war automatically. For each war that begins between two states, these are the allies
// of the faction attacked who are not yet fighting the attacker, one row per ally and attacker, for the referee to decide.
function allyCalls(before,after){
 const rows=new Map(),v=D.view(after);
 for(const e of after.events.slice(before.events.length)){
  const [attacker,target]=e.kind==="relation"&&e.relation==="hostile"?[e.a,e.b]:e.kind==="diplomacy"&&e.request==="join-war"&&e.result.agreement?[e.b,e.opponent]:[];
  if(!attacker||D.political(before,attacker,target)==="hostile"||D.political(after,attacker,target)!=="hostile")continue;
  for(const ally of after.factions){
   if(ally===attacker||D.political(after,ally,target)!=="allied"||D.political(after,ally,attacker)==="hostile")continue;
   const key=JSON.stringify([ally,attacker]),row=rows.get(key);if(row){if(!row.targets.includes(target))row.targets.push(target);continue}
   const release=after.genesis.releaseTurn?.[ally]??0;
   rows.set(key,{ally,attacker,targets:[target],alsoAllied:D.political(after,ally,attacker)==="allied",goodwill:v.attitude(ally,attacker),releaseTurn:release>after.turn?release:null})
  }
 }
 return [...rows.values()]
}
function allyJoins(row){return {kind:"relation",reason:"Browser ally joins war",a:row.ally,b:row.attacker,relation:"hostile",evidence:"Referee: "+row.ally+" joins the war beside its ally "+row.targets.join(" and ")}}
root.EVSDiplomacy=Object.freeze({refused,enemiesOf,outside,facts,create,describe,calculate,label,leftovers,PROPOSALS,allyCalls,allyJoins});
})(globalThis);
