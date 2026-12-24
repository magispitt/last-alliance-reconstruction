/* The Lost Battles board, played by clicking. It only offers what the canonical rules accept: every move, attack, die and
   answer goes through the same journaled session the computer plays in, so a game here replays exactly. */
(function(root){
"use strict";
const E=root.EVS,ARROWS=["↑","→","↓","←"],WAYS=["up the board","to the right","down the board","to the left"];
const TYPES={HI:"heavy foot",AR:"foot archers",HO:"shield wall",PH:"pike block",LE:"legion foot",LI:"skirmishers",HC:"heavy riders",CA:"armoured riders",LC:"light riders",EL:"mûmakil",CH:"chariots",SCH:"scythed chariots"};
const GRADES={V:"Veteran",A:"Ordinary",L:"Levy",I:"Ordinary"},ABILITY={U:"uninspired",T:"timid",A:"average",I:"inspired",B:"brilliant"};
const GROUND={river:"River",stream:"Stream",shoreline:"Shore",marsh:"Marsh",woods:"Woods",hill:"Hill",camp:"Camp",fortifiedCamp:"Fortified camp",impassable:"Mountains",clear:""};
const EFFECT={river:"holds 8, hard fighting in the water",stream:"slows attacks across it",shoreline:"holds 8, no way off the board",marsh:"holds 8, hard going",woods:"holds 8, hard going",hill:"hard going uphill, helps an attack downhill",camp:"entering it ends a move",fortifiedCamp:"hard to attack, entering it ends a move",impassable:"nobody can enter"};
const HELP=[
 "Each turn you roll for commands, then spend them to move and attack. A group is counters from one zone that move together. One counter, or two veterans, cost 1 command. A larger group costs 2.",
 "Click your counters to pick a group. Zones you can reach turn green, and enemies you can attack turn red. Everyone in a zone must join an attack.",
 "Deploy first: reserves enter at the back of your side. Late arrivals can only use the middle rear zone.",
 "An attack rolls two dice for each attacker. A hit spends a fresh counter, and a second hit breaks it. The counter in front, outlined in gold, takes the hit.",
 "When a counter breaks, its whole army tests its nerve. Tired, surrounded or levy counters run first.",
 "An army breaks when it has fewer than three counters left (levies count half). Nobody wins outright if turn 10 ends first; the points then show who did better.",
 "The smaller army starts with points in hand, so it can win on points even when it loses the field.",
 "The star marks each side's key zone. Losing yours hurts your army's nerve.",
 "Generals give extra commands and attack bonuses where they stand. Leaders fight with their guard. Commanders move on their own and can rally troops who are hit.",
 "Heroes, magic, engines and beasts that stand with a counter can help or hinder a few attacks in the battle. This part is an adaptation for Middle-earth, not a Lost Battles rule."
];
const cap=x=>x?x[0].toUpperCase()+x.slice(1):x,plural=(n,one,many=one+"s")=>n+" "+(n===1?one:many),list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a.at(-1);
const price=n=>n?plural(n,"command"):"free";
const WAYS2=[0,0,1,2,3,4,5,6,5,4,3,2,1],chance=need=>{let n=0;for(let i=Math.max(2,need);i<=12;i++)n+=WAYS2[i];return Math.round(n/36*100)};
// Everything a group may legally do now, each at its lowest price. Same search as the computer player's, checked by the board rules.
function reach(s,ids,B,C){
 const us=ids.map(id=>s.units.find(u=>u.id===id)),out=new Map();if(!us.length)return [];const side=s.side,start=us[0].zone,enemy=z=>s.units.some(u=>u.side!==side&&u.zone===z&&["fresh","spent"].includes(u.status)),friends=z=>s.units.filter(u=>u.side===side&&u.zone===z&&["fresh","spent"].includes(u.status)&&!ids.includes(u.id));
 const gs=s.generals.filter(g=>g.side===side&&g.status==="active"),at=g=>g.code[1]==="L"?s.units.find(u=>u.id===g.guardId)?.zone:g.zone,free=gs.filter(g=>!g.activated&&!g.shavePending&&g.startZone===start).reduce((n,g)=>n+(g.activationLeft??0),0),budget=s.commands+free;
 function consider(actions,mode){
  let p;try{p=B.activationPlan(s,ids,actions,{mode})}catch{return false}
  if(p.cost>budget||p.attack&&(s.attackedZones.includes(p.attack.from)||s.blockedAttacks.includes(p.attack.from)))return true;
  if(gs.some(g=>g.guardId&&ids.includes(g.guardId)&&(g.activated||[...p.visits,p.zone].some(z=>gs.some(h=>h!==g&&z!==null&&at(h)===z)))))return true;
  const key=p.exit?"exit":p.attack?"attack|"+p.attack.to+"|"+p.attack.from+"|"+p.attack.discount:"move|"+p.zone+"|"+p.facing,old=out.get(key),x={kind:p.exit?"exit":p.attack?"attack":"move",actions,mode,plan:p,cost:p.cost,paid:Math.max(0,p.cost-free),zone:p.zone,facing:p.facing,to:p.attack?.to??null,from:p.attack?.from??null,one:!!p.attack?.discount};
  if(!old||x.plan.removals.length<old.plan.removals.length||x.plan.removals.length===old.plan.removals.length&&(x.cost<old.cost||x.cost===old.cost&&actions.length<old.actions.length))out.set(key,x);return true}
 function paths(mode,z,f,prefix,moves,seen){
  const most=Math.min(...us.map(u=>C.moveAllowance(u)))*(["double","fastDeployment"].includes(mode)?2:mode==="triple"?3:1);
  for(const d of [f,(f+1)%4,(f+3)%4,(f+2)%4]){const a=d===f?prefix:[...prefix,{kind:"turn",facing:d}],n=B.step(z,d);if(d!==f)consider(a,mode);
   if(n===null){consider([...a,{kind:"exit"}],mode);continue}if(enemy(n)){consider([...a,{kind:"attack"}],mode);continue}
   if(mode==="discount"||moves>=most||seen.has(n))continue;const next=[...a,{kind:"move"}],ok=consider(next,mode),there=friends(n);
   if(there.length){if(there[0].facing!==d)consider([...next,{kind:"turn",facing:there[0].facing}],mode);continue}
   if(ok)paths(mode,n,d,next,moves+1,new Set([...seen,n]))}}
 const modes=["normal"];if(us.length>1&&start!==null)modes.push("discount");if(us.length===1){modes.push("double");if(us[0].code==="VLE")modes.push("triple")}
 if(start!==null)for(const m of modes)paths(m,start,us[0].facing,[],0,new Set([start]));
 else{if(us.length===1&&["LI","EL"].includes(C.type(us[0])))modes.push("fastDeployment");for(const m of modes)for(const c of [2,1,3])for(let f=0;f<4;f++){const z=(side?15:0)+c,a=[{kind:"deploy",zone:z,facing:f}],there=friends(z);
  if(there.length&&there[0].facing!==f)continue;if(consider(a,m)&&!there.length)paths(m,z,f,a,0,new Set([z]))}}
 return [...out.values()];
}
function open({config,transcript=null,label,name=()=>null,men=()=>null,engine,save,close,document:doc=root.document,random=null,pace=650,own:yours=null}){
 const {M,A,Q}=engine,B=E.module("./native_board.cjs"),C=E.module("./native_core.cjs"),J=x=>JSON.parse(JSON.stringify(x));
 const st={session:transcript?M.replay(transcript):M.create(config),ai:null,sel:[],target:null,undo:[],log:[],job:null,front:{},own:false,fast:false,timer:null,view:0,general:null,ride:true,lend:null,trust:false,warned:0,note:"",help:false,saved:null,reverse:undefined,watch:[]};
 const head=M.view(M.create(config)).score; // the weaker army's points in hand before the first turn
 const S=()=>st.session.state,u=id=>S().units.find(x=>x.id===id),up=x=>["fresh","spent"].includes(x.status);
 const roll=random??(()=>{const a=new Uint8Array(1);do root.crypto.getRandomValues(a);while(a[0]>=252);return a[0]%6+1});
 const el=(tag,cls,text)=>{const x=doc.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x},add=(p,...xs)=>{for(const x of xs)p.append(x);return p};
 const button=(p,text,fn,{cls="",off=false,title=""}={})=>{const b=el("button",cls,text);b.type="button";b.disabled=off;if(title)b.title=title;b.addEventListener("click",e=>{e?.stopPropagation?.();attempt(fn)});p.append(b);return b};
 const attempt=fn=>{st.note="";try{fn()}catch(e){st.note=cap(e.message)+"."}draw()};
 const troop=x=>name(x)??TYPES[x.code.slice(1)],title=x=>cap(troop(x)),general=g=>g.name??name(g)??"The general";
 const describe=x=>[title(x),(GRADES[x.code[0]]??"Ordinary")+" "+TYPES[x.code.slice(1)],x.status==="spent"?"spent: one more hit breaks it":"fresh",men(x)?"about "+men(x).toLocaleString("en-CA")+" strong":"",x.activated?"already used this turn":""].filter(Boolean).join(", ");
 const bot=side=>!!st.ai?.includes(side)||st.lend===side,mine=side=>!bot(side),zoneOf=g=>g.code[1]==="L"?u(g.guardId)?.zone??null:g.zone,gens=side=>S().generals.filter(g=>g.side===side&&g.status==="active");
 const here=(z,side)=>S().units.filter(x=>up(x)&&x.zone===z&&(side===undefined||x.side===side)),human=()=>st.ai!==null&&!S().ended&&S().phase==="acting"&&mine(S().side)&&!st.job&&!S().pending;
 const say=(text,cls="")=>{if(text)st.log.unshift({text,cls,turn:S().turn});if(st.log.length>200)st.log.pop()};
 // Moves of the same kind in a row are told as one line.
 function did(who,units,what,verb){
  const last=st.log[0];
  if(last?.verb===verb&&last.who===who&&last.turn===S().turn&&verb!=="attack"){units=[...last.units,...units.filter(x=>!last.units.some(y=>y.id===x.id))];st.log.shift();if(units.length>1)what=plural(units.length,"counter")+" ("+list([...new Set(units.map(troop))])+")"}
  say(who+": "+what+" "+verb+".");Object.assign(st.log[0],{who,verb,units});
 }
 const seen=zone=>st.view===0?19-zone:zone,way=f=>st.view===0?(f+2)%4:f; // the player's own side sits at the bottom
 const store=()=>{const n=st.session.journal.length;if(n&&st.saved!==n){save(M.exportSession(st.session));st.saved=n}};

 // ---- What happened, in words ----
 function told(entry,before){
  const c=entry.command,s=S(),who=label[before.side]??"";
  if(c.kind==="begin"){say(label[s.side]+" rolls "+c.roll+" and has "+plural(s.commands,"command")+".","turn");return}
  if(c.kind==="activate"){const first=before.units.find(x=>x.id===c.ids[0]),what=c.ids.length===1?title(first):plural(c.ids.length,"counter")+" ("+list([...new Set(c.ids.map(id=>troop(before.units.find(x=>x.id===id))))])+")",r=entry.result;
   did(who,c.ids.map(id=>before.units.find(x=>x.id===id)),what,r.exit?"leave the field":r.attack?"attack":first.zone===null?"deploy":first.zone===r.zone?"turn":"move");if(r.removals?.length)say(plural(r.removals.length,"scythed chariot counter")+" lost in the move.")}
  if(c.kind==="commander"){const g=before.generals.find(x=>x.id===c.id);say(general(g)+(c.zone===null?" leaves the field.":" rides to another zone."))}
  if(c.kind==="attack")for(const x of entry.result){const a=before.units.find(y=>y.id===x.attacker);if(x.automaticRemoval){say(title(a)+" drive off the scythed chariots.");continue}
   const total=x.dice[0]+x.dice[1],need=Math.max(2,total-x.delta+1);say(title(a)+" roll "+total+", need "+need+(x.support?" with help on "+(x.support>0?"its":"the enemy's")+" side":"")+": "+(x.hits?plural(x.hits,"hit"):"no hit")+(x.allOut?", going all out":"")+(x.shattered.length?". "+list(x.shattered.map(id=>title(before.units.find(y=>y.id===id))))+" broken":"")+".",x.hits?"hit":"")}
  for(const h of s.history.slice(before.history.length)){
   if(h.event==="rally"){const g=s.generals.find(x=>x.id===h.general);say(general(g)+(h.success?" steadies the troops: the hit does not count.":h.killed?" is killed trying to steady the troops.":" cannot steady the troops."),h.killed?"hit":"")}
   if(h.event==="generalLoss"&&h.status!=="killed")say(general(s.generals.find(x=>x.id===h.id))+" is carried off the field.","hit");
   if(h.event==="morale")say(label[h.side]+(h.withdrawals.length?" loses its nerve: "+plural(h.withdrawals.length,"counter")+" "+(h.withdrawals.length===1?"runs":"run")+".":" holds its nerve."),h.withdrawals.length?"hit":"")}
  if(s.ended)say(s.fieldLoser===null?"Night falls. Neither army broke.":label[s.fieldLoser]+" breaks and leaves the field.","turn");
 }
 const perform=(command,provider)=>{const before=J(S()),entry=M.apply(st.session,command,provider);told(entry,before);return entry};

 // ---- Questions during a fight. The rules run again from the start of the attack with every answer so far kept. ----
 const twin=(a,b)=>a.code===b.code&&a.status===b.status&&troop(a)===troop(b)&&!S().generals.some(g=>g.guardId===a.id||g.guardId===b.id);
 function automatic(p,s){
  const x=p.context,side=Q.owner(p,s);
  if(side===null)return st.own&&mine(s.side)?undefined:roll();
  if(bot(side)||st.trust)return A.answer(s,p,{style:"balanced"});
  if(p.kind==="lead"){const z=x.zone,pick=st.front[z];return x.eligible.some(y=>y.id===pick)?pick:A.answer(s,p,{style:"balanced"})}
  if(p.kind==="defender"&&x.eligible.every(y=>twin(y,x.eligible[0])))return x.eligible[0].id;
  if(p.kind==="advance"&&!x.units.length)return x.commander?{ids:[],commander:false}:[];
  return undefined;
 }
 function resolve(){
  const job=st.job;let i=0;
  try{perform(job.command,(p,s)=>{if(i<job.answers.length)return job.answers[i++];const a=automatic(p,s);if(a===undefined)throw {ask:p,state:s};job.answers.push(a);i++;return a})}
  catch(e){if(!e.ask){st.job=null;throw e}job.prompt=e.ask;job.state=e.state;return}
  st.job=null;st.sel=[];st.target=null;st.undo=[];job.then?.();
 }
 const start=(command,then)=>{st.trust=false;st.job={command,answers:[],then};resolve()},answer=v=>{st.job.answers.push(v);st.job.prompt=null;resolve()};

 // ---- The computer's turns ----
 function run(){
  root.clearTimeout?.(st.timer);if(!st.ai||st.job||S().ended)return finishUp();const s=S();
  if(s.phase==="ready"&&st.reverse===undefined){const r=A.reversalSide(s);if(r!==null&&mine(r)&&st.ai.includes(s.order[s.orderIndex])){st.job={ask:"reverse"};draw();return}}
  const c=st.reverse?null:Q.next(st.session,{aiSides:st.lend===null?st.ai:[...st.ai,st.lend],die:roll,defaultProfile:{style:"balanced"}});st.watch=[];if(!c){store();return}
  const go=()=>{attempt(()=>{if(c.kind==="attack")start(c,run);else{if(c.kind==="begin")st.reverse=undefined;if(c.kind==="finish")st.lend=null;const p=perform(c,(q,z)=>automatic(q,z));st.watch=c.kind==="activate"?[p.result.zone,p.result.attack?.to].filter(z=>z!=null):[];st.undo=[];run()}})};
  if(st.fast)go();else st.timer=root.setTimeout(go,pace);
 }
 function finishUp(){st.watch=[];if(S().ended)store()}
 function begin(reverse=false){
  const s=S(),weather=s.orderIndex===0&&s.turn>1&&(s.wet||s.overcast||s.dust),side=reverse?s.order[1]:s.order[s.orderIndex];
  const go=(d,w)=>{perform({kind:"begin",roll:d,weatherRoll:w,options:{...A.beginOptions(s,side,w),reverse}});st.reverse=undefined;st.undo=[];st.front={};st.sel=[];st.job=null;
   if(st.ai.includes(S().side))run()};
  if(!st.own)return go(roll(),roll());st.job={dice:[],need:weather?2:1,then:d=>go(d[0],d[1]??roll()),what:weather?"Roll for commands, then for the weather":"Roll for commands"};
 }

 // ---- The player's orders ----
 const keep=()=>st.undo.push({state:J(S()),n:st.session.journal.length,log:[...st.log]});
 function riding(){const s=S(),z=st.sel.length?u(st.sel[0]).zone:undefined;return z===undefined?null:gens(s.side).find(g=>g.code[1]==="C"&&!g.activated&&g.zone===z&&!gens(s.side).some(h=>st.sel.includes(h.guardId)))??null}
 function order(x){
  const g=riding(),options={mode:x.mode},before=S();keep();
  // The commander goes along when asked and the rules allow it.
  const tries=g&&st.ride?[{...options,commander:g.id},options]:[options];let error=null;
  for(const o of tries){try{perform({kind:"activate",ids:[...st.sel],actions:x.actions,options:o});error=null;break}catch(e){error=e}}
  if(error){st.undo.pop();throw error}st.sel=[];st.target=null;st.general=null;
  if(S().pending){st.undo=[];start({kind:"attack"},()=>{if(S().ended)store()})}else if(S().ended)store();
 }
 // The computer plays the rest of this turn for the player: a whole line placed, or a tired turn finished.
 function lend(){st.lend=S().side;st.undo=[];st.sel=[];st.target=null;st.general=null;run()}
 const onField=side=>S().units.some(x=>up(x)&&x.side===side&&x.zone!==null);
 function end(){
  if(!onField(S().side)&&st.warned!==S().turn){st.warned=S().turn;throw Error("nobody of "+label[S().side]+" is on the field yet, and an army left in reserve can break without a fight. Press End turn again to wait all the same")}
  st.undo=[];perform({kind:"finish"},(p,s)=>automatic(p,s));st.sel=[];st.front={};st.general=null;st.target=null;store();run()}
 function pick(id){const x=u(id);if(human()&&x.side!==S().side&&options.some(o=>o.kind==="attack"&&o.to===x.zone))return clicked(x.zone);if(!human()||x.side!==S().side||x.activated){st.look=id;return}st.look=null;st.target=null;st.general=null;
  if(st.sel.includes(id))st.sel=st.sel.filter(y=>y!==id);else st.sel=st.sel.length&&u(st.sel[0]).zone===x.zone?[...st.sel,id]:[id]}
 function all(z){st.look=null;st.general=null;st.target=null;st.sel=here(z,S().side).filter(x=>!x.activated).map(x=>x.id);
  // A zone only holds so many: from the reserve, take as many as can go in together.
  if(z===null)while(st.sel.length>1&&!reach(S(),st.sel,B,C).length)st.sel.pop()}
 let options=[];
 function clicked(z){
  if(!human())return;
  if(st.general){const g=st.general;keep();try{perform({kind:"commander",id:g,zone:z});st.general=null}catch(e){st.undo.pop();throw e}return}
  const xs=options.filter(x=>x.kind==="attack"?x.to===z:x.kind==="move"&&x.zone===z&&z!==u(st.sel[0])?.zone);
  if(xs.length===1)return order(xs[0]);if(xs.length){st.target=z;return}
  if(here(z,S().side).length)all(z);else{st.sel=[];st.target=null}
 }
 const odds=(s,a,d,p,lead,x={})=>{const c=A.context(s,a,d,p,lead,!!x.half,x.bonus??0,!!x.helper),need=C.threshold(a,d)-C.modifiers(a,d,c)+1;return {need,chance:chance(need)}};
 const hitText=o=>o.need>12?"cannot hit":"hits on "+Math.max(2,o.need)+" or more ("+o.chance+"%)";
 function firstBlow(x){ // the best opening attack, before any bonus is paid for
  const s=S(),d=u(s.leads[x.to])??here(x.to,1-s.side)[0],p={...x.plan.attack,start:u(st.sel[0]).zone,facing:x.facing};if(!d)return null;let us=st.sel.map(u);if(us.some(a=>C.type(a)!=="LI"||a.status==="fresh"))us=us.filter(a=>C.type(a)!=="LI"||a.status==="fresh");
  return us.map(a=>odds(s,a,d,p,true)).sort((a,b)=>a.need-b.need)[0]??null}

 // ---- Drawing ----
 const shell=el("div","lbb");shell.setAttribute?.("role","dialog");shell.setAttribute?.("aria-modal","true");shell.setAttribute?.("aria-label","Lost Battles board");
 function counter(x,{reserve=false}={}){
  const s=S(),b=el("button","lbb-counter lbb-s"+x.side+(x.status==="spent"?" spent":"")+(x.activated&&x.side===s.side&&s.phase==="acting"?" used":"")+(st.sel.includes(x.id)?" picked":"")+(!reserve&&s.leads[x.zone]===x.id?" lead":""));b.type="button";b.title=describe(x);b.setAttribute?.("aria-label",describe(x)+(st.sel.includes(x.id)?", selected":""));
  const t=C.type(x);add(b,el("span","lbb-icon",x.evsAsset?({giant:"T",beast:"W",mumak:"M",chariot:"C"})[x.evsAsset.kind]??"★":({HI:x.code.slice(1)==="AR"?"➶":"⛨",LI:"➶",HC:"♞",LC:"♘",EL:"M",CH:"C"})[t]),el("span","lbb-grade",({V:"●●●",A:"●●",I:"●●",L:"●"})[x.code[0]]));
  if(S().generals.some(g=>g.status==="active"&&g.guardId===x.id))add(b,el("span","lbb-star","♛"));
  if(S().evsTactical?.supports.some(y=>y.host===x.id&&y.remaining>0))add(b,el("span","lbb-help","✦"));
  b.addEventListener("click",e=>{e?.stopPropagation?.();attempt(()=>pick(x.id))});return b;
 }
 function chip(g){const b=el("button","lbb-general lbb-s"+g.side+(st.general===g.id?" picked":""),"♛ "+general(g));b.type="button";b.title=general(g)+", "+ABILITY[g.code[0]]+(g.code[1]==="L"?" leader, fighting with a guard":" commander")+(g.activated?", already moved":"");
  b.addEventListener("click",e=>{e?.stopPropagation?.();attempt(()=>{if(human()&&g.side===S().side&&g.code[1]==="C"&&!g.activated){st.sel=[];st.target=null;st.general=st.general===g.id?null:g.id}})});return b}
 function zone(z){
  const s=S(),us=here(z),tags=s.terrain[z]??[],box=el("div","lbb-zone"+tags.map(t=>" g-"+t).join("")+(tags.length&&[z-5,z+5].some(y=>(s.terrain[y]??[]).includes(tags[0]))?" down":"")),mv=options.filter(x=>x.kind==="move"&&x.zone===z&&z!==u(st.sel[0])?.zone),at=options.filter(x=>x.kind==="attack"&&x.to===z);
  if(mv.length)box.className+=" can";if(at.length)box.className+=" foe";if(st.watch.includes(z))box.className+=" watch";if(st.target===z)box.className+=" target";
  if(st.general&&human()&&here(z,s.side).length&&zoneOf(s.generals.find(g=>g.id===st.general))!==z)box.className+=" can";
  const key=s.keyZones.indexOf(z),names=tags.map(t=>GROUND[t]).filter(Boolean),head=el("div","lbb-head");add(head,el("span","",names.join(", ")));if(key>=0)add(head,el("span","lbb-key","★ key"));box.title=[...tags.filter(t=>EFFECT[t]).map(t=>GROUND[t]+": "+EFFECT[t]),key>=0?label[key]+"'s key zone":""].filter(Boolean).join(". ");add(box,head);
  if(us.length){const f=way(us[0].facing),stack=el("div","lbb-stack f"+f+(us.length>6?" many":""));add(stack,el("span","lbb-face",ARROWS[f]));for(const x of us)add(stack,counter(x));add(box,stack)}
  for(const side of [0,1])for(const g of gens(side))if(g.code[1]==="C"&&g.zone===z)add(box,chip(g));
  if(mv.length&&st.target!==z)add(box,el("span","lbb-cost",price(Math.min(...mv.map(x=>x.paid)))));if(at.length&&st.target!==z)add(box,el("span","lbb-cost","Attack: "+price(Math.min(...at.map(x=>x.paid)))));
  if(st.target===z){const w=el("div","lbb-ways");for(const x of [...mv,...at].sort((a,b)=>way(a.facing)-way(b.facing)))button(w,x.kind==="move"?ARROWS[way(x.facing)]:x.one?"One attacker, "+x.paid:"Attack, "+x.paid,()=>order(x),{title:x.kind==="move"?"Move here facing "+WAYS[way(x.facing)]+" ("+price(x.paid)+")":""});add(box,w)}
  box.addEventListener("click",()=>attempt(()=>clicked(z)));return box;
 }
 const strength=side=>{const n=C.breakWeight(S().units.filter(x=>x.side===side));return label[side]+": "+n+(n===1?" counter":" counters")+" left"};
 const points=()=>"Points so far: "+[0,1].map(i=>label[i]+" "+M.view(st.session).score[i]).join(", ")+". They only matter if neither army breaks.";
 // Every question of one attack can be left to the computer, so that a fight with many counters stays a few clicks.
 function question(p){
  asked(p);if(st.job?.prompt&&st.job.prompt.kind!=="die"&&st.job.command.kind==="attack")button(p,"Let the computer decide the rest of this attack",()=>{const {prompt,state}=st.job;st.go=null;st.trust=true;answer(A.answer(state,prompt,{style:"balanced"}))});
 }
 function asked(p){
  const {prompt,state:s}=st.job,x=prompt.context;
  if(prompt.kind==="die"){add(p,el("h3","","Roll one die"));dicePad(p,n=>answer(n));return}
  if(prompt.kind==="attacker"){const from=s.pending,d=x.defender;add(p,el("h3","",x.performed.length?"Who attacks next?":"Who leads the attack?"));add(p,el("p","","Facing you: "+title(d)+", "+(d.status==="spent"?"spent":"fresh")+". Attack weight used: "+x.used+" of "+x.limit+"."));const done=new Set();
   for(const c of x.choices){const a=s.units.find(y=>y.id===c.id),k=[a.code,a.status,troop(a),c.halfWeight,c.weight,c.mandatoryBonus,s.generals.some(g=>g.guardId===a.id)?a.id:""].join();if(done.has(k))continue;done.add(k);const lead=!x.performed.length,helper=c.helperIds[0],row=el("div","lbb-choice");add(row,el("strong","",title(a)+(a.status==="spent"?" (spent)":"")));
    const go=(bonus,help,text)=>{const o=odds(s,a,d,from,lead,{half:c.halfWeight,bonus:bonus?Math.max(1,c.mandatoryBonus):c.mandatoryBonus,helper:help});button(row,text+": "+hitText(o),()=>answer({id:c.id,bonus,...(help?{helperId:helper}:{})}))};
    go(false,false,c.mandatoryBonus?"Attack with the general's bonus":"Attack");if(helper)go(false,true,"Attack with another counter helping");if(c.optionalBonusAffordable&&!c.mandatoryBonus)go(true,false,"Attack harder for "+plural(c.bonusCommands,"command"));add(p,row)}return}
  if(prompt.kind==="allOut"){const r=x.result;add(p,el("h3","","Go all out?"),el("p","",title(x.attacker)+" rolled "+(x.dice[0]+x.dice[1])+" against "+title(x.defender)+": "+(r.hits?plural(r.hits,"hit"):"just short of a hit")+". Going all out adds a hit, but leaves "+title(x.attacker)+" spent."));button(p,"Go all out",()=>answer(true),{cls:"primary"});button(p,"Hold back",()=>answer(false));return}
  if(prompt.kind==="rally"){const g=s.generals.find(y=>y.id===x.general.id);add(p,el("h3","","Should "+general(g)+" step in?"),el("p","",title(x.unit)+" are hit. "+general(g)+" can try to cancel the hit, at the risk of being killed."));button(p,"Try to steady them",()=>answer(true),{cls:"primary"});button(p,"Stay back",()=>answer(false));return}
  if(prompt.kind==="defender"){add(p,el("h3","","Who stands in front now?"),el("p","","This counter takes the next hit."));const done=new Set();for(const y of x.eligible){const k=[y.code,y.status,troop(y),s.generals.some(g=>g.guardId===y.id)?y.id:""].join();if(done.has(k))continue;done.add(k);button(p,title(y)+", "+(GRADES[y.code[0]]??"Ordinary").toLowerCase()+(y.status==="spent"?", spent":", fresh")+(s.generals.some(g=>g.guardId===y.id)?", a general's guard":""),()=>answer(y.id))}return}
  if(prompt.kind==="support"){add(p,el("h3","",x.offensive?"Call for help with this attack?":"Hinder this attack?"),el("p","",title(x.attacker)+" attack "+title(x.defender)+". Help shifts the roll by one."));for(const y of x.eligible)button(p,cap(helpName(y))+(y.cost?", "+plural(y.cost,"command"):"")+", "+plural(y.remaining,"use")+" left",()=>answer(y.id));button(p,"No",()=>answer(null));return}
  if(prompt.kind==="advance"){st.go??=new Set(x.units.map(y=>y.id));add(p,el("h3","","The enemy zone is empty. Advance?"),el("p","","Untick anyone who should stay behind."));if(x.discount)st.go=new Set([...st.go].filter(id=>id===x.lead));
   for(const y of x.units){if(x.discount&&y.id!==x.lead)continue;const l=el("label","lbb-tick"),c=el("input");c.type="checkbox";c.checked=st.go.has(y.id);c.addEventListener("change",()=>{if(c.checked)st.go.add(y.id);else st.go.delete(y.id)});add(l,c,el("span","",title(y)+(y.status==="spent"?" (spent)":"")));add(p,l)}
   const done=(ids,com)=>{const n=st.job.answers.length;st.go=null;try{answer(x.commander?{ids,commander:com}:ids)}catch(e){st.job={command:{kind:"attack"},answers:[...prior.slice(0,n)],then};resolve();throw e}},prior=[...st.job.answers],then=st.job.then;
   button(p,"Advance",()=>done([...st.go],true),{cls:"primary"});button(p,"Stay here",()=>done([],false));}
 }
 const helpName=x=>{const a=S().evsTactical?.assignments.find(y=>y.id===x.id||x.id.startsWith(y.id+":"));return a?a.parts[0].label.replace(/\s*[([].*$/,""):x.kind};
 function dicePad(p,then){const d=el("div","lbb-dice");for(let n=1;n<=6;n++)button(d,String(n),()=>then(n));add(p,d)}
 function panel(p){
  const s=S();if(st.note)add(p,el("p","lbb-note",st.note)); 
  if(!st.ai){add(p,el("h3","","Who plays?"));for(const i of yours===1?[1,0]:[0,1])button(p,"You play "+label[i]+", the computer "+label[1-i],()=>{st.ai=[1-i];st.view=i;run()},{cls:yours===null||yours===i?"primary":""});button(p,"Play both sides yourself",()=>{st.ai=[];st.view=0;run()});own(p);return}
  if(s.ended){const v=C.victoryLevel(M.view(st.session).score);add(p,el("h3","",s.fieldLoser===null?"Neither army broke":"Victory for "+label[1-s.fieldLoser]),el("p","",s.fieldLoser===null?"":label[s.fieldLoser]+" broke and left the field."),el("p","",v.winner===null?"On points the battle is a draw.":"On points: "+(/^[aeiou]/.test(v.level)?"an ":"a ")+v.level+" victory for "+label[v.winner]+", "+M.view(st.session).score.join(" to ")+"."+(head.some(n=>n)&&s.fieldLoser===null?" "+label[head[0]?0:1]+", the weaker army, started with "+Math.max(...head)+".":"")));button(p,"Back to the campaign",leave,{cls:"primary"});return}
  if(st.job?.ask==="reverse"){add(p,el("h3","","Move first this turn?"),el("p","","Your brilliant general can seize the initiative once in the battle."));button(p,"Move first",()=>{st.job=null;st.reverse=true;begin(true)},{cls:"primary"});button(p,"Keep the order",()=>{st.job=null;st.reverse=false;run()});return}
  if(st.job?.dice){add(p,el("h3","",st.job.what),el("p","",st.job.dice.length?"First die: "+st.job.dice[0]:""));dicePad(p,n=>{const j=st.job;j.dice.push(n);if(j.dice.length===j.need)j.then(j.dice)});return}
  if(st.job?.prompt)return question(p);
  const side=s.phase==="acting"?s.side:s.order[s.orderIndex];
  if(bot(side)){add(p,el("h3","",label[side]+" is moving"));button(p,st.lend===side?"Skip to the end of this turn":"Skip to my turn",()=>{st.fast=true;run()});return}
  if(s.phase==="ready"){add(p,el("h3","",label[side]+": turn "+s.turn));button(p,st.own?"Enter your roll for commands":"Roll for commands",()=>begin(),{cls:"primary"});const r=A.reversalSide(s);if(r!==null&&mine(r))button(p,label[r]+" seizes the initiative",()=>begin(true));own(p);return}
  if(s.pending){button(p,"Fight the attack",()=>start({kind:"attack"},()=>{if(S().ended)store()}),{cls:"primary"});return}
  add(p,el("h3","",label[side]+": "+plural(s.commands,"command")+" left"));
  if(st.general){const g=s.generals.find(x=>x.id===st.general);add(p,el("p","","Click one of your zones to send "+general(g)+" there. It costs nothing."));button(p,"Cancel",()=>{st.general=null})}
  else if(st.sel.length){const us=st.sel.map(u),z=us[0].zone,by=new Map();for(const x of us)by.set(title(x),(by.get(title(x))??0)+1);add(p,el("p","","Selected: "+list([...by].map(([t,n])=>n>1?n+" × "+t:t))+"."));
   const g=riding();if(g){const l=el("label","lbb-tick"),c=el("input");c.type="checkbox";c.checked=st.ride;c.addEventListener("change",()=>{st.ride=c.checked});add(l,c,el("span","",general(g)+" goes with them"));add(p,l)}
   const turns=options.filter(x=>x.kind==="move"&&z!==null&&x.zone===z),attacks=options.filter(x=>x.kind==="attack"),exit=options.find(x=>x.kind==="exit");
   for(const x of attacks.sort((a,b)=>a.paid-b.paid)){const o=firstBlow(x);button(p,(x.one?"Attack with one counter: ":"Attack: ")+list([...new Set(here(x.to,1-side).map(troop))])+(x.from!==z?", after moving":"")+", "+price(x.paid)+(o?", first blow "+hitText(o):""),()=>order(x),{cls:"lbb-attack"})}
   if(turns.length){const r=el("div","lbb-turns");add(r,el("span","","Turn to face"));for(const x of turns.sort((a,b)=>way(a.facing)-way(b.facing)))button(r,ARROWS[way(x.facing)]+(x.paid!==1?" "+x.paid:""),()=>order(x),{title:"Face "+WAYS[way(x.facing)]+", "+price(x.paid)});add(p,r)}
   if(options.some(x=>x.kind==="move"&&x.zone!==z))add(p,el("p","lbb-quiet",z===null?"Click a green zone to deploy.":"Click a green zone to move there."));
   const left=z===null?[]:here(z,side).filter(x=>!st.sel.includes(x.id));if(!attacks.length&&left.length&&z!==null&&here(B.step(z,us[0].facing)??-1,1-side).length)add(p,el("p","lbb-quiet","To attack, everyone in the zone must join."+(left.some(x=>x.activated)?" Some of them were already used this turn.":"")));
   if(!options.length)add(p,el("p","lbb-quiet","This group has nothing it can do with the commands left."));
   if(left.some(x=>!x.activated))button(p,"Select everyone here",()=>all(z));if(z!==null&&us.length===1&&s.leads[z]!==us[0].id&&st.front[z]!==us[0].id&&here(z,side).length>1)button(p,"Put in front when the turn ends",()=>{st.front[z]=us[0].id},{title:"The counter in front takes the first hit"});
   if(exit)button(p,"Leave the field",()=>order(exit));button(p,"Clear",()=>{st.sel=[];st.target=null})}
  else add(p,el("p","","Pick your counters on the board or in reserve. Click a zone to take everyone in it."));
  if(st.look&&u(st.look))add(p,el("p","lbb-quiet",describe(u(st.look))+"."));
  const r=el("div","lbb-row");button(r,"Undo",()=>{const x=st.undo.pop();st.session.state=x.state;st.session.journal.length=x.n;st.log=x.log;st.saved=null;st.sel=[];st.target=null},{off:!st.undo.length,title:"Takes back orders until dice are rolled"});button(r,"End turn",end,{cls:"primary"});add(p,r);
  button(p,onField(side)?"Let the computer finish this turn":"Let the computer place my line",lend,{title:"The computer spends the commands that are left"});
 }
 function own(p){const l=el("label","lbb-tick"),c=el("input");c.type="checkbox";c.checked=st.own;c.addEventListener("change",()=>{st.own=c.checked;draw()});add(l,c,el("span","","I roll my own dice"));add(p,l)}
 function reserves(side){const us=S().units.filter(x=>up(x)&&x.zone===null&&x.side===side),gs=gens(side).filter(g=>g.code[1]==="C"&&g.zone===null);if(!us.length&&!gs.length)return el("div","lbb-reserve empty");const box=el("div","lbb-reserve");add(box,el("strong","",label[side]+" in reserve"));for(const x of us)add(box,counter(x,{reserve:true}));for(const g of gs)add(box,chip(g));
  if(human()&&side===S().side&&us.some(x=>!x.activated))button(box,"Select all",()=>all(null));return box}
 function draw(){
  const s=S();options=human()&&st.sel.length?reach(s,st.sel,B,C):[];const old=shell.querySelector?.(".lbb-log")?.scrollTop;shell.replaceChildren();
  const top=el("header","lbb-top");top.title=points();add(top,el("strong","",label.join(" against ")),el("span","","Turn "+s.turn+" of 10"),el("span","",[s.wet?"Wet":"",s.overcast?"Overcast":"",s.dust?"Dusty":""].filter(Boolean).join(", ")),el("span","lbb-t0",strength(0)),el("span","lbb-t1",strength(1)));
  button(top,st.help?"Hide the rules":"How to play",()=>{st.help=!st.help});button(top,s.ended?"Close":"Save and close",leave,{title:st.job?"The attack under way starts again when you come back":""});add(shell,top);
  const main=el("div","lbb-main"),field=el("div","lbb-field"),far=1-st.view,side=el("aside","lbb-side"),grid=el("div","lbb-grid20"),act=el("section","lbb-act"),log=el("section","lbb-log");
  add(field,reserves(far));for(let i=0;i<20;i++)add(grid,zone(seen(i)));add(field,grid,reserves(st.view));
  if(st.help){const h=el("section","lbb-help-text"),o=el("ul");for(const t of HELP)add(o,el("li","",t));add(h,o);add(side,h)}
  act.setAttribute?.("aria-live","polite");panel(act);add(side,act);add(log,el("h3","","What happened"));let turn=null;for(const x of st.log.slice(0,60)){if(turn!==null&&turn!==x.turn)add(log,el("hr"));turn=x.turn;add(log,el("p",x.cls,x.text))}add(side,log);add(main,field,side);add(shell,main);
  if(old){const l=shell.querySelector?.(".lbb-log");if(l)l.scrollTop=old}
 }
 function leave(){root.clearTimeout?.(st.timer);store();shell.remove();doc.removeEventListener?.("keydown",keys);close?.()}
 function keys(e){if(e.key!=="Escape")return;if(st.sel.length||st.target!==null||st.general)attempt(()=>{st.sel=[];st.target=null;st.general=null});else leave();e.stopPropagation?.()}
 doc.addEventListener?.("keydown",keys);doc.body.append(shell);draw();
 return {st,shell,draw,order,pick,all,answer,begin,end,options:()=>options,close:leave};
}
root.EVSLBBoard=Object.freeze({open,reach,words:Object.freeze({TYPES,GRADES,ABILITY,GROUND})});
})(globalThis);
