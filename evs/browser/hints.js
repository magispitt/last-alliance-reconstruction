/* First-campaign hints: one short line at the top of the panel, shown only while that step is the next thing to do and
   until it has been done once. Decisions that need the player are the next-step box's job (command_ui.js), and a hint
   gives way to it. Which hints are finished is remembered in this browser, never in a save. */
(function(root){
"use strict";
const KEY="evs-hints";
const TEXT={
 commit:"Nothing has happened yet. Read the plan at the bottom of the page, then press Confirm.",
 diplomacy:"Choose who speaks, then click another realm on the map. You see the odds before you roll.",
 undo:"Undo, next to Continue, takes all of that back. Your campaign saves itself as you go.",
 side:"Choose the side you play. The others then give their own orders.",
 select:"Click an army on the map to give it an order.",
 ally:"An enemy army is near, and an ally of yours is not in this war yet. You can ask it to join under Diplomacy.",
 move:"Press Move army, then click where it should go. Later you can simply right-click the destination."
};
// What the player has just shown they know. x is the page as it stands, before the same page at the last look.
function learned(x,before){
 const out=[];
 if(x.sided)out.push("side");
 if(x.army)out.push("side","select");
 if(x.moving)out.push("select","move");
 if(x.pane==="diplomacy")out.push("ally");
 if(x.trial&&x.pane==="diplomacy")out.push("diplomacy");
 if(before?.trial&&!x.trial&&x.campaign!==before.campaign)out.push("commit");
 if(before?.ran&&x.campaign!==before.campaign)out.push("undo");
 return out
}
function next(x,done){
 if(!x.campaign||!x.referee||x.busy)return null;
 const want=x.trial?"commit":x.pane==="diplomacy"?"diplomacy":x.pane!=="command"||x.urgent?null:x.ran&&!done.has("undo")?"undo":x.ally&&!done.has("ally")?"ally":x.orders?null:x.army?(x.moving?null:"move"):done.has("side")?"select":"side";
 return want&&!done.has(want)?want:null
}
function create(box,again,look,storage){
 let done=new Set(),off=false,before=null;
 try{const x=JSON.parse(storage?.getItem(KEY)??"{}");off=x.off===true;done=new Set(Array.isArray(x.done)?x.done:[])}catch{}
 const save=()=>{try{storage?.setItem(KEY,JSON.stringify({off,done:[...done]}))}catch{}};
 const text=document.createElement("span"),stop=document.createElement("button");stop.type="button";stop.id="hints-off";stop.textContent="Turn off hints";
 stop.addEventListener("click",()=>{off=true;save();update()});box.append(text,stop);
 again.addEventListener("click",()=>{off=false;done=new Set();before=null;save();update()});
 function update(){
  const x=look(),fresh=learned(x,before).filter(k=>!done.has(k));before=x;
  if(fresh.length){for(const k of fresh)done.add(k);save()}
  const k=off?null:next(x,done);box.hidden=!k;if(k&&text.textContent!==TEXT[k])text.textContent=TEXT[k];
  again.hidden=!off&&!done.size
 }
 return {update}
}
root.EVSHints=Object.freeze({create,next,learned,TEXT});
})(globalThis);
