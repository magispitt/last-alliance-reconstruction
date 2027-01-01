/* v82f: the battle desk in three steps: who is fighting, which game, what happened. It only calls the canonical
   engines and the referee's own choices; every other control stays in the full desk under "More options". */
(function(root){
"use strict";
const E=root.EVS,GAMES={LB:"Lost Battles",WotR:"War of the Ring",SBG:"Strategy Battle Game"};
const GAME_NOTES={LB:"One board, whole armies as counters. The bigger the battle, the more men a counter stands for. You can also let the computer play it out.",WotR:"Companies of infantry and cavalry. Suits big battles.",SBG:"Single models. Suits small fights, or a scaled-down big one."};
const STORY={
 "pitched-battle":"Both armies are ready for each other: an open battle.",
 "meeting-engagement":"The leading troops of the two armies run into each other before the main bodies are up.",
 "deep-envelopment":"One army is caught completely by surprise and can be surrounded.",
 "envelopment":"One army is caught by surprise and can be encircled.",
 "ambush":"One army walks into an ambush.",
 "rearguard-action":"One army is trying to get away. Its rearguard holds off the pursuit.",
 "rearguard-envelopment":"One army's rearguard is caught unaware while the rest gets away.",
 "skirmish":"Only the outer troops of the two armies meet.",
 "no-battle":"One side slips away, so there is no battle unless you decide otherwise."
};
// Lost Battles refuses a side with under 3 counters, and one whose remnants make no counter at all.
const THIN=/LB minimum|a side has no ready troops/i;
// Who takes part in each kind of fight, in plain words.
const PART={"offensive all vs evasive rearguard":"The pursuer fights with everyone, and the side slipping away only with its rearguard.","vanguard vs vanguard":"Only the leading troops of each side fight.","aware all vs unaware rearguard":"The side that saw the other coming fights with everyone, and the surprised side only with its rearguard.","offensive vanguard vs evasive rearguard":"The pursuer fights with its leading troops, and the side slipping away with its rearguard."};
const STANCE={offensive:"looking for a fight",defensive:"standing their ground",evasive:"trying to avoid battle"};
const count=n=>Number(n).toLocaleString("en-CA"),list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a.at(-1);
// How many men a Lost Battles counter stands for in this battle: the scale follows the size of the armies.
const GRADES=[["V","veteran"],["A","ordinary"],["L","levy"]],RIDERS=["HC","LC","CA"];
function counterScale(m,label){
 const a=m?.ordinaryAllocation;if(!a?.membership)return "";const units=m.config.units,big=new Map();
 for(const u of units){const c=a.membership[u.id],k=(RIDERS.includes(u.code.slice(1))?"R":"F")+u.code[0];if(c)big.set(k,c.nominal)}
 const say=(kind,noun)=>{const xs=GRADES.filter(([g])=>big.has(kind+g)).map(([g,t])=>count(big.get(kind+g))+" "+t);return xs.length?(xs.length<2?xs[0]:xs.slice(0,-1).join(", ")+" or "+xs.at(-1))+" "+noun:""};
 return "In this battle one counter stands for about "+[say("F","foot soldiers"),say("R","riders")].filter(Boolean).join(", or ")+". "+label.map((x,i)=>{const n=units.filter(u=>u.side===i).length;return x+" has "+n+(n===1?" counter":" counters")}).join(", ")+".";
}
const WEATHER={dry:"Dry",overcast:"Overcast: rain may come",wet:"Wet",dust:"Dusty wind"};
// The board's ground and conditions in plain words.
function sceneText(x,label){
 const say=[],who=i=>label[i];
 for(const g of x.ground)say.push(g.kind==="hill"?g.side===null?"There are hills on both sides of the field.":who(g.side)+" holds the high ground.":g.kind==="pass"?"The field is a pass, closed by mountains on both flanks"+(g.side===null?".":", and "+who(g.side)+" holds a hill in it."):g.kind==="woods"?"Woods cover the flanks and part of the field.":g.kind==="marsh"?"Marsh covers one flank and part of the field.":g.kind==="river"||g.kind==="stream"?g.side===null?"A "+g.kind+" covers one flank.":"A "+g.kind+" runs across the field in front of "+who(g.side)+".":g.kind==="shoreline"?"The sea closes one flank.":who(g.side)+" has "+(g.kind==="fortifiedCamp"?"a fortified camp":"a camp")+" behind its line.");
 if(!x.ground.length)say.push("The field is open ground.");
 x.surprised.forEach((y,i)=>{if(y)say.push(who(i)+" is taken by surprise and deploys slowly.")});x.fatigued.forEach((y,i)=>{if(y)say.push(who(i)+" is tired from hunger.")});
 say.push((x.weather==="dry"?"":WEATHER[x.weather].split(":")[0]+" weather. ")+who(x.first)+" moves first.");
 for(const i of [0,1]){const mine=x.roles.filter(r=>r.side===i),name=r=>r.name.replace(/\s*[([].*$/,""),gs=mine.filter(r=>r.kind==="general").map(name),hs=mine.filter(r=>r.kind==="hero").map(name),many=new Map();for(const r of mine)if(!["general","hero"].includes(r.kind))many.set(name(r),(many.get(name(r))??0)+r.quantity);
  const rest=[...hs,...[...many].map(([n,q])=>n+(q>1?" ("+count(q)+")":""))];if(gs.length||rest.length)say.push(who(i)+": "+[gs.length?(gs.length>1?"generals ":"general ")+list(gs):"",rest.length?"with "+list(rest):""].filter(Boolean).join(", ")+".")}
 return say.join(" ");
}
const people=(n,one="soldier",many="soldiers")=>count(n)+" "+(n===1?one:many);
function create(ui,hooks){
 const {put,btn,number,select,details,autoPlan}=ui,check=(p,label)=>{const x=ui.check(p,label);p.children[p.children.length-1].className="battle-check";return x};
 const ctx=()=>E.context(),R=()=>E.module("./battle_result.cjs"),names=()=>hooks.names?.(),army=id=>names()?.armyName(id)??id,place=hex=>names()?.placeName(hex)??hex;
 const short=o=>root.EVSMapModel?.shortName?.[o]??o,sideName=owners=>list(owners.map(short));
 let caught=null; // while an estimate is worked out, what the desk would commit is caught here instead
 const commit=(...a)=>{if(caught){caught(...a);return}hooks.commit(...a);top?.scrollIntoView?.({block:"start"})};
 const plain=text=>String(text).replace(/[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+/g,id=>names()?.groups.has(id)?army(id):id);
 let weather="dry",firstMove="",ground=true,w=null,again=null,hexChoice=null,system=null,top=null,pointsChoice={SBG:1500,WotR:10000},byHand=false,chosenFor="",fight=null,record=null,finished=false,onBoard=null,pickedAt=-1,scenario=null;
// Owner 2026-12-23: the game is picked by size. Strategy Battle Game when either side has no more than this many models
// (1:1; everyone fights when both are that small, otherwise each side fields up to the SBG points limit), Lost Battles
// when both sides have enough for 3 counters, War of the Ring between. A War of the
// Ring side that cannot form one company drops to a Strategy Battle Game skirmish. A game the player picks by hand is kept.
const SBG_MOST=200;
 const armies=ids=>root.EVSReport.group(ids.map(army)),bare=t=>t.replace(/\s*\((equipment )?unsplit\)/g,"").replace(/\s*\[[^\]]*\]\s*(·.*)?$/,"");
 const W=root.EVSWotRScenarios;
 // A battle component's name in the campaign.
 const nameOf=c=>{const x=w.state.roster.cohorts.find(y=>y.stockId===c.stockId&&(y.roleStockId??null)===(c.roleStockId??null));return x&&root.EVSMapModel?.troopName?bare(root.EVSMapModel.troopName(x)).replace(/ — .*$/,""):c.label??c.profile};
 // A scenario's rules, folded away under its name.
 const rulesOf=(host,c)=>{const x=W.sheet(c),box=details(host,"Scenario rules: "+x.title);box.className="scenario-rules";for(const [t,lines] of x.parts){put(box,"strong",t);const ul=put(box,"ul");for(const l of lines)put(ul,"li",l)}note(box,x.source);return box};
 const fieldChoice=()=>({weather,terrain:ground,...(firstMove===""?{}:{first:Number(firstMove)})});
 const step=(host,n,title,state)=>{const s=put(host,"section");s.className="battle-step"+(state?" "+state:"");put(s,"h3",(n?n+". ":"")+title);return s};
 const note=(host,text)=>{const p=put(host,"p",text);p.className="subtle";return p};

 // ---- Steps 1 and 2: a contact that has no battle yet ----
 function warnings(b,muster){
  const out=[];for(const x of b.sides){let hurt=0;const from=[];for(const g of x.groups){
   if(g.shortage>0||g.foodDays!==null&&g.foodDays<3)out.push(army(g.id)+" is short of food.");
   const held=g.held.reduce((n,y)=>n+(y.people&&["wounded","regrouping"].includes(y.status)?y.quantity:0),0);if(held){hurt+=held;from.push(g.id)}}
   const C=new Map(w.state.roster.cohorts.map(c=>[c.id,c])),at=new Set(x.groups.map(g=>"group:"+g.id));
   for(const [k,one,many] of [["wounded","is wounded and stays out.","are wounded and stay out."],["regrouping","is not back with the army yet and stays out.","are not back with the army yet and stay out."]]){
    const who=w.state.roster.lots.filter(l=>l.status===k&&at.has(l.place)&&C.get(l.cohortId).kind==="hero").map(l=>nameOf(C.get(l.cohortId)).replace(/\s*\(.*$/,""));
    if(who.length)out.push((who.length>1?who.slice(0,-1).join(", ")+" and "+who.at(-1):who[0])+" "+(who.length>1?many:one))}
   if(hurt)out.push(people(hurt)+" of "+armies(from)+(hurt===1?" is wounded or scattered and stays out.":" are wounded or scattered and stay out."))}
  for(const d of b.garrison)if(d.ready)out.push(people(d.ready)+" at the "+short(d.owner)+" depot here are not in an army, so they do not fight.");
  if(b.nonparticipants.length)out.push(armies(b.nonparticipants.map(x=>x.id))+(b.nonparticipants.length>1?" are":" is")+" nearby but on neither side.");
  return out;
 }
 function prepare(host,contacts,preferred){
  const P=root.EVSPlay,hexes=[...new Set(contacts.map(c=>c.hex))];
  // A siege that goes on by itself never hides a battle that waits, unless the player has just picked it.
  const at=w.state.events.length,waits=h=>hexes.includes(h)&&(!P.siegeStatus(w,h)?.quiet||P.storming(w,h));if(!(hexes.includes(hexChoice)&&pickedAt===at))hexChoice=[preferred,hexChoice,...hexes].find(waits)??[preferred,hexChoice,hexes[0]].find(h=>hexes.includes(h));
  if(hexes.length>1){const s=select(host,"Where",hexes.map(h=>[h,place(h)]),hexChoice);s.addEventListener("change",()=>{hexChoice=s.value;pickedAt=at;system=null;hooks.rerender()})}
  const hex=hexChoice,contact=P.contacts(w).find(c=>c.hex===hex),done=contact&&P.settledAt(w,contact);
  const siege=P.siegeStatus(w,hex);if(siege?.quiet&&!P.storming(w,hex))return besieging(host,hex,siege);
  const last=contact&&lastSkirmish(contact);if(last&&again!==last.id)return afterSkirmish(host,hex,last);
  if(done&&!last&&again!==done.id)return settled(host,hex,done);
  if(last)btn(host,"Back to the choices after the skirmish",()=>{again=null;system=null;hooks.rerender()});
  let e,b;try{e=P.encounter(w,hex);b=P.brief(w,hex,{system:"SBG",muster:true,request:false})}catch(x){note(host,"This meeting needs a ruling first: "+plain(x.message)+" Use More options below.");return}
  const cls=b.encounter?.id??null,sides=b.sides,label=sides.map(x=>sideName(x.owners));
  const one=step(host,1,"Who is fighting at "+place(hex));
  put(one,"p",siege&&P.storming(w,hex)?"The besiegers storm the walls of "+place(hex)+".":P.sallying(w,hex)?"The garrison of "+place(hex)+" comes out to fight the besiegers. If it loses, it goes back inside and the siege goes on.":cls?STORY[cls]:"An open battle.");
  const suggests=new Set(root.EVSSuggest?.handed(w)??[]),others=suggests.size>0&&sides.every(x=>x.owners.every(o=>suggests.has(o)));
  if(others&&root.EVSSuggestUI?.estimates()===false){note(one,"Neither side is yours.");const b=btn(one,"Settle battles like this from now on",()=>{root.EVSSuggestUI.settle();hooks.settle?.()});b.id="battle-settle";b.title="The computer fights battles between sides you don't play, and the report lists each one. A tick on the Campaign tab turns this off again."}
  for(const x of sides){const card=put(one,"div");card.className="battle-side";put(card,"strong",label[x.side]);
   put(card,"span",armies(x.groups.map(g=>g.id))+": "+people(x.groups.reduce((n,g)=>n+g.troops.reduce((k,t)=>k+t.quantity,0),0))+", "+(STANCE[x.stance]??"of mixed intentions")+", "+(x.aware===true?"aware of the enemy":x.aware===false?"taken by surprise":"aware of only part of the enemy")+".")}
  for(const t of warnings(b))note(one,t);
  const friends=b.reinforcements.filter(r=>r.days!=null);if(friends.length)note(one,"Could arrive later: "+list(friends.slice(0,4).map(r=>army(r.id)+" (about "+people(Math.ceil(r.days),"day","days")+")"))+".");
  shutter(one,hex);
  // An army whose people are all wounded or scattered cannot be set up on any table.
  const weak=unfit(b);if(weak!==null){note(one,label[weak]+" has nobody fit to fight, so there is no battle."+(b.unhorsed.some(y=>b.sides[weak].groups.some(g=>g.id===y.group))?" Riders without a mount cannot fight.":" The enemy takes prisoners, up to half of the army, before the rest get away."));const go=btn(one,label[weak]+" falls back",()=>separate(hex,"no-battle",weak));go.className="primary";go.id="battle-unfit";return}
  if(cls==="no-battle"){
   const back=e.sides.find(x=>x.stance==="evasive")??e.sides[1];
   btn(one,"Let "+sideName(back.owners)+" slip away",()=>separate(hex,null));
   btn(one,"Fight anyway",()=>{const r=P.settleEncounter(w,hex,{override:{id:"pitched-battle"},reason:"Referee chose to fight"});commit(r.next,"The armies will fight. Now pick the game.")});return}
  if(e.mixed.length&&!b.encounter?.recorded){note(one,armies(e.mixed)+" is hostile to both sides. Decide who it fights for under More options first.");return}
  // Rearguard fights need to know who is withdrawing when their orders do not say.
  let rear=null;if(["rearguard-action","rearguard-envelopment"].includes(cls)&&!b.restricted.length)rear=select(one,"Who is withdrawing?",[["","Choose"],...sides.map(x=>[String(x.side),label[x.side]])]);
  const walls=w.state.sites.some(d=>d.hex===hex&&d.fort>0);
  const troops=[],specials=[],can=P.fieldable(w),fighters=details(one,b.restricted.length||rear?"How many of each troop type fight":"Change who fights");fighters.open=!others&&(b.restricted.length>0||!!rear);
  if(b.restricted.length||rear)note(fighters,(PART[b.encounter.participants]??"In this kind of fight only part of each army fights.")+" Lower the numbers for the troops that stay behind.");
  for(const x of sides)for(const g of x.groups){put(fighters,"h4",army(g.id));for(const t of g.troops)troops.push([x.side,t,number(fighters,bare(t.name),t.quantity,t.quantity)]);
   // Heroes, trolls, beasts and engines. Rams have no gate to break in an open battle, so they start at 0.
   for(const t of [...g.heroes,...g.special]){const r=can.get(t.cohort),start=r?.kind==="ram"&&!walls?0:t.quantity;if(r)specials.push([x.side,t,number(fighters,bare(t.name),start,t.quantity),g.heroes.includes(t),start])}}
  if(specials.length)note(fighters,"With a points limit, heroes and beasts you change here fight exactly as entered. Those left as they are are cut to the same share as the troops, but each side keeps at least one hero.");
  const beside=sides.map(x=>{const by=new Map();for(const [s,t,q] of specials)if(s===x.side&&Number(q.value)>0)by.set(bare(t.name),(by.get(bare(t.name))??0)+Number(q.value));const mine=[...by];return mine.length?label[x.side]+" with "+list(mine.slice(0,4).map(([t,q])=>t+(q>1?" ("+count(q)+")":"")))+(mine.length>4?" and "+(mine.length-4)+" more":""):""}).filter(Boolean);if(beside.length)note(one,"Fighting alongside the troops: "+beside.join("; ")+".");
  const mounts=sides.some(x=>x.groups.some(g=>g.special.some(y=>y.kind==="pairedMount")));let muster=null;if(mounts){muster=check(one,"Cavalry fight mounted");muster.checked=true}
  const none=details(one,"No battle: one side backs off");for(const x of sides)btn(none,"Send "+label[x.side]+" back",()=>separate(hex,"no-battle",x.side));

  const two=step(host,2,"Which game will you play?");
  // Lost Battles needs at least 3 counters' worth of ready soldiers a side; when a side has fewer, suggest a 1:1 game instead.
  const {rec,small,why}=suggested(hex,b,troops.map(([side,t])=>({side,lotId:t.lot,quantity:t.quantity})),specials.map(([s,t])=>[s,t.quantity,t.kind]),muster?.checked??false);
  if(why)note(two,why+" (suggested)");
  // A game chosen for one meeting says nothing about the next, which starts on its own suggestion.
  const meeting=hex+"|"+w.state.turn+"|"+e.sides.flatMap(x=>x.groups).join();if(chosenFor!==meeting&&!again)system=null;chosenFor=meeting;
  if(!GAMES[system]){system=rec;byHand=false}
  const limitFor=k=>k==="SBG"&&small?0:pointsChoice[k]??0;
  const pick=select(two,"Game",Object.entries(GAMES).map(([k,v])=>[k,v+(k===rec?" (suggested)":"")]),system),about=note(two,GAME_NOTES[system]);
  // SBG and WotR are played 1:1 (owner, 2026-12-23). A points limit fields a detachment of each side, in the same proportions, instead of the whole armies.
  const sizeBox=put(two,"div"),limit=number(sizeBox,"Points for each side (0 = whole armies)",limitFor(system),1000000,0);note(sizeBox,"One model is one soldier. Each side fields everything it has up to this many points; the rest wait with their armies.");sizeBox.hidden=system==="LB";
  limit.addEventListener("input",()=>{if(pointsChoice[system]!=null&&!(system==="SBG"&&small))pointsChoice[system]=Number(limit.value)||0});
  // War of the Ring's nine battles from the rulebook: an objective and a set-up. The pair that fits this meeting is picked;
  // the player can choose or roll another.
  let chosen=null;
  if(W){const facts=P.fieldFacts(w,hex,b),host=put(two,"div"),hint=W.suggest(facts),fits=W.named(facts),land=W.table(facts),opts=(o,k)=>o.map(([v,t])=>[v,t+(v===k?" (suggested)":"")]);host.className="wotr-scenario";chosen=scenario?.at===meeting?{...scenario.c}:{id:hint.id,deploy:hint.deploy};
   const which=select(host,"Objective",opts([...W.SCENARIOS.map(x=>[x.id,x.name]),...(fits?[[fits.id,fits.name+" (fan-made)"]]:[])],hint.id),chosen.id),lay=select(host,"Set-up",opts(Object.entries(W.DEPLOY).map(([k,x])=>[k,x.name]),hint.deploy),chosen.deploy);which.id="wotr-objective";lay.id="wotr-setup";
   if(fits){const box=put(host,"div");box.className="warhammer";box.id="wotr-named";put(box,"strong","This matches the "+fits.name+", a fan-made scenario.");put(box,"p",fits.why+". The armies and points stay as the campaign has them.");btn(box,"Play the "+fits.name,()=>{which.value=fits.id;keepIt()}).id="wotr-play-named"}
   const dice=btn(host,"Roll for both",()=>{const d=[0,1].map(()=>1+Math.floor(Math.random()*6)),r=W.roll(...d);lay.value=r.deploy;which.value=r.id;keepIt();said.textContent="Rolled "+d[0]+" for the objective and "+d[1]+" for the set-up."}),said=note(host,"Suggested because "+hint.why+".");dice.id="wotr-roll";
   const idea=note(host,land?"Table idea, from the rulebook's "+land.from+": "+land.text:"");idea.id="wotr-table";
   const text=put(host,"div"),show=()=>{const own=chosen.id===fits?.id;(lay.parentElement?.tagName==="LABEL"?lay.parentElement:lay).hidden=own;idea.hidden=!land||own;text.replaceChildren?.();rulesOf(text,chosen)},keepIt=()=>{chosen={id:which.value,deploy:which.value===fits?.id?"own":lay.value};scenario={at:meeting,c:chosen};show()};for(const x of [which,lay])x.addEventListener("change",keepIt);
   show();host.hidden=system!=="WotR";pick.addEventListener("change",()=>{host.hidden=pick.value!=="WotR"})}
  // The scale before setting up, for the troops as they are chosen now.
  const scale=note(two,""),land=note(two,""),fieldBox=details(two,"Change the battlefield"),sky=select(fieldBox,"Weather",Object.entries(WEATHER),weather),lead=select(fieldBox,"Who moves first",[["","As the campaign suggests"],...label.map((x,i)=>[String(i),x])],firstMove),flat=select(fieldBox,"Ground",[["yes","From the campaign map"],["no","Open ground, no camps"]],ground?"yes":"no");
  note(fieldBox,"The ground, camps, surprise and hunger come from the campaign. Where each feature lies on the board is a gameplay choice.");
  const sized=()=>{scale.textContent=land.textContent="";scale.hidden=land.hidden=true;fieldBox.hidden=system!=="LB";if(system!=="LB")return;weather=sky.value;firstMove=lead.value;ground=flat.value==="yes";
   try{const picks=lbPicks(troops.map(([side,t,x])=>({side,lotId:t.lot,quantity:Number(x.value)})).filter(p=>p.quantity>0)),r=P.brief(w,hex,{system:"LB",muster:muster?.checked??false,picks,specials:specials.map(([side,t,x])=>[side+"|"+t.cohort,Number(x.value)||0]),field:fieldChoice()});scale.textContent=counterScale(r.request?.manifest,label);land.textContent=r.scene?sceneText(r.scene,label):"";land.hidden=!land.textContent}catch{}
   scale.hidden=!scale.textContent};
  pick.addEventListener("change",()=>{system=pick.value;byHand=true;about.textContent=GAME_NOTES[system];sizeBox.hidden=system==="LB";limit.value=String(limitFor(system));sized()});for(const [,,x] of [...troops,...specials])x.addEventListener("change",sized);for(const x of [sky,lead,flat])x.addEventListener("change",sized);sized();
  if(rec!=="LB"){const x=forces(hex),box=put(two,"div");box.className="warhammer";box.id="warhammer-fight";put(box,"strong","This is a Warhammer fight: "+GAMES[x?.system??rec]);
   put(box,"p",x?label.map((n,i)=>n+": "+people(x.people[i],"model","models")+", "+count(x.points[i])+" points").join(". ")+".":"It is too small for Lost Battles.");two.insertBefore?.(box,two.children[1]??null)}
  const start=()=>{
   const picks=troops.map(([side,t,x])=>{const n=Number(x.value);if(x.value===""||!Number.isSafeInteger(n)||n<0||n>t.quantity)throw Error("Enter 0 to "+count(t.quantity)+" for "+bare(t.name));return {side,lotId:t.lot,quantity:n}}).filter(p=>p.quantity);
   if(rear&&!rear.value)throw Error("Choose who is withdrawing");for(const x of sides)if(!picks.some(p=>p.side===x.side))throw Error("Nobody from "+label[x.side]+" is fighting");
   const cap=Number(limit.value);if(system!=="LB"&&(limit.value===""||!Number.isSafeInteger(cap)||cap<0))throw Error("Enter the points for each side, or 0 for the whole armies");
   scenario=chosen&&{at:meeting,c:chosen};
   setup(hex,picks,b.restricted.length>0||!!rear||troops.some(([,t,x])=>Number(x.value)!==t.quantity),muster?.checked??false,rear?Number(rear.value):null,label,specials.map(([side,t,x])=>{const n=Number(x.value);if(x.value===""||!Number.isSafeInteger(n)||n<0||n>t.quantity)throw Error("Enter 0 to "+count(t.quantity)+" for "+bare(t.name));return [side+"|"+t.cohort,n]}),system==="LB"?0:cap,null,specials.reduce((a,[side,t,x,hero,start])=>{const k=side+"|"+t.cohort;return a.set(k,{hero,chosen:Number(x.value)!==start||!!a.get(k)?.chosen})},new Map()),byHand||system!==rec?"":why)};
  const play=btn(two,"Play it on the board",()=>{start();onBoard?.()}),go=btn(two,"Set up the battle",start);play.id="battle-play";play.className="primary";go.id="battle-setup";go.title="To play on your own table and enter the result";
  // A battle nobody wants to play: set up, fought and recorded in one go, with middling losses. Undo steps back through it.
  const quick=btn(two,"Let the computer fight it",()=>{start();fight?.();if(finished)record?.()});quick.id="battle-quick";quick.title="Lost Battles, played by the computer, with medium losses";const offer=()=>{quick.hidden=play.hidden=system!=="LB";if(!root.EVSLBBoard||!root.document?.body)play.hidden=true;go.className=play.hidden?"primary":""};offer();pick.addEventListener("change",offer);
  if(rec!=="LB"){const guess=btn(two,"Estimate the result",()=>{const r=estimate(w,hex);commit(r.next,"Estimated, not played. Undo takes it back so that you can play it.",{title:r.title,text:r.text+"\nThis is an estimate from the points on each side and the campaign's dice. Undo takes it back so that you can play it.",log:r.log})});guess.id="battle-estimate";guess.title="A quick guess from the points on each side, instead of playing"}
  step(host,3,"What happened?","waiting");
 }
 // The side without a single soldier ready to fight (riders without a mount are not), if there is one; with nobody ready on either side, the one that would rather avoid battle.
 const unfit=b=>{const none=b.sides.filter(x=>!x.groups.some(g=>g.troops.reduce((n,t)=>n+t.quantity,0)>b.unhorsed.reduce((n,y)=>n+(y.group===g.id?y.quantity:0),0)));return none.length?(none.find(x=>x.stance==="evasive")??none.at(-1)).side:null};
 // The game that suits a meeting. Models a side: soldiers, heroes and beasts (a rider and his horse are one model).
 function suggested(hex,b,picks,specials,muster){
  const models=[0,1].map(i=>picks.filter(p=>p.side===i).reduce((n,p)=>n+p.quantity,0)+specials.filter(([s,,kind])=>s===i&&kind!=="pairedMount").reduce((n,[,q])=>n+q,0));
  const small=models.every(n=>n<=SBG_MOST);if(small)return {rec:"SBG",small,why:"Strategy Battle Game: neither side has more than "+SBG_MOST+" models, so everyone fights."};
  if(models.some(n=>n<=SBG_MOST))return {rec:"SBG",small,why:"Strategy Battle Game: one side has no more than "+SBG_MOST+" models."};
  let thin=true;try{thin=lbThin(hex,picks,muster)}catch{}
  return thin?{rec:"WotR",small,why:"War of the Ring: a side has more than "+SBG_MOST+" models, but one side has too few soldiers for 3 Lost Battles counters."}:{rec:"LB",small,why:""};
 }
 // A fortress lets its defenders refuse battle.
 function shutter(host,hex){
  const P=root.EVSPlay,x=P.gates(w,hex);if(!x)return;const box=put(host,"div");box.className="passage";const who=sideName([...new Set(x.inside.map(g=>g.owner))]);put(box,"strong",place(hex)+" is a fortress");put(box,"p",who+" can shut the gates and refuse battle. The attackers then besiege it, starve it out or storm it later.").className="subtle";const wish=root.EVSSuggest?.shutter(w,hex);
  let days=null;try{days=P.siegeStatus(P.shutGates(w,hex).next,hex)?.days??null}catch{}if(days!==null)put(box,"p",days?"There is food inside for about "+people(days,"day","days")+".":"There is no food inside.");
  if(wish)put(box,"p","Suggested: "+wish.faction+" would be outmatched outside the walls.");
  const b=btn(box,"Shut the gates",()=>{const r=P.shutGates(w,hex),z=P.siegeStatus(r.next,hex);commit(r.next,"The siege of "+place(hex)+" begins.",{title:"The gates are shut",text:who+" withdraws behind the walls of "+place(hex)+". "+sideName([...new Set(x.attackers.map(g=>g.owner))])+" besieges it."+(z?.days!=null?"\nThere is food inside for about "+people(z.days,"day","days")+".":"")+"\nContinue to let the siege go on.",log:"Siege of "+x.site.id})});b.id="shut-gates";if(wish)b.className="primary"}
 function besieging(host,hex,x){
  const P=root.EVSPlay,s=step(host,1,"The siege of "+place(hex)),names2=gs=>sideName([...new Set(gs.map(g=>g.owner))]),inside=names2(x.inside),out=names2(x.attackers);
  put(s,"p",armies(x.attackers.map(g=>g.id))+" "+(x.attackers.length>1?"besiege ":"besieges ")+armies(x.inside.map(g=>g.id))+", "+(x.siege.months?"for "+people(x.siege.months,"month","months")+" now.":"since this month."));
  put(s,"p",x.starving?"The defenders have gone a whole month without food. They are ready to surrender.":x.days?(x.short?"They are on half rations. ":"")+"There is food inside for about "+people(x.days,"day","days")+".":"The food inside has run out. After a whole month without any, the defenders give in.");if(x.boats.length)put(s,"p","Boats from "+place(w.state.sites.find(d=>d.id===x.boats[0]).hex)+" bring them food. An army beside the river between the two would stop that, where they come by river.");
  if(x.starving){const b=btn(s,"Accept the surrender",()=>{const r=P.acceptSurrender(w,hex);commit(r.next,place(hex)+" surrenders.",{title:place(hex)+" surrenders",text:people(r.taken)+" of "+inside+" become prisoners of "+out+", which now holds "+place(hex)+".",log:"Surrender of "+r.site.id})});b.id="siege-surrender";b.className="primary"}
  // The besieger decides, so a player who only holds the walls has nothing to press.
  const G=root.EVSSuggest,alone=new Set(G?.handed(w)??[]);
  // The garrison decides whether to come out.
  const comeOut=()=>{if(!P.canSally(w,hex))return;const b=btn(s,"Come out and fight",()=>{again=null;const r=P.sally(w,hex);commit(r.next,inside+(x.inside.length>1?" come":" comes")+" out of "+place(hex)+" to fight. Now pick the game.")});b.id="siege-sally";note(s,"If the garrison wins, the besiegers fall back and the siege is over. If it loses, whoever is left goes back inside and the siege goes on.")};
  if(alone.size&&x.attackers.every(g=>alone.has(g.owner))&&x.inside.some(g=>!alone.has(g.owner))){comeOut();note(s,out+" decides whether to keep up the siege. Continue goes on, and stops if a relief army arrives or the siege ends.");return}
  const a=btn(s,"Storm the walls",()=>{again=null;const r=P.stormWalls(w,hex);commit(r.next,out+" will storm the walls of "+place(hex)+". Now pick the game.")});a.id="siege-storm";const l=btn(s,"Lift the siege",()=>{const r=P.liftSiege(w,hex);commit(r.next,"The siege of "+place(hex)+" is lifted.",{title:"The siege is lifted",text:out+" gives up the siege of "+place(hex)+". "+moved(w,r.next),log:"Siege lifted at "+r.site.id})});l.id="siege-lift";
  if(x.attackers.length>1){const box=details(s,"Send some armies away");box.id="siege-part";note(box,"The others keep up the siege. Those who leave step back this month and can march on after that.");const picks=x.attackers.map(g=>[g.id,check(box,army(g.id))]);
   const b=btn(box,"Send them away",()=>{const ids=picks.filter(([,c])=>c.checked).map(([id])=>id),r=P.leaveSiege(w,hex,ids);commit(r.next,armies(ids)+(ids.length>1?" leave":" leaves")+" the siege of "+place(hex)+".",{title:"Part of the besiegers leave",text:"The siege of "+place(hex)+" goes on. "+moved(w,r.next),log:"Part of the besiegers leave "+r.site.id})});b.id="siege-leave"}
  if(!alone.size||x.inside.some(g=>!alone.has(g.owner))||x.attackers.every(g=>alone.has(g.owner)))comeOut();
  note(s,"The campaign goes on around a siege. It stops again if a relief army arrives or the defenders are ready to give in.")}
 function separate(hex,override,back=null){const r=root.EVSPlay.settleEncounter(w,hex,{override:override?{id:override}:null,reason:override?"Referee: no battle":"",back});
  commit(r.next,"No battle at "+place(hex)+".",{title:"No battle",text:"The armies at "+place(hex)+" do not fight. "+moved(w,r.next),log:r.summary})}
 // Armies that joined for the battle are named one by one, since they part again as soon as they have fallen back.
 function moved(a,b){
  const joined=new Map();for(const x of root.EVSPlay.regroup(b).parted)joined.set(x.from,[...(joined.get(x.from)??[]),x.id]);
  const by=new Map();for(const e of b.state.events.slice(a.state.events.length))if(e.kind==="retreat")by.set(e.to,[...(by.get(e.to)??[]),e.group,...(joined.get(e.group)??[])]);
  const gone=b.state.events.slice(a.state.events.length).flatMap(e=>e.kind==="scatter"?[army(e.group)+" has nowhere to fall back. Its survivors slip away to "+place(e.to)+", and some are lost on the way."]:e.kind==="capitulate"?[army(e.group)+" has nowhere to fall back and surrenders to "+army(e.to)+"."]:[]);
  const held=x=>x.state.roster.lots.reduce((n,l)=>n+(l.status==="captured"&&domain.get(l.cohortId)==="personnel"?l.quantity:0),0),domain=new Map(b.state.roster.cohorts.map(c=>[c.id,c.domain]));
  const caught=b.state.events.slice(a.state.events.length).some(e=>e.kind==="overrun")&&!gone.length?held(b)-held(a):0;
  return [...(caught?[people(caught,"person is","people are")+" taken prisoner."]:[]),...[...by].map(([to,ids])=>armies(ids)+(ids.length>1?" fall back to ":" falls back to ")+place(to)+" and "+(ids.length>1?"their":"its")+" orders are paused."),...gone].join(" ")}
 // Specialists within the ranks have no counters of their own.
 // The points limit applies to each side by itself (owner 2026-12-23), so a small side is never cut for its enemy's size;
 // the table odds are then kinder to it than the campaign's, and the setup says so.
 function oddsLine(table,whole,label){const r=x=>{const a=Math.max(...x),b=Math.min(...x);return b>0?a/b:Infinity},t=r(table),c=r(whole);if(!(c>t*1.1))return "";
  const big=whole.indexOf(Math.max(...whole)),f=x=>x===Infinity?"no contest":(x<10?x.toFixed(1):String(Math.round(x)))+" to 1";
  return " The odds on the table are "+(t<1.05?"about even":f(t)+" for "+label[big])+", against "+f(c)+(t<1.05?" for "+label[big]:"")+" in the campaign, because the larger side leaves more of its army waiting."}
 function lbPicks(picks){const lots=new Map(w.state.roster.lots.map(l=>[l.id,l])),ranks=new Set(w.state.roster.cohorts.filter(c=>c.roleStockId).map(c=>c.id));return picks.filter(p=>!ranks.has(lots.get(p.lotId).cohortId))}
 // Whether Lost Battles would refuse these troops for want of 3 counters a side, checked the way setup does it.
 function lbThin(hex,picks,muster){const P=root.EVSPlay,lp=lbPicks(picks),same=x=>!x.request&&x.exceptions.some(e=>/same source|one source/.test(e))||x.assets?.skipped.some(e=>/same source/.test(e.reason));
  let x=P.brief(w,hex,{system:"LB",muster,picks:null});if(same(x)){const j=join(hex,x,lp,false);x=P.brief(j.next,hex,{system:"LB",muster,picks:j.picks})}
  return !x.request&&x.exceptions.some(e=>THIN.test(e))}
 function setup(hex,picks,limited,muster,rearguardSide,label,specials=[],points=0,share=null,keep=new Map(),why=""){let over="",odds="";
  // One kind of engine or beast can stand in several lots of an army; here it is one entry with the sum.
  specials=[...specials.reduce((a,[k,n])=>a.set(k,(a.get(k)??0)+n),new Map())];
  if(system==="LB")picks=lbPicks(picks);
  const {C,ledger,refs}=ctx();let from=w,joined="",b=root.EVSPlay.brief(w,hex,{system,muster,picks:limited?picks:null,rearguardSide,specials,field:fieldChoice()});
  if(!b.request&&b.exceptions.some(x=>/same source|one source/.test(x))||b.assets?.skipped.some(x=>/same source/.test(x.reason))){const j=join(hex,b,picks,limited);from=j.next;joined=j.text;b=root.EVSPlay.brief(from,hex,{system,muster,picks:j.picks,rearguardSide,specials,field:fieldChoice()})}
  if(!b.request&&b.exceptions.some(x=>THIN.test(x)))throw Error("Lost Battles needs enough ready soldiers on each side for 3 counters, and one side has too few. Play War of the Ring or Strategy Battle Game instead.");
  if(!b.request)throw Error(plain(b.exceptions.at(-1)??"these armies cannot be set up automatically")+" Use More options.");
  const q=C.battleOrder(from,ledger,refs,b.request.request,b.request.groups,b.request.componentGroups,b.request.musterEvidence),id=q.manifest.battleId;let next=C.startDraft(q.trial,id),skipped=[],unlisted=[];
  if(system!=="LB"){const plan=autoPlan(q.manifest,"main",next.state.roster),main=new Map(q.manifest.components.filter(c=>c.scope==="main").map(c=>[c.id,c]));if(![0,1].every(s=>plan.plan.some(l=>q.manifest.components.find(c=>c.id===l.members[0].componentId)?.side===s))){if(system==="WotR"&&!byHand){system="SBG";return setup(hex,picks,limited,muster,rearguardSide,label,specials,points&&(pointsChoice.SBG??points),null,keep,"Strategy Battle Game instead of War of the Ring: one side has no troops War of the Ring can field.")}throw Error("There is no "+GAMES[system]+" entry for the troops on one side. Pick another game, or build the roster under More options.")}
   next=C.draft(next,id,{kind:"pack",scope:"main",plan:plan.plan},refs);unlisted=plan.skipped;skipped=[...plan.skipped.reduce((a,x)=>{const n=nameOf(main.get(x.id));return a.set(n,(a.get(n)??0)+x.quantity)},new Map())];
   // Over the points limit: set up again with a detachment of each side over it. Each side fields up to the limit by
   // itself, so a small side is not cut for its enemy's size (owner 2026-12-23). Troops come in whole table units (an SBG model, a WotR company of 8 foot
   // or 2 riders), shared out by largest remainder so that small sides keep their main troop types.
   const lines=next.drafts.find(x=>x.id===id).rosters.main.lines,pts=[0,1].map(i=>lines.filter(l=>l.side===i).reduce((n,l)=>n+(l.points??0),0)),big=Math.max(...pts);
   if(points>0&&big>points){
    const comp=new Map(q.manifest.components.map(c=>[c.id,c])),unit=new Map(),each=new Map();
    for(const l of plan.plan){const c=comp.get(l.members[0].componentId),r=lines.find(x=>x.id===l.id);if(c&&!unit.has(c.id)){unit.set(c.id,Math.max(1,Math.round(l.members[0].quantity/l.items)));if(r?.points!=null)each.set(c.id,r.points/r.items)}}
    const lots=new Map(w.state.roster.lots.map(l=>[l.id,l])),cohorts=new Map(w.state.roster.cohorts.map(c=>[c.id,c])),key=(side,c)=>JSON.stringify([c.kind,c.roleStockId??null,c.stockId,side]);
    const byId=new Map(q.manifest.components.filter(c=>c.scope==="main").map(c=>[key(c.side,c),c.id]));
    // Heroes give a skirmish its stakes: ones the referee chose fight as entered, the rest are cut, and every side that brought a hero keeps one.
    const pre=[0,1].map(i=>pts[i]?Math.min(1,points/pts[i]):0),sideOf=k=>Number(k.split("|")[0]);
    const few=specials.map(([k,n])=>[k,keep.get(k)?.chosen?n:Math.floor(n*pre[sideOf(k)])]);
    for(const i of [0,1]){const mine=few.filter(([k])=>k.startsWith(i+"|")&&keep.get(k)?.hero);if(mine.length&&!mine.some(([,n])=>n>0)){const worth=k=>each.get(byId.get(key(i,cohorts.get(k.slice(k.indexOf("|")+1)))))??-1,top=specials.filter(([k,n])=>k.startsWith(i+"|")&&keep.get(k)?.hero&&n>0&&worth(k)>=0).sort((a,b)=>worth(b[0])-worth(a[0]))[0];if(top)few.find(([k])=>k===top[0])[1]=1}}
    // The troops then fill what the heroes and beasts leave of each side's share of the limit.
    const ptsOf=(list)=>[0,1].map(i=>list.filter(([k])=>sideOf(k)===i).reduce((a,[k,n])=>{const c=cohorts.get(k.slice(k.indexOf("|")+1)),cid=c&&byId.get(key(i,c));return a+n*(each.get(cid)??0)},0));
    const allSpec=ptsOf(specials),fewSpec=ptsOf(few),troop=[0,1].map(i=>Math.max(0,pts[i]-allSpec[i]));
    const share=[0,1].map(i=>troop[i]?Math.min(1,Math.max(0,pre[i]*pts[i]-fewSpec[i])/troop[i]):0);
    const groupsOf=new Map();for(const p of picks){const cid=byId.get(key(p.side,cohorts.get(lots.get(p.lotId).cohortId)));if(!cid||!unit.has(cid))continue;(groupsOf.get(cid)??groupsOf.set(cid,{side:p.side,picks:[],q:0}).get(cid)).picks.push(p);groupsOf.get(cid).q+=p.quantity}
    const small=[];
    for(const i of [0,1]){const gs=[...groupsOf].filter(([,g])=>g.side===i).map(([cid,g])=>({...g,u:unit.get(cid),each:each.get(cid)??0,want:g.q*share[i]/unit.get(cid)}));
     const max=g=>Math.floor(g.q/g.u),total=Math.max(1,Math.min(Math.floor(gs.reduce((n,g)=>n+g.want,0)+1e-9),gs.reduce((n,g)=>n+max(g),0)));
     for(const g of gs)g.n=Math.min(max(g),Math.floor(g.want));let left=total-gs.reduce((n,g)=>n+g.n,0);
     for(const g of [...gs].sort((a,b)=>(b.want-Math.floor(b.want))-(a.want-Math.floor(a.want))||b.q-a.q)){if(left<=0)break;if(g.n<max(g)){g.n++;left--}}
     for(const g of [...gs].sort((a,b)=>b.q-a.q)){while(left>0&&g.n<max(g)){g.n++;left--}}
     // Dearer troops can win the odd places, so the most numerous kind gives some back until the side is within its points.
     const cost=()=>gs.reduce((n,g)=>n+g.n*g.each,0);while(cost()>pre[i]*pts[i]-fewSpec[i]+1e-6&&gs.reduce((n,g)=>n+g.n,0)>1){const g=[...gs].filter(g=>g.each>0).sort((a,b)=>b.n-a.n)[0];if(!g?.n)break;g.n--}
     for(const g of gs){let need=g.n*g.u;for(const p of g.picks){const t=Math.min(need,p.quantity);if(t)small.push({...p,quantity:t});need-=t;if(!need)break}}}
    return setup(hex,small,true,muster,rearguardSide,label,few,0,{points,share,whole:pts,before:picks.reduce((n,p)=>n+p.quantity,0)},keep,why)}
   if(share){const pts=[0,1].map(i=>lines.filter(l=>l.side===i).reduce((n,l)=>n+(l.points??0),0));odds=oddsLine(pts,share.whole,label);over=[0,1].filter(i=>pts[i]>share.points).map(i=>" "+label[i]+" is "+count(pts[i]-share.points)+" points over the limit ("+count(pts[i])+"), because of the heroes and beasts it brings.").join("")}}
  const tale=b.system==="WotR"&&W?scenario?.c??null:null;scenario=null;if(tale)next=C.draft(next,id,{kind:"scenario",scenario:tale},refs);
  const walkers=b.unhorsed.reduce((n,x)=>n+x.quantity,0);
  // Lost Battles leaves out the kinds of troops too few for a counter of their own.
  const stay=label.map((x,i)=>[x,q.manifest.components.reduce((n,c)=>n+(c.side===i&&c.scope==="reserve"&&c.domain==="personnel"?c.quantity:0),0)]).filter(([,n])=>n>0);
  if(!caught)hooks.open(id);const lb=system==="LB";system=null;byHand=false;weather="dry";firstMove="";ground=true;
  commit(next,GAMES[b.system]+" battle set up at "+place(hex)+". Play it, then enter the result.",{title:"Battle set up",text:[label.join(" against ")+" at "+place(hex)+", played with "+GAMES[b.system]+"."+(why?" "+why:""),joined,(share?" Each side fields up to "+count(share.points)+" points: "+[0,1].map(i=>label[i]+" sends "+(share.share[i]>=.995?"all":share.share[i]<.01?"1% or less":"about "+Math.round(share.share[i]*100)+"%")+" of its troops").join(", ")+". The rest wait with their armies.":""),share?odds:"",share?over:"",(lb?" "+counterScale(q.manifest,label):""),(lb&&b.scene?" "+sceneText(b.scene,label):""),(lb&&stay.length?" "+list(stay.map(([x,n])=>people(n)+" of "+x))+" stay out, because there are too few of their kind to fill a counter.":""),(walkers?" "+people(walkers,"rider","riders")+(walkers===1?" has no horse left and stays out.":" have no horse left and stay out."):""),(b.assets?.skipped.length?" "+list([...b.assets.skipped.reduce((a,x)=>a.set(bare(x.name),(a.get(bare(x.name))??0)+x.quantity),new Map())].map(([n,q])=>n+(q>1?" ("+count(q)+")":"")))+(b.assets.skipped.length===1&&b.assets.skipped[0].quantity===1?" stays":" stay")+" out, because they cannot take part in this battle (too few, no crew, or no place in the game).":""),(skipped.length?" Not on the table, because the game has no place for them: "+list(skipped.map(([n,q])=>n+(q>1?" ("+count(q)+")":"")))+".":""),tale?"Scenario: "+W.sheet(tale).title+". Its rules are on the setup sheet.":"",system==="LB"||lb?"Play the game, then enter the result in step 3.":"The setup sheet in step 3 has both armies, the ground and what to write down. Play the game, then enter the result there."].map(x=>x.trim()).filter(Boolean).join("\n"),log:root.EVSPlay.briefText(b)+(b.assets?.skipped.length?"\n\nSpecial troops left out:\n"+b.assets.skipped.map(x=>x.name+": "+x.reason).join("\n"):"")+(unlisted.length?"\n\nNo table entry:\n"+unlisted.map(x=>x.component+": "+x.reason).join("\n"):"")});
 }
 // Armies that joined for the battle part again once the two sides no longer face each other.
 function separateAgain(from){const r=root.EVSPlay.regroup(from),n=new Map();for(const x of r.parted)n.set(x.from,[x.id,...(n.get(x.from)??[])]);
  return {next:r.next,text:r.parted.length?"The armies that fought together are separate again: "+[...n].map(([into,ids])=>armies([into,...ids])).join("; ")+".":""}}
 // Armies of one people drawn from the same muster cannot be told apart in a roster, so they fight as one army.
 function join(hex,b,picks,limited){
  const C=root.EVSCommand;let next=w;const text=[],moved=new Map();
  for(const x of b.sides)for(const owner of x.owners){const [into,...rest]=x.groups.filter(g=>g.owner===owner&&g.troops.length).map(g=>g.id);if(!rest.length)continue;
   const task=new Map(rest.map(id=>[id,C.data(next).operations.find(o=>!o.paused&&o.members.some(m=>m.id===id))?.id??null])),freed=C.release(next,rest);next=freed.next;for(const n of root.EVSLogistics?.data(next).networks??[])if(freed.changed.includes(n.operation))next=root.EVSLogistics.cancelNetwork(next,n.id);
   for(const id of rest){next=root.EVSPlay.joinFor(next,id,into,hex,task.get(id));moved.set(id,into)}
   text.push(" "+armies([into,...rest])+" join and fight as "+army(into)+".")}
  // A ruling already made for these armies still stands for them once joined.
  const ruling=b.encounter?.recorded?[...w.recon.encounters].reverse().find(r=>r.hex===hex&&r.turn===w.state.turn):null;if(ruling)next=root.EVSPlay.settleEncounter(next,hex,{override:ruling.override??{id:ruling.class,system:ruling.system??undefined},reason:ruling.reason??"Ruling carried over to the joined army"}).next;
  // Armies that knew different things about the enemy are shown as an open battle. Joined, they could come out as another
  // kind of fight, so the battle that was offered is recorded as the ruling.
  else if(!b.encounter)next=root.EVSPlay.settleEncounter(next,hex,{override:{id:"pitched-battle"},reason:"Open battle, as the battle desk showed it before the armies joined"}).next;
  if(!limited)return {next,text:text.join(""),picks:null};
  const lots=new Map(w.state.roster.lots.map(l=>[l.id,l])),out=new Map();
  for(const p of picks){const l=lots.get(p.lotId),at=l.place.slice(6),to="group:"+(moved.get(at)??at),n=next.state.roster.lots.find(z=>z.id===l.id&&z.place===to)??next.state.roster.lots.find(z=>z.cohortId===l.cohortId&&z.place===to&&z.status===l.status);const k=p.side+"|"+n.id,o=out.get(k);if(o)o.quantity+=p.quantity;else out.set(k,{side:p.side,lotId:n.id,quantity:p.quantity})}
  return {next,text:text.join(""),picks:[...out.values()]};
 }
 // Ready soldiers in these armies, and what a 1:1 game counted for on each side.
 const ready=groups=>{const at=new Set(groups.map(id=>"group:"+id)),men=new Set(w.state.roster.cohorts.filter(c=>c.domain==="personnel").map(c=>c.id));return w.state.roster.lots.reduce((n,l)=>n+(l.status==="ready"&&at.has(l.place)&&men.has(l.cohortId)?l.quantity:0),0)};
 const fought=(battle,i)=>{const n={};for(const c of battle.settlement.components)if(c.scope==="main"&&c.domain==="personnel"&&c.side===i)for(const [k,q] of Object.entries(c.counts))n[k]=(n[k]??0)+q;return n};
 const total=n=>Object.values(n).reduce((a,b)=>a+b,0);
 // The latest 1:1 game here that only detachments fought, read from the campaign itself so that it survives a reload.
 // It no longer counts once any army here has marched in or fallen back.
 function lastSkirmish(contact){
  const x=[...w.state.engagements].reverse().find(x=>x.hex===contact.hex&&x.status==="settled"&&x.groups.some(id=>contact.groups.includes(id)));if(!x)return null;
  const es=w.state.events,at=es.findIndex(e=>e.kind==="settle"&&e.battleId===x.id),near=new Set([...contact.groups,...x.groups]);if(at<0||es.slice(at).some(e=>["march","retreat"].includes(e.kind)&&near.has(e.group)))return null;
  const b=w.state.roster.battles.find(b=>b.id===x.id);if(!b?.settlement||b.manifest.scopes.find(s=>s.id==="main")?.system==="LB")return null;
  const n=[0,1].map(i=>fought(b,i));return ready(contact.groups)-(n[0].ready??0)-(n[1].ready??0)>=total(n[0])+total(n[1])?b:null;
 }
 // After a skirmish the armies still face each other: another skirmish, the main battle, or one side backs off.
 function afterSkirmish(host,hex,battle){
  const P=root.EVSPlay,s=step(host,0,"After the skirmish at "+place(hex)),last=battle.manifest.scopes.find(x=>x.id==="main").system,told=[];let b;
  put(s,"p","Only that skirmish is settled. The armies still face each other.");
  try{b=P.brief(w,hex,{system:"SBG",muster:true,request:false})}catch(x){note(s,"This meeting needs a ruling first: "+plain(x.message)+" Use More options below.");return}
  for(const i of [0,1]){const n=fought(battle,i),lost=[["dead","killed"],["wounded","wounded"],["captured","captured"],["missing","missing"],["regrouping","scattered"]].filter(([k])=>n[k]).map(([k,t])=>count(n[k])+" "+t),x=b.sides.find(x=>x.owners.some(o=>battle.sides[i].includes(o))),card=put(s,"div");
   card.className="battle-side";put(card,"strong",sideName(battle.sides[i]));put(card,"span",(lost.length?"Lost "+list(lost)+" of the ":"Lost nobody of the ")+people(total(n))+" in the skirmish."+(x?" "+people(x.groups.reduce((k,g)=>k+g.troops.reduce((j,t)=>j+t.quantity,0),0))+" are ready to fight.":""))}
  put(s,"strong","What next?");put(s,"br");
  const choice=(id,text,about,f)=>{btn(s,text,f).id=id;told.push(about)},troops=b.sides.map(x=>x.groups.flatMap(g=>g.troops.map(t=>({side:x.side,lotId:t.lot,quantity:t.quantity}))));
  if(troops.every(x=>x.length)){
   choice("skirmish-again","Another skirmish","another skirmish sends detachments again",()=>{again=battle.id;system=last;hooks.rerender()});
   let main=false;try{main=!lbThin(hex,troops.flat(),true)}catch{}
   if(main)choice("skirmish-main","The main battle in Lost Battles","the main battle brings the whole armies, and the losing side falls back",()=>{again=battle.id;system="LB";hooks.rerender()})}
  const free=b.sides.filter(x=>{try{P.settleEncounter(w,hex,{override:{id:"no-battle"},reason:"Checking the way back",back:x.side});return true}catch{return false}});
  for(const x of free){const y=btn(s,"Send "+sideName(x.owners)+" back",()=>separate(hex,"no-battle",x.side));y.className="skirmish-back"}
  if(free.length)told.push("sending one side back ends it without a battle");
  if(told.length)note(s,told.map((t,i)=>i?t:t[0].toUpperCase()+t.slice(1)).join("; ")+".");
  shutter(s,hex);
 }
 function settled(host,hex,battle){
  const s=step(host,0,"After the battle at "+place(hex)),rb=w.state.roster.battles.find(x=>x.id===battle.id);const here=new Map(w.state.groups.filter(g=>g.hex===hex).map(g=>["group:"+g.id,g.owner])),foot=new Set(w.state.roster.cohorts.filter(c=>c.domain==="personnel").map(c=>c.id)),
   standing=side=>w.state.roster.lots.reduce((n,l)=>n+(l.status==="ready"&&foot.has(l.cohortId)&&rb.sides[side].includes(here.get(l.place))?l.quantity:0),0);
  put(s,"p","The battle is over but both sides are still here. Still fit to fight: "+[0,1].map(i=>sideName(rb.sides[i])+" "+people(standing(i))).join(", ")+". Who falls back?");
  for(const side of [0,1]){const ids=battle.groups.filter(id=>{const g=w.state.groups.find(g=>g.id===id);return g&&g.hex===hex&&ctx().S.present(w.state,g)&&rb.sides[side].includes(g.owner)});
   if(ids.length)btn(s,"Send "+sideName(rb.sides[side])+" back",()=>{const P=root.EVSPlay,out=P.cameOut(w,hex),home=P.backInside(w,hex,rb.sides[side],out);if(home){const text=insideText(hex,out.met);commit(home.next,out.met?"The siege begins.":"The siege goes on.",{title:"After the battle",text:[text,home.relief.length?moved(w,home.next):""].filter(Boolean).join(" "),log:text});return}
    const r=P.afterBattle(w,hex,{groups:ids}),apart=separateAgain(r.next);commit(apart.next,"The campaign can continue.",{title:"After the battle",text:moved(w,r.next)+" "+(apart.text&&apart.text+" ")+"The campaign can continue.",log:r.summary})})}
  shutter(s,hex);
  btn(s,"Fight again",()=>{again=battle.id;hooks.rerender()});
 }

 // A counter goes by the troops most of it is made of.
 function counterName(m){
  const byStock=new Map(w.state.roster.cohorts.filter(c=>!c.roleStockId).map(c=>[c.stockId,c])),call=stock=>{const c=byStock.get(stock);return c&&root.EVSMapModel?.troopName?bare(root.EVSMapModel.troopName(c)):null},members=m.ordinaryAllocation?.membership??{},parts=new Map((m.specialAssignments??[]).filter(a=>a.target).map(a=>[a.target,a]));
  return x=>{const c=members[x.id];if(c)return call([...c.members].sort((a,b)=>b.quantity-a.quantity)[0]?.stockId);const a=parts.get(x.id);return a?(call(a.parts[0].id)??a.parts[0].label).replace(/\s*[([].*$/,""):null};
 }
 // The board opens over the campaign. Its game is kept in the battle, so it can be left and taken up again.
 function board(id,m,transcript,label){
  const {C,refs}=ctx(),members=m.ordinaryAllocation?.membership??{},name=counterName(m);
  const G=root.EVSSuggest,alone=new Set(G?.handed(w)??[]),sides=w.state.roster.battles.find(x=>x.id===id).sides.map(s=>s.some(f=>!alone.has(f)));
  root.EVSLBBoard.open({config:m.config,transcript,label,name,yours:sides[0]===sides[1]?null:sides[0]?0:1,men:x=>members[x.id]?.capacity??null,engine:C.tactical(m.config),
   save:doc=>{hooks.commit(ctx().C.draft(w,id,{kind:"transcript",document:doc},refs),"The board is saved with the campaign.")},close:()=>hooks.rerender()});
 }
 // The same for Lost Battles on one's own table.
 function counterSheet(s,battle,m,label,heroes){
  const T=root.EVSTableSheet;if(!T||!root.EVSLBBoard)return;const {M}=ctx().C.tactical(m.config),date=root.EVSPlay.date(w.state,w.state.turn);
  btn(s,"Open the setup sheet",()=>T.open({title:"Setup sheet",html:T.counters(m,{label,name:counterName(m),title:label.join(" against ")+" at "+place(battle.hex)+(date?", "+date:""),scale:counterScale(m,label),score:M.view(M.create(m.config)).score,heroes:heroes.map(c=>nameOf(c).replace(/\s*\(.*$/,""))})})).id="battle-sheet";
 }
 // Everything a person needs at the table, on one page: armies, ground, scenario, what to write down.
 function sheet(s,battle,d,label,skirmish){
  const T=root.EVSTableSheet;if(!T)return;const P=root.EVSPlay,m=d.fates.manifest,roster=d.rosters.main,where=place(battle.hex),armies=label.map((_,i)=>T.army(m,roster,i,ctx().refs,nameOf));
  armies.forEach((a,i)=>{const has=f=>roster.lines.some(l=>l.side===i&&l.members.some(x=>f(m.components.find(c=>c.id===x.componentId))));a.beasts=has(c=>c.domain==="creature"&&c.kind!=="pairedMount");a.engines=has(c=>c.domain==="hardware")});
  put(s,"p","On the table: "+label.map((n,i)=>n+" with "+T.size(armies[i])).join(". ")+".");
  const go=btn(s,"Open the setup sheet",()=>{const facts=P.fieldFacts(w,battle.hex,P.brief(w,battle.hex,{system:roster.system,request:false})),land=roster.system==="WotR"&&W?W.table(facts):null,date=P.date(w.state,w.state.turn);
   T.open({system:roster.system,game:GAMES[roster.system],title:label.join(" against ")+" at "+where+(date?", "+date:""),label,armies,ground:T.ground(facts,label,where),idea:land&&d.scenario?.id!=="gwathlo"?"An idea for the table, from the rulebook's "+land.from+": "+land.text:"",scenario:d.scenario&&W?W.sheet(d.scenario):null,skirmish})});go.id="battle-sheet";go.className="primary";
 }
 // ---- Step 3: a battle that is set up ----
 function result(host,battle,d){
  const f=d.fates,m=f.manifest,scope=f.scopes.find(x=>x.id==="main"),rb=w.state.roster.battles.find(x=>x.id===battle.id),label=rb.sides.map(sideName),game=GAMES[scope.system];
  step(host,1,label.join(" against ")+" at "+place(battle.hex),"done");step(host,2,game,"done");
  const s=step(host,3,"What happened?");
  if(f.scopes.length>1||f.finalized||scope.status!=="open"){note(s,"This battle has been worked on in the full desk. Finish it under More options.");return}
  const lb=scope.system==="LB",roster=lb?null:d.rosters.main;if(!lb&&!roster){note(s,"This battle still needs a roster. Build it under More options.");return}
  const source=roster??{lines:[],residuals:m.components.filter(c=>c.scope==="main").map(c=>({componentId:c.id,quantity:c.quantity}))},tot=R().totals(m,source);
  // A 1:1 skirmish while troops wait with the armies settles only the skirmish (owner, 2026-12-23): its real losses
  // count, but nobody is sent back; the armies still face each other and fight again or withdraw. A few left out for want
  // of a table entry (up to 1 in 20 of those who fought) do not make it a skirmish.
  const waiting=lb?0:ready(battle.groups),skirmish=waiting*20>tot[0].personnel+tot[1].personnel;
  const heroes=m.components.filter(c=>c.kind==="hero"&&c.scope==="main"&&(lb||roster.lines.some(l=>l.members[0].componentId===c.id)));
  fight=record=onBoard=null;let played=null,ahead=null;if(lb&&m.config){const {M,A,Q}=ctx().C.tactical(m.config),session=d.transcript?M.replay(d.transcript):null;
   if(session?.state.ended){played=M.view(session);ahead=stronger(session.state)}
   else{if(counterScale(m,label))put(s,"p",counterScale(m,label));put(s,"p",session?.journal?.length?"The game on the board is under way. Carry on, or let the computer finish it.":"Play it on the board here, against the computer or both sides yourself. You can also play it on your own table and enter the result, or let the computer play both sides.");
    if(root.EVSLBBoard&&root.document?.body){onBoard=()=>board(battle.id,m,d.transcript,label);const b=btn(s,session?.journal?.length?"Carry on playing on the board":"Play it on the board",()=>onBoard());b.className="primary";b.id="battle-board"}
    if(!session?.journal?.length)counterSheet(s,battle,m,label,heroes);
    fight=()=>{const copy=M.replay(M.exportSession(session??M.create(m.config))),seed=(w.state.turn*7919+w.state.events.length*104729+copy.journal.length+Math.imul(w.state.dice??0,2654435761))>>>0;Q.auto(copy,{aiSides:[0,1],die:A.dice(seed),human:()=>null});
     const next=ctx().C.draft(w,battle.id,{kind:"transcript",document:M.exportSession(copy)},ctx().refs),v=M.view(copy),win=v.fieldLoser===0?1:v.fieldLoser===1?0:null;commit(next,"The computer has played the battle. Check the losses, then record the result.",{title:"The battle is fought",text:(win===null?"Neither army broke, but "+label[stronger(copy.state)]+" has more of its army left.":"Victory for "+label[win]+": "+label[1-win]+" broke and left the field.")+"\nCheck the losses in step 3, then record the result."})};btn(s,session?.journal?.length?"Let the computer finish it":"Let the computer play it",()=>fight())}}
  else if(!lb)sheet(s,battle,d,label,skirmish);
  const won=played?(played.fieldLoser===0?1:played.fieldLoser===1?0:null):null;
  let held=null;if(won===null&&played)put(s,"p","Neither army broke. "+label[ahead]+" has more of its army left, so it holds the field unless you choose otherwise.");if(won===null)held=select(s,"Who held the field?",[["","Choose"],...label.map((x,i)=>[String(i),x]),["none","Nobody: both sides stay"]]);else put(s,"p","Victory for "+label[won]+": "+label[1-won]+" broke and left the field.");
  // The victory points say who held the field. The player can still change it.
  const tale=held&&d.scenario&&W?.byId(d.scenario.id)?d.scenario:null;let outcome=()=>"";
  if(tale){
   const box=put(s,"div");box.className="wotr-scenario";if(held.parentElement)s.insertBefore(box,held.parentElement);rulesOf(box,tale);
   if(W.byId(tale.id).fan){const won=select(box,"Who won the scenario?",[["","Choose"],...label.map((x,i)=>[String(i),x]),["none","A draw"]]);won.id="wotr-won";outcome=()=>won.value===""?"":won.value==="none"?"a draw":"won by "+label[Number(won.value)];won.addEventListener("change",()=>{held.value=won.value})}
   else{const vp=label.map(n=>number(box,"Victory points for "+n,"",1000,0)),said=note(box,"");
   outcome=()=>{const [p,q]=vp.map(y=>y.value===""?NaN:Number(y.value));return !(p>=0&&q>=0)?"":p===q?"a draw, "+p+" to "+q:"won by "+label[p>q?0:1]+", "+Math.max(p,q)+" to "+Math.min(p,q)};
   vp.forEach((y,i)=>{y.id="wotr-points-"+i;y.addEventListener("input",()=>{const [p,q]=vp.map(z=>Number(z.value)),t=outcome();held.value=!t?"":p===q?"none":p>q?"0":"1";said.textContent=t&&"The scenario is "+t+"."})})}}
  let policy=null,rates=null;const form=put(s,"div");
  if(played){policy=select(form,"Losses",[["low","Light"],["medium","Medium"],["high","Heavy"],["own","Enter my own"]],"medium");const about=note(form,""),show=()=>{const F=E.module("./battle_fates.cjs"),{M}=ctx().C.tactical(m.config);let text="";if(policy.value!=="own"){const rows=F.forecast(m,M.replay(d.transcript).state,F.policy(policy.value)).rows,sideOf=new Map(m.components.map(c=>[c.id,c.side]));
    text=[0,1].map(i=>{const n=k=>rows.reduce((a,r)=>a+(sideOf.get(r.componentId)===i?r.counts[k]??0:0),0);return label[i]+": "+["dead","wounded","missing","regrouping"].map(k=>[n(k),({dead:"killed",wounded:"wounded",missing:"missing",regrouping:"scattered"})[k]]).filter(x=>x[0]).map(([q,k])=>count(q)+" "+k).join(", ").replace(/^$/,"no losses")+"."}).join(" ")+" "}about.textContent=text+"Light, medium and heavy are game estimates from how each unit ended, not historical figures."};show();policy.addEventListener("change",show)}
  const own=put(s,"div");own.className="battle-losses";own.hidden=!!played;policy?.addEventListener("change",()=>{own.hidden=policy.value!=="own"});
  // Named heroes at the table: the player says what became of each, and they take no share of the other losses.
  const asked=played?[]:heroes,tabled=lb&&!played&&!!m.config,men=[0,1].map(i=>(tot[i].personnel??0)-asked.reduce((n,c)=>n+(c.side===i?c.quantity:0),0)),all=R().parts(m,source);
  const pool=(i,domain)=>domain==="counter"?m.config.units.filter(u=>u.side===i).length:domain==="personnel"?men[i]:domain==="hardware"?tot[i].hardware??0:all.reduce((n,p)=>n+(p.side===i&&p.domain==="creature"&&(p.kind==="pairedMount")===(domain==="mount")?p.quantity:0),0);
  // SBG and WotR are played 1:1 (owner, 2026-12-23): one model is one soldier, so models lost are soldiers lost. The table
  // only shows who left it, so the campaign splits that into killed, wounded and missing the way it does for a Lost Battles game.
  const unit=lb?null:roster.system==="SBG"?"one per model":"8 per foot company, 2 per mounted company",hint=n=>n?" ("+n+")":"";
  rates=select(own,"Enter losses as",[...(tabled?[["counters","Counters at the end of the game"]]:lb?[]:[["table","Soldiers lost at the table"+hint(unit)]]),["number",lb?"Number of soldiers":"My own killed, wounded and captured"],["percent","Percent of each side"]],tabled?"counters":lb?"percent":"table");
  const BOXES=[["dead","killed","personnel"],["wounded","wounded","personnel"],["captured","captured","personnel"],["missing","missing","personnel"],["mountsDead","horses and mounts killed","mount"],["beastsDead","trolls and beasts killed","beast"],["hardwareDestroyed","engines destroyed","hardware"]],LOST=[["lost","soldiers lost","personnel"],["beastsDead","trolls and beasts killed","beast"],["hardwareDestroyed","engines destroyed","hardware"]],COUNTERS=["spent","shattered","routed","withdrawn"].map(k=>[k,"counters "+k,"counter"]);
  const kinds=tabled?[COUNTERS,BOXES]:lb?[BOXES]:[LOST,BOXES],sets=[0,1].map(i=>{const box=put(own,"div");box.className="battle-side";put(box,"strong",label[i]+" ("+people(tot[i].personnel??0)+")");
   const forms=kinds.map(rows=>{const part=put(box,"div"),x={};for(const [k,text,domain] of rows)if(pool(i,domain))x[k]=[number(part,text[0].toUpperCase()+text.slice(1),0,Math.max(100,pool(i,domain))),domain,text];return {part,x}});
   const fates=asked.filter(c=>c.side===i).map(c=>[c,select(box,nameOf(c).replace(/\s*\(.*$/,""),[["ready","Came through"],["wounded","Wounded"],["captured","Captured"],["dead","Killed"]])]);return {forms,fates}});
  const quickly=()=>["table","counters"].includes(rates.value),inputs=i=>sets[i].forms[quickly()?0:sets[i].forms.length-1].x;
  // What each entry means in campaign numbers; shown before the result is recorded.
  const amount=(i,domain,v)=>rates.value==="percent"?Math.round(pool(i,domain)*v/100):v;
  // Counters from one's own table are put into the state a game on the board here ends in, spread evenly over the kinds of
  // troops, and cost each side what they would there at medium losses.
  const ended=()=>{const F=E.module("./battle_fates.cjs"),rate=F.policy("medium"),units=[0,1].flatMap(i=>{const us=m.config.units.filter(u=>u.side===i),kind=new Map(),turn=new Map(),x=sets[i].forms[0].x,marks=[];for(const u of us)kind.set(u.code,(kind.get(u.code)??0)+1);
     const even=us.map(u=>{const k=turn.get(u.code)??0;turn.set(u.code,k+1);return [(k+.5)/kind.get(u.code),u]}).sort((a,b)=>a[0]-b[0]||a[1].id.localeCompare(b[1].id));
     for(const [k,[input,,text]] of Object.entries(x)){const n=Number(input.value);if(input.value===""||!Number.isInteger(n)||n<0)throw Error("Check the number for "+label[i]+" "+text);for(let j=0;j<n;j++)marks.push(k)}
     if(marks.length>us.length)throw Error(label[i]+" had only "+us.length+" counters");// Whatever is left of an army that broke leaves the field with it, as in the rules.
     const gone=held.value===String(1-i),end=k=>gone?{fresh:"withdrawn",spent:"routed"}[k]??k:k;return even.map(([,u],j)=>({...u,status:end(marks[j]??"fresh")}))}),state={ended:true,units,generals:(m.config.generals??[]).map(g=>({...g,status:"active"}))};
   const f=F.forecast(m,state,rate),out=new Set(f.excluded),told=new Map(sets.flatMap(x=>x.fates.map(([c,pick])=>[c.id,{componentId:c.id,counts:{[pick.value]:c.quantity},evidence:"Entered by the referee"}]))),shared=new Map(E.module("./battle_scenario.cjs").fates(m,state,rate).map(x=>[x.componentId,x]));
   return {residualReports:[...f.rows,...m.components.filter(c=>c.scope==="main"&&out.has(c.id)).map(c=>told.get(c.id)??shared.get(c.id)??{componentId:c.id,counts:{ready:c.quantity},evidence:"No loss entered"})]}};
  const reckon=i=>{const left={},out={};for(const [k,[input,domain,text]] of Object.entries(inputs(i))){const v=Number(input.value),had=left[domain]??pool(i,domain);if(input.value===""||!Number.isFinite(v)||v<0||rates.value==="percent"&&v>100||rates.value!=="percent"&&!Number.isInteger(v))throw Error("Check the number for "+label[i]+" "+text);
    let n=amount(i,domain,v);if(n===had+1&&rates.value==="percent")n--;if(n>had)throw Error(label[i]+" cannot lose more than it had");left[domain]=had-n;out[k]=n}
   if("lost" in out){const f=won!==null?won:held.value===""||held.value==="none"?null:Number(held.value),r=E.module("./battle_fates.cjs").policy("medium").rates[f===1-i?"routed":"spent"],{lost,...rest}=out,x=R().share(lost,r),riders=pool(i,"mount");
    return {...rest,...x,...(riders?{mountsDead:Math.min(riders,Math.round(riders*x.dead/pool(i,"personnel")))}:{})}}return out};
  const costs=()=>{const by=new Map(m.components.map(c=>[c.id,c]));return [0,1].map(i=>{const out={};for(const x of ended().residualReports){const c=by.get(x.componentId);if(c.side===i&&c.domain==="personnel"&&c.kind!=="hero")for(const [k,n] of Object.entries(x.counts))out[k]=(out[k]??0)+n}return ["dead","wounded","missing","regrouping"].filter(k=>out[k]).map(k=>[k,out[k]])})};
  const TEXT={...Object.fromEntries(BOXES.map(([k,t])=>[k,t])),regrouping:"scattered"},preview=note(own,""),show=()=>{sets.forEach(x=>x.forms.forEach((f,j)=>{f.part.hidden=x.forms.length>1&&(j===0)!==quickly()}));let text="";
   if(rates.value!=="number")try{text="This records: "+[0,1].map(i=>label[i]+" "+((rates.value==="counters"?costs()[i]:Object.entries(reckon(i))).filter(([,n])=>n>0).map(([k,n])=>count(n)+" "+TEXT[k]).join(", ")||"no losses")).join("; ")+"."+(rates.value==="counters"?" These are game estimates from how each counter ended, not historical figures.":quickly()?" The split is a game estimate, not history: more are killed and missing on the side that loses the field.":"")}catch(x){text=x.message+"."}
   preview.textContent=text};
  rates.addEventListener("change",()=>{
   // Your own figures start from the split just worked out, so that only what differs needs changing.
   if(rates.value==="number"&&!lb)for(const i of [0,1]){const x=sets[i].forms[1].x;let from=null;try{rates.value="table";from=reckon(i)}catch{}finally{rates.value="number"}if(from)for(const [k,[input]] of Object.entries(x))if(Number(input.value)===0)input.value=String(from[k]??0)}show()});
  own.addEventListener("input",show);held?.addEventListener("change",show);show();
  if(skirmish)note(s,"Only detachments fought ("+people(tot[0].personnel+tot[1].personnel)+"; "+people(waiting)+" wait with their armies). The result settles this skirmish only: the losses count, the armies still face each other, and you then choose what happens next.");
  const after=check(s,"The losing side falls back afterwards");after.checked=!skirmish;if(skirmish)after.parentElement&&(after.parentElement.hidden=true);
  if(played&&held){held.value=String(ahead);show()}finished=!!played;record=()=>{
   if(held&&held.value==="")throw Error("Choose who held the field");const field=won!==null?won:held.value==="none"?null:Number(held.value),{C,ledger,refs}=ctx(),estimate=policy&&policy.value!=="own"?policy.value:null;
   const byCounter=rates?.value==="counters",totals=estimate||byCounter?null:[0,1].map(reckon),fates=Object.fromEntries(sets.flatMap(x=>x.fates.map(([c,pick])=>[c.id,pick.value])));
   const how=game+(played?" game on the built-in board":" game on the table")+(tale?", "+W.sheet(tale).title+(outcome()?" ("+outcome()+")":""):""),story=how+": "+(field===null?"nobody left the field":label[field]+" held the field"),q=estimate?null:byCounter?ended():R().quick(m,source,{sides:totals,fates,survivors:["ready","ready"],evidence:how+", totals entered by the referee"});
   const x=book(battle,d,{field,story,q,estimate,played,won,fallBack:after.checked});
   again=null;commit(x.next,skirmish?"Skirmish recorded. Now choose what happens next.":"Battle recorded. "+(x.back||"Both sides are still there."),{title:skirmish?field===null?"A skirmish without a winner":label[field]+" won the skirmish":field===null?"A battle without a winner":"Victory for "+label[field],text:[tale&&outcome()?"Scenario "+W.sheet(tale).title+": "+outcome()+".":"",x.text].filter(Boolean).join("\n"),log:x.log});
  };const go=btn(s,"Record the result",()=>record());go.className="primary";go.id="battle-record";
  btn(s,"Cancel this battle",()=>{system=scope.system;byHand=true;commit(E.order(w,{kind:"cancel-battle",battleId:battle.id}),"The battle setup is cancelled. The armies are still facing each other.")});
 }
 const insideText=(hex,met)=>met?"The beaten army goes back inside the walls of "+place(hex)+", and the siege begins.":"The garrison goes back inside the walls of "+place(hex)+", and the siege goes on.";
 // Records a finished battle in the campaign: losses, prisoners, and the losing side falling back.
 function book(battle,d,{field,story,q,estimate=null,played=null,won=null,fallBack}){
   const f=d.fates,m=f.manifest,scope=f.scopes.find(x=>x.id==="main"),rb=w.state.roster.battles.find(x=>x.id===battle.id),label=rb.sides.map(sideName),roster=scope.system==="LB"?null:d.rosters.main,{C,ledger,refs}=ctx(),
    source=roster??{lines:[],residuals:m.components.filter(c=>c.scope==="main").map(c=>({componentId:c.id,quantity:c.quantity}))},tot=R().totals(m,source);
   const sortie=root.EVSPlay.cameOut(w,battle.hex);let next;if(roster)next=C.draft(w,battle.id,{kind:"tabletop",scope:"main",event:{fieldPossession:field,fieldStatus:story,removals:[],reports:q.reports,residualReports:q.residualReports,withdrawals:[]}},refs);
   else if(played){const F=E.module("./battle_fates.cjs"),p=estimate?F.policy(estimate):null,session=C.tactical(m.config).M.replay(d.transcript),rest=p?new Set(F.forecast(m,session.state,p).excluded):null,V=E.module("./battle_scenario.cjs"),shared=V.fates(m,session.state,p??F.policy("medium")),own=new Map(shared.map(x=>[x.componentId,x])),heroes=new Set(m.components.filter(c=>c.kind==="hero").map(c=>c.id));
    next=C.draft(w,battle.id,{kind:"LB",event:{reports:p?m.components.filter(c=>c.scope==="main"&&rest.has(c.id)).map(c=>own.get(c.id)??{componentId:c.id,counts:{ready:c.quantity},evidence:"No loss entered"}):q.residualReports.map(x=>heroes.has(x.componentId)&&own.has(x.componentId)?own.get(x.componentId):x),withdrawals:[],...(p?{estimatePolicy:p,acceptEstimatedFates:true}:{}),...(won===null?{fieldAdjudication:{fieldPossession:field,reason:story}}:{})}},refs)}
   // A Lost Battles game on the owner's own table has no board transcript: its totals are recorded as explicit fates.
   else next=C.draft(w,battle.id,{kind:"cancel-scope",scope:"main",reason:story+". No board transcript; losses entered by the referee.",event:{reports:q.residualReports,...(field===null?{}:{fieldPossession:field})}},refs);
   const draft=()=>next.drafts.find(x=>x.id===battle.id).fates;
   next=C.draft(next,battle.id,{kind:"reserves",event:{reports:m.components.filter(c=>c.scope==="reserve").map(c=>({componentId:c.id,counts:{ready:c.quantity},evidence:"Did not fight"}))}},refs);next=C.draft(next,battle.id,{kind:"finalize"},refs);
   const rows=draft().rows,side=new Map(m.components.map(c=>[c.id,c])),sum=(i,k,domain)=>rows.reduce((n,r)=>n+(side.get(r.componentId).side===i&&side.get(r.componentId).domain===domain?r.counts[k]??0:0),0),log=rows.map(r=>{const c=side.get(r.componentId);return label[c.side]+", "+c.profile+": "+Object.entries(r.counts).filter(([,n])=>n).map(([k,n])=>count(n)+" "+k).join(", ")}).join("\n");
   // Prisoners go to the side that held the field; without one their custody stays open.
   const custody={},places={};for(const r of rows.filter(r=>r.counts.captured)){const c=side.get(r.componentId),captor=field===1-c.side?w.state.groups.find(g=>g.hex===battle.hex&&battle.groups.includes(g.id)&&rb.sides[field].includes(g.owner)):null;custody[c.id]=captor?.owner??"unknown";if(captor)places[c.id]="group:"+captor.id}
   const since=next.state.events.length;next=C.settle(next,ledger,refs,battle.id,custody,places,{beaten:fallBack});const rescued=root.EVSPlay.rescuedText(next,since);
   let back="";if(field!==null&&fallBack)try{const inside=root.EVSPlay.backInside(next,battle.hex,rb.sides[1-field],sortie);if(inside){back=[insideText(battle.hex,sortie.met),inside.relief.length?moved(next,inside.next):""].filter(Boolean).join(" ");next=inside.next}else{const ids=next.state.groups.filter(g=>g.hex===battle.hex&&ctx().S.present(next.state,g)&&rb.sides[1-field].includes(g.owner)).map(g=>g.id);if(ids.length){const r=root.EVSPlay.afterBattle(next,battle.hex,{groups:ids});back=moved(next,r.next);next=r.next}else back=label[1-field]+" has no army left here."}}catch(x){back=label[1-field]+" could not fall back: "+plain(x.message)+"."}
   const apart=separateAgain(next);next=apart.next;
   const rule=root.EVSLogistics?.recovery?.(next),loss=i=>{const t=[["dead","killed"],["wounded","wounded"],["captured","captured"],["missing","missing"]].map(([k,n])=>[sum(i,k,"personnel"),n]).filter(x=>x[0]).map(([n,k])=>count(n)+" "+k),away=sum(i,"regrouping","personnel");return label[i]+(t.length?" lost "+list(t)+" of ":" lost nobody of ")+people(tot[i].personnel??0)+"."+(away?" Another "+count(away)+" are scattered"+(rule?.auto?" and rejoin after "+people(rule.scattered,"full month","full months")+" with food.":"."):"")};
   const hurt=[["dead","killed"],["captured","captured"],["wounded","wounded"],["regrouping","driven off"]].map(([k,t])=>[rows.filter(r=>r.counts[k]&&side.get(r.componentId).kind==="hero").map(r=>nameOf(side.get(r.componentId)).replace(/\s*\(.*$/,"")),t]).filter(([a])=>a.length).map(([a,t])=>list(a)+(a.length>1?" were ":" was ")+t+".").join(" ");
   return {next,back,text:[field===null?"Nobody left the field at "+place(battle.hex)+".":label[field]+" held the field at "+place(battle.hex)+".",loss(0),loss(1),hurt,rescued,back,apart.text].filter(Boolean).join("\n"),log:"Battle "+battle.id+" recorded and settled once.\n"+log};
 }

 // ---- A Warhammer fight estimated instead of played ----
 // Everyone ready on both sides, set up at 1:1 in the game that suits the fight, without touching the campaign.
 let sizedUp=null;
 // Fights big enough for Lost Battles are only lined up when asked for (big), on the ground the campaign gives.
 function lineUp(world,hex,big=false){
  const P=root.EVSPlay,was={w,scenario,system,byHand,caught,fight,record,finished,onBoard,weather,firstMove,ground};let out=null;
  try{
   w=world;scenario=null;weather="dry";firstMove="";ground=true;caught=next=>{out=next};fight=record=onBoard=null;let b=P.brief(w,hex,{system:"SBG",muster:true,request:false});if(b.encounter?.id==="no-battle")return null;
   if(!b.encounter?.recorded){w=P.settleEncounter(w,hex,{override:{id:"pitched-battle"},reason:"Both armies fight with everyone they have"}).next;b=P.brief(w,hex,{system:"SBG",muster:true,request:false})}
   const picks=b.sides.flatMap(x=>x.groups.flatMap(g=>g.troops.map(t=>({side:x.side,lotId:t.lot,quantity:t.quantity})))),can=P.fieldable(w),walls=w.state.sites.some(d=>d.hex===hex&&d.fort>0),
    specials=b.sides.flatMap(x=>x.groups.flatMap(g=>[...g.heroes,...g.special].filter(t=>can.has(t.cohort)).map(t=>[x.side+"|"+t.cohort,can.get(t.cohort).kind==="ram"&&!walls?0:t.quantity]))),label=b.sides.map(x=>sideName(x.owners));
   const {rec}=suggested(hex,b,picks,specials.map(([k,n])=>[Number(k.split("|")[0]),n,w.state.roster.cohorts.find(c=>c.id===k.slice(2))?.kind]),true);if((rec==="LB")!==big)return null;
   system=rec;byHand=false;setup(hex,picks,true,true,b.rearguardSide??(b.restricted.length===1?b.restricted[0]:null),label,specials,0);if(!out)return null;
   const battle=out.state.engagements.filter(e=>e.status==="reserved"&&e.hex===hex).at(-1),d=out.drafts.find(x=>x.id===battle.id);if(big)return {next:out,battle,d,label};const lines=d.rosters.main.lines,tot=R().totals(d.fates.manifest,d.rosters.main);
   return {next:out,battle,d,label,system:d.fates.manifest.scopes.find(x=>x.id==="main").system,points:[0,1].map(i=>Math.round(lines.filter(l=>l.side===i).reduce((n,l)=>n+(l.points??0),0))),people:[0,1].map(i=>tot[i].personnel??0),tot};
  }finally{({w,scenario,system,byHand,caught,fight,record,finished,onBoard,weather,firstMove,ground}=was)}
 }
 function forces(hex){if(sizedUp?.w!==w||sizedUp.hex!==hex){let x=null;try{x=lineUp(w,hex)}catch{}sizedUp={w,hex,x}}return sizedUp.x}
 // Gameplay judgement, not history: a side's chance of winning goes by the square of its points against the enemy's, drawn
 // with the campaign's dice. The loser fares like a routed unit and the winner like a spent one in the middling loss
 // table of the Lost Battles desk; a winner that far outweighs the enemy loses less in proportion.
 function estimate(world,hex){
  const x=sizedUp?.w===world&&sizedUp.hex===hex&&sizedUp.x||lineUp(world,hex);if(!x)throw Error("This fight cannot be estimated. Play it, or send one side back.");
  const might=x.points.every(n=>n>0)?x.points:x.people,seed=(world.state.turn*7919+world.state.events.length*104729+Math.imul(world.state.dice??0,2654435761))>>>0,roll=draw(seed),
   chance=might[0]**2/(might[0]**2+might[1]**2||1),field=roll<chance?0:1,rates=E.module("./battle_fates.cjs").policy("medium").rates,size=Math.min(1,might[1-field]/might[field]);
  const totals=[0,1].map(i=>{const y=i===field?rates.spent:rates.routed,k=i===field?size:1,n=(q,p)=>Math.round((q??0)*p*k),o={};if(x.tot[i].personnel)for(const s of ["dead","wounded","missing"])o[s]=n(x.tot[i].personnel,y[s]);if(x.tot[i].creature)o.creaturesDead=n(x.tot[i].creature,y.dead);return o}),was=w;
  try{
   w=x.next;const m=x.d.fates.manifest,story=GAMES[x.system]+" fight, estimated and not played: "+x.label[field]+" held the field",q=R().quick(m,x.d.rosters.main,{sides:totals,survivors:[0,1].map(i=>i===field?"ready":"regrouping"),evidence:story});
   const r=book(x.battle,x.d,{field,story,q,fallBack:true}),where=place(hex);
   return {next:r.next,field,back:r.back,title:"Estimated: victory for "+x.label[field],log:r.log,
    text:"A Warhammer fight at "+where+" ("+GAMES[x.system]+") was estimated, not played: "+x.label.map((n,i)=>n+" with "+people(x.people[i],"model","models")+" and "+count(x.points[i])+" points").join(" against ")+".\n"+r.text};
  }finally{w=was}
 }
 // When neither army breaks, the side with more counters left holds the field (gameplay judgement), so that the two do
 // not stand there for the player to part.
 const stronger=state=>{const left=[0,1].map(i=>E.module("./native_core.cjs").breakWeight(state.units.filter(u=>u.side===i)));return left[1]>left[0]?1:0};
 // A Lost Battles game the computer plays for both sides, with medium losses.
 function simulate(world,hex){
  const x=lineUp(world,hex,true);if(!x)return null;const was=w;
  try{
   const {C,refs}=ctx(),m=x.d.fates.manifest,{M,A,Q}=C.tactical(m.config),game=M.create(m.config);Q.auto(game,{aiSides:[0,1],die:A.dice((world.state.turn*7919+world.state.events.length*104729+Math.imul(world.state.dice??0,2654435761))>>>0),human:()=>null});
   w=C.draft(x.next,x.battle.id,{kind:"transcript",document:M.exportSession(game)},refs);const played=M.view(game),won=played.fieldLoser===null?null:1-played.fieldLoser,field=won??stronger(game.state);
   const story="Lost Battles, played by the computer: "+x.label[field]+" held the field",r=book(x.battle,w.drafts.find(y=>y.id===x.battle.id),{field,story,q:null,estimate:"medium",played,won,fallBack:true});
   return {next:r.next,field,back:r.back,big:true,title:"Victory for "+x.label[field],log:r.log,text:"The computer fought a Lost Battles game at "+place(hex)+", "+x.label.join(" against ")+"."+(won===null?" Neither army broke.":"")+"\n"+r.text};
  }finally{w=was}
 }
 const draw=seed=>{let t=(seed+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
 // Defenders of a fortress whom the player leads choose for themselves whether to shut the gates. Those who give their own orders have
 // shut them already if they meant to.
 const holdout=(world,hex)=>{const P=root.EVSPlay,x=P.gates(world,hex),on=root.EVSSuggest?.handed(world)??[];return !!x&&!P.sallying(world,hex)&&!x.inside.every(g=>on.includes(g.owner))};
 // A fight between sides nobody plays, met while the campaign runs on. Null when it needs the player after all: a siege, a third side, or armies still facing each other after a battle.
 // Small ones are estimated and big ones fought by the computer in Lost Battles. Without estimates, only a meeting with a side that has nobody fit to fight is settled: there is nothing to play.
 function unattended(world,hex,estimates=true){
  const P=root.EVSPlay,c=P.contacts(world).find(c=>c.hex===hex);if(!c||P.siegeStatus(world,hex)&&!P.storming(world,hex)||holdout(world,hex)||P.settledAt(world,c))return null;
  const was=w;try{w=world;if(lastSkirmish(c))return null;const e=P.encounter(world,hex);if(e.mixed.length)return null;
   const b=P.brief(world,hex,{system:"SBG",muster:true,request:false}),weak=unfit(b);
   if(weak!==null){const r=P.settleEncounter(world,hex,{override:{id:"no-battle"},reason:"Nobody fit to fight",back:weak});return P.contacts(r.next).some(c=>c.hex===hex)?null:{next:r.next,text:"The armies at "+place(hex)+" met, but "+sideName(b.sides.find(x=>x.side===weak).owners)+" had nobody fit to fight. "+moved(world,r.next),plain:true,caught:b.sides.find(x=>x.side===weak).owners}}
   if(!estimates)return null;
   if(e.classification?.id==="no-battle"&&!P.brief(world,hex,{system:"SBG",request:false}).encounter?.recorded){
    const r=P.settleEncounter(world,hex);return P.contacts(r.next).some(c=>c.hex===hex)?null:{next:r.next,text:"The armies at "+place(hex)+" met but did not fight. "+moved(world,r.next)}}
   const r=simulate(world,hex)??estimate(world,hex);return P.waiting(r.next).some(c=>c.hex===hex)?null:r}catch{return null}finally{w=was}
 }
 function render(host,workspace,{battles,activeId,contacts,location}){
  w=workspace;const box=put(host,"div");box.className="battle-guide";top=box;
  if(battles.length){const b=battles.find(x=>x.id===activeId)??battles[0],d=w.drafts.find(x=>x.id===b.id);
   if(battles.length>1){const s=select(box,"Battle",battles.map(x=>[x.id,place(x.hex)]),b.id);s.addEventListener("change",()=>{hooks.open(s.value);hooks.rerender()})}
   if(d)result(box,b,d);else btn(box,"Start this battle",()=>commit(ctx().C.startDraft(w,b.id),"Battle started."));return}
  if(contacts.length)return prepare(box,contacts,location);
  put(box,"p","No armies are facing each other. March an army into an enemy army and the battle opens here.");
 }
 return {render,estimate,unattended};
}
root.EVSBattleGuide=Object.freeze({create});
})(globalThis);
