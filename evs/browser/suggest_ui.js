/* EVS suggested orders: a short list at the top of the Campaign panel for factions the referee has handed over.
   Approve gives the order, Change opens it in the ordinary move form, Skip hides it for the month. */
(function(root){
"use strict";
const G=root.EVSSuggest;
// Remembered in this browser, like the hints: whether the sides nobody plays act without asking.
const KEY="evs-others-act",GUESS="evs-estimate-fights",ticked=key=>{try{return root.localStorage?.getItem(key)==="1"}catch{return false}},unasked=()=>ticked(KEY),estimates=()=>ticked(GUESS);
function create(host,ctx){
 let w=null,locked=true,waiting=false,choosing=false,reading=false,settled="",asked=false,how=false;
 // Sides the player has kept, and those among them that asked for suggestions (until hidden again).
 const played=()=>{const on=G.handed(w);return on.length?G.offered(w).filter(f=>!on.includes(f)):[]},advised=()=>asked?played():[],wanted=()=>[...advised(),...G.handed(w)];
 const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;return n};
 const btn=(text,fn,cls)=>{const b=node("button",text,cls);b.type="button";b.disabled=locked;b.addEventListener("click",()=>{try{fn()}catch(e){ctx.message("Error: "+e.message)}});return b};
 const names=()=>{const m=ctx.model();return {army:m.armyName,place:m.placeName}};
 // The list is worked out a couple of seconds at a time, so the page stays usable while many factions think.
 // Each part puts the earlier message back, because the next one only follows while the Campaign tab is open.
 function work(){
  waiting=true;const go=()=>{waiting=false;if(!w||locked||ctx.hidden?.()||G.ready(w,wanted()))return;const was=ctx.status(),left=G.waitingFor(w,wanted());try{ctx.busy((left.length===1?left[0]+" is weighing its options.":left.length+" factions are weighing their options, "+left[0]+" next.")+" This can take up to half a minute.",()=>{G.work(w,names(),undefined,wanted());ctx.message(settled)})}catch(e){ctx.message("Error: "+e.message)}
   if(!/weighing/.test(was))settled=was};
  if(typeof root.setTimeout==="function")root.setTimeout(go,0);else go();
 }
 // Who suggests orders: every faction but the one played, or any choice of them.
 const changeTo=fs=>{const was=G.handed(w),off=was.filter(f=>!fs.includes(f)),on=fs.filter(f=>!was.includes(f));let next=w;if(off.length)next=G.hand(next,off,false);if(on.length)next=G.hand(next,on,true);
  const own=G.offered(w).filter(f=>!fs.includes(f)),text=!fs.length?"You play every side again. Orders already approved stay in force.":(own.length?"You play "+title(own)+standing(own)+". The other sides suggest":"Every side suggests")+(unasked()&&own.length?" and carry out their orders each month without asking.":" orders each month, for you to approve, change or skip.");ctx.replace(next,on.length?"Hand over "+title(on):"Take back "+title(off),text)};
 // At the outset a player should know which war they are in, and with whom.
 const standing=own=>{if(own.length!==1)return "";const D=root.EVS.module("./diplomacy.cjs"),s=w.state,active=f=>s.sites.some(d=>d.owner===f&&(d.production??0)>0),of=k=>s.factions.filter(f=>f!==own[0]&&active(f)&&D.political(s,own[0],f)===k).map(root.EVSMapModel.realm),war=of("hostile"),with_=of("allied"),say=a=>a.length>4?a.length+" peoples":a.join(", ").replace(/, ([^,]*)$/," and $1");
  return (war.length?", at war with "+say(war):", at peace")+(with_.length?" and allied with "+say(with_):"")};
 const title=fs=>fs.length===G.offered(w).length?"every faction":fs.length>3?fs.length+" factions":fs.join(", "),big=s=>s[0].toUpperCase()+s.slice(1);
 const said=key=>key===KEY?(unasked()?"The other sides now carry out their orders each month without asking.":"The other sides now ask you to approve their orders."):estimates()?"Battles between the other sides no longer stop the campaign.":"The campaign now stops at every battle.";
 // The common choice in one step: the side you play, with every other side suggesting its own orders.
 function side(){
  const all=G.offered(w),on=G.handed(w),own=all.filter(f=>!on.includes(f)),now=!on.length?"every":!own.length?"none":own.length===1?own[0]:"some";
  const l=node("label","You play "),s=node("select");s.id="suggest-side";s.disabled=locked;
  for(const [v,t] of [["every","every side"],...(now==="some"?[["some",own.length+" sides"]]:[]),...all.map(f=>[f,f]),["none","no side: all of them suggest"]]){const o=node("option",t);o.value=v;s.append(o)}
  s.value=now;s.addEventListener("change",()=>{const v=s.value;if(v==="some")return;try{changeTo(v==="every"?[]:all.filter(f=>f!==v));if(all.includes(v))ctx.frame?.(v)}catch(e){ctx.message("Error: "+e.message)}});l.append(s);return l
 }
 function chooser(){
  const d=node("details",undefined,"suggest-sides"),on=new Set(G.handed(w)),grid=node("div",undefined,"suggest-grid");d.id="suggest-sides";d.open=choosing;d.addEventListener("toggle",()=>{choosing=d.open});d.append(node("summary","Play several sides"));
  for(const f of G.offered(w)){const l=node("label",undefined,"command-check"),i=node("input");i.type="checkbox";i.checked=on.has(f);i.disabled=locked;i.addEventListener("change",()=>{try{changeTo(i.checked?[...on,f]:[...on].filter(x=>x!==f))}catch(e){ctx.message("Error: "+e.message)}});l.append(i,node("span",f));grid.append(l)}
  d.append(grid);return d
 }
 // A proposal to a side you play waits for your own answer.
 function proposal(x){
  const c=node("article",undefined,"suggestion"),row=node("div",undefined,"command-actions-row"),text={truce:x.submits?" offers to submit to "+x.b:" asks "+x.b+" for peace",alliance:" asks "+x.b+" for an alliance",supply:" asks "+x.b+" to feed its armies","join-war":" asks "+x.b+" to join the war against "+x.opponent}[x.request];c.append(node("strong",x.faction+text),node("p",x.why.replace(/ Odds: .*$/,"")),node("p","You play "+x.b+", so the answer is yours.","subtle"));
  const say=(t,answer,cls)=>btn(t,()=>{const a=G.approve(w,x,names(),answer);ctx.preview(a.next,a.summary)},cls);row.append(say("Say yes","agreement","primary"),say("Say no","refusal"),btn("Answer later",()=>ctx.replace(G.skip(w,x),"Put off "+x.title,x.faction+" may ask again in some months.")),btn("Show on map",()=>ctx.inspect(x.to)));c.append(row);return c
 }
 function card(x,several=G.handed(w).length>1){
  const c=node("article",undefined,"suggestion"),row=node("div",undefined,"command-actions-row");c.append(node("strong",(several?x.faction+": ":"")+x.title),node("p",x.why));
  // Advice to hold on takes no order: the besiegers stay where they are.
  if(x.kind==="hold"){row.append(btn("Skip",()=>ctx.replace(G.skip(w,x),"Skip "+x.title,"Skipped for this month: "+x.title+".")),btn("Show on map",()=>ctx.inspect(x.to)));c.append(row);return c}
  if(x.passage.length){const lands=x.passage.map(f=>root.EVSMapModel?.realm(f)??f).join(", "),ruling="Approving allows them as your ruling, after you confirm.";
   if(x.passage.length<5)c.append(node("p","Needs passage and supplies through "+lands+". "+ruling,"subtle"));
   else{const d=node("details",undefined,"subtle");d.append(node("summary","Needs passage and supplies through "+x.passage.length+" lands. "+ruling),node("p",lands+"."));c.append(d)}}
  if(x.kind==="talk")c.append(node("p","Approving rolls the dice and shows the answer before anything changes.","subtle"));
  row.append(btn("Approve",()=>{const a=G.approve(w,x,names());if(a.confirm)ctx.preview(a.next,a.summary);else ctx.replace(a.next,x.faction+": "+x.title,"Approved: "+x.title+". Continue carries it out.")},"primary"));
  if(!["take","walls","claim"].includes(x.kind)&&!x.leave)row.append(btn("Change",()=>x.kind==="talk"?ctx.talk(x):ctx.change(x.ids,x.to)));
  row.append(btn("Skip",()=>ctx.replace(G.skip(w,x),"Skip "+x.title,(x.kind==="talk"?"Skipped for some months: ":"Skipped for this month: ")+x.title+"."+(x.aim?" "+x.faction+" now looks for a target of its own.":""))),btn("Show on map",()=>ctx.inspect(x.to)));
  c.append(row);return c
 }
 // Like a single Approve: at once, unless passage or an answer from another people needs a look first.
 // onward: the campaign then continues, once a look has been confirmed.
 function approveAll(rows,onward=false){const a=G.approveAll(w,names(),rows);if(rows.some(x=>x.passage.length||x.kind==="talk")){ctx.preview(a.next,a.summary,onward);return}
  const left=/^Left out: .*/m.exec(a.summary)?.[0];ctx.replace(a.next,"Approve suggested orders","Approved "+a.approved+(a.approved===1?" order":" orders")+". Continue carries "+(a.approved===1?"it":"them")+" out."+(left?" "+left:""));if(onward)ctx.advance()}
 const askButton=cls=>{const b=btn("Suggest orders for my side",()=>{asked=true;if(ctx.selectedArmy())ctx.show();else render()},cls);b.id="suggest-mine";b.title="Lists what your own armies could do this month. Nothing happens until you approve an order.";return b};
 const sorted=rows=>{const toYou=rows.filter(x=>x.kind==="talk"&&G.answers(w,x.b));return [toYou,rows.filter(x=>!toYou.includes(x))]};
 // The player's own side: suggestions only when asked for, then after every month until hidden. Each one waits for approval.
 function ownSide(){
  const own=played();if(!own.length)return;
  const army=ctx.selectedArmy(),owner=army&&w.state.groups.find(g=>g.id===army)?.owner;if(army&&!own.includes(owner))return;
  const box=node("section",undefined,"command-editor suggestions");box.id="own-suggestions";
  if(!advised().length){box.append(askButton(army?"link":undefined));host.append(box);return}
  if(!G.ready(w,own)){if(army)return;box.append(node("h3","Suggestions for "+title(own)),node("p","Working out this month's suggestions…","subtle"));host.append(box);return}
  const [toYou,rows]=sorted(G.list(w,names(),{of:own,advice:true})),n=toYou.length+rows.length;
  if(army){if(!n)return;box.append(btn(n+(n===1?" suggestion":" suggestions")+" for your side. See "+(n===1?"it":"them"),()=>ctx.show(),"link"));host.append(box);return}
  const head=node("div",undefined,"army-head");head.append(node("h3","Suggestions for "+title(own)),btn("Hide",()=>{asked=false;render()}));box.append(head);
  const orders=rows.filter(x=>x.kind!=="hold");const bar=node("div",undefined,"command-actions-row");
  if(orders.length>1){const go=btn("Approve all "+orders.length,()=>approveAll(orders));go.id="suggest-mine-all";bar.append(go)}
  // With nothing else to answer, the ordinary month is one click.
  if(orders.length&&!toYou.length&&unasked()&&G.handed(w).length&&!G.list(w,names()).some(x=>x.kind==="talk"&&G.answers(w,x.b))){const go=btn(orders.length>1?"Approve all "+orders.length+" and continue":"Approve and continue",()=>approveAll(orders,true),"primary");go.id="suggest-mine-go";go.title="Gives these orders and carries out the month, as Continue does.";bar.append(go)}
  if(bar.children.length)box.append(bar)
  for(const x of toYou)box.append(proposal(x));for(const x of rows)box.append(card(x,own.length>1));
  if(!n)box.append(node("p","Nothing to suggest for your side this month.","subtle"));host.append(box)
 }
 function render(){
  host.replaceChildren();if(!w||w.actor!==null||w.state.phase!=="orders")return;const on=G.handed(w);
  if(!on.length){if(ctx.selectedArmy())return;const all=G.offered(w);if(!all.length)return;
   const b=node("section",undefined,"suggest-offer"),play=side();b.append(play,node("p","Pick one side and the others suggest their own orders.","subtle"),chooser());host.append(b);return}
  ownSide();if(!locked&&!waiting&&!G.ready(w,wanted())&&ctx.model()?.s===w.state)work();
  const box=node("section",undefined,"command-editor suggestions"),head=node("div",undefined,"army-head"),name=big(title(on)),one=on.length===1||name==="Every faction",alone=unasked()&&on.length<G.offered(w).length,verb=alone?(one?" acts alone":" act alone"):one?" suggests":" suggest";box.id="suggestions";
  if(!G.ready(w)){box.append(node("h3",name+verb),node("p","Working out this month's suggestions…","subtle"));host.append(box);return}
  const every=G.list(w,names(),{advice:!alone}),[toYou,rows]=sorted(every);
  if(ctx.selectedArmy()){const n=alone?0:rows.length,text=[toYou.length?(toYou.length===1?"A proposal waits":toYou.length+" proposals wait")+" for your answer":"",n?n+(n===1?" suggested order":" suggested orders"):""].filter(Boolean).join(". ");if(!text)return;box.append(btn(text+". See "+(toYou.length+n===1?"it":"them"),()=>ctx.show(),"link"));host.append(box);return}
  head.append(node("h3",name+verb),side());box.append(head);for(const x of toYou)box.append(proposal(x));
  const orders=rows.filter(x=>x.kind!=="hold");if(!alone&&(orders.length>1||orders.length&&on.length>1&&on.length<G.offered(w).length)){const go=btn(orders.length>1?"Approve all "+orders.length:"Approve 1 order",()=>approveAll(orders),"primary");go.id="suggest-all";box.append(go)}
  // Once the other sides neither ask nor stop the campaign, how they act is settled and folds away.
  let into=box;if(alone&&estimates()){into=node("details",undefined,"suggest-others");into.id="suggest-how";into.open=how;into.addEventListener("toggle",()=>{how=into.open});into.append(node("summary","How they act"));box.append(into)}
  const rest=into;
  // Playing a side: the others' plans stay folded, so your own armies come first and their moves can stay a surprise.
  const tick=(id,key,text)=>{const l=node("label",undefined,"command-check"),i=node("input");i.type="checkbox";i.id=id;i.checked=ticked(key);i.disabled=locked;i.addEventListener("change",()=>{try{root.localStorage.setItem(key,i.checked?"1":"0")}catch{}ctx.message(said(key));render()});l.append(i,node("span",text));rest.append(l);return l};
  if(on.length<G.offered(w).length)tick("suggest-unasked",KEY,"Carry out their orders without asking");
  tick("suggest-estimate",GUESS,"Settle their battles without stopping").title="Battles between sides nobody plays. The computer fights the big ones in Lost Battles and estimates the small Warhammer fights. The report lists each one, and Undo goes back to the last so that you can play it.";
  if(rows.length&&on.length>1&&on.length<G.offered(w).length){into=node("details",undefined,"suggest-others");into.open=reading;into.addEventListener("toggle",()=>{reading=into.open});into.append(node("summary",rows.length===1?"Read the order":"Read the "+rows.length+" orders"));rest.append(into)}
  for(const x of rows)into.append(card(x));
  if(!every.length&&!alone)box.append(node("p","Nothing more to suggest this month."+(on.length>1?" Factions at peace, or with nothing in reach, keep their armies at home.":""),"subtle"));
  rest.append(chooser());host.append(box)
 }
 return {advised,update:(next,disabled)=>{w=next;locked=!!disabled;render()}}
}
root.EVSSuggestUI=Object.freeze({create,unasked,estimates,settle:()=>{try{root.localStorage.setItem(GUESS,"1")}catch{}}});
})(globalThis);
