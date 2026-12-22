/* EVS suggested orders: a short list at the top of the Campaign panel for factions the referee has handed over.
   Approve gives the order, Change opens it in the ordinary move form, Skip hides it for the month. */
(function(root){
"use strict";
const G=root.EVSSuggest;
function create(host,ctx){
 let w=null,locked=true,waiting=false;
 const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;return n};
 const btn=(text,fn,cls)=>{const b=node("button",text,cls);b.type="button";b.disabled=locked;b.addEventListener("click",()=>{try{fn()}catch(e){ctx.message("Error: "+e.message)}});return b};
 const names=()=>{const m=ctx.model();return {army:m.armyName,place:m.placeName}};
 function work(){
  waiting=true;const go=()=>{waiting=false;if(!w||locked||G.ready(w))return;const was=ctx.status();try{ctx.busy(G.handed(w).join(", ")+" is weighing its options. This can take up to half a minute.",()=>{G.list(w,names());ctx.message(was)})}catch(e){ctx.message("Error: "+e.message)}};
  if(typeof root.setTimeout==="function")root.setTimeout(go,0);else go();
 }
 function card(x){
  const c=node("article",undefined,"suggestion"),row=node("div",undefined,"command-actions-row");c.append(node("strong",x.title),node("p",x.why));
  if(x.passage.length)c.append(node("p","Needs passage and supplies through "+x.passage.join(", ")+". Approving grants them as your ruling, after a preview.","subtle"));
  row.append(btn("Approve",()=>{const a=G.approve(w,x,names());if(a.confirm)ctx.preview(a.next,a.summary);else ctx.replace(a.next,x.faction+": "+x.title,"Approved: "+x.title+". Continue carries it out.")},"primary"));
  if(x.kind!=="take")row.append(btn("Change",()=>ctx.change(x.ids,x.to)));
  row.append(btn("Skip",()=>ctx.replace(G.skip(w,x.key),"Skip "+x.title,"Skipped for this month: "+x.title+".")),btn("Show on map",()=>ctx.inspect(x.to)));
  c.append(row);return c
 }
 function render(){
  host.replaceChildren();if(!w||w.actor!==null||w.state.phase!=="orders")return;const on=G.handed(w);
  if(!on.length){if(ctx.selectedArmy())return;
   for(const f of G.POLICY.factions.filter(f=>w.state.groups.some(g=>g.owner===f))){const b=node("section",undefined,"suggest-offer"),go=btn("Let "+f+" suggest its orders",()=>ctx.replace(G.hand(w,f,true),"Hand over "+f,f+" will suggest orders each month. You approve, change or skip each one."));go.id="suggest-on";b.append(node("p","Don't want to run every side yourself?"),go);host.append(b)}
   return}
  const box=node("section",undefined,"command-editor suggestions"),head=node("div",undefined,"army-head");box.id="suggestions";
  if(!G.ready(w)){box.append(node("h3",on.join(", ")+" suggests"),node("p","Working out this month's suggestions…","subtle"));host.append(box);if(!locked&&!waiting&&ctx.model()?.s===w.state)work();return}
  const rows=G.list(w,names());
  if(ctx.selectedArmy()){if(!rows.length)return;box.append(btn(on.join(", ")+" suggests "+rows.length+(rows.length===1?" order":" orders")+". See "+(rows.length===1?"it":"them"),()=>ctx.show(),"link"));host.append(box);return}
  const stop=btn("Stop suggestions",()=>{let next=w;for(const f of on)next=G.hand(next,f,false);ctx.replace(next,"Take back "+on.join(", "),"You give "+on.join(", ")+"'s orders again. Orders already approved stay in force.")});stop.id="suggest-off";
  head.append(node("h3",on.join(", ")+" suggests"),stop);box.append(head);
  for(const x of rows)box.append(card(x));if(!rows.length)box.append(node("p","No more suggestions this month.","subtle"));host.append(box)
 }
 return {update:(next,disabled)=>{w=next;locked=!!disabled;render()}}
}
root.EVSSuggestUI=Object.freeze({create});
})(globalThis);
