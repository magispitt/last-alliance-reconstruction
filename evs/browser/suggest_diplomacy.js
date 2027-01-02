/* EVS suggested diplomacy: at most one proposal at a time for a faction the referee has handed over. A losing one asks
   for peace; a threatened one asks an ally to join the war, or a neighbour for an alliance; one too weak to attack by
   itself and a larger people of its own side find each other. These are the ordinary
   proposals with their ordinary odds, and nothing is asked until the referee approves. What a faction may use: its own
   and its allies' forces, its own reports, and what everyone knows (places, wars, alliances, past proposals). */
(function(root){
"use strict";
const E=root.EVS,C=root.EVSCommand,T=root.EVSDiplomacy,D=E.module("./diplomacy.cjs"),R=()=>E.module("./reconnaissance.cjs");
// Gameplay parameters of the adviser (not historical claims).
const POLICY=Object.freeze({
 monthLimit:3,        // proposals a month from all factions together
 restMonths:3,        // a faction waits this long after a proposal before the next
 againMonths:12,      // the same proposal is repeated after this long, or once more land is lost
 againPercent:75,     // ... but an ally who refused to join a war is asked again once this much of the chance is back
 skipMonths:6,        // a skipped proposal stays away for this long
 losing:1/3,          // share of its opening land or troops lost before a faction asks for peace
 threatHexes:8,       // a reported enemy this close to a settlement threatens it
 neighbourHexes:50,   // lands this close count as neighbours who may be asked
 sharedHexes:15,      // an enemy this close to the neighbour's lands threatens it too
 callHexes:100,       // a people too weak to attack by itself first turns to one whose lands are this close to the enemy, then to any
 callChance:1/4,      // ... and may ask it into that war with this chance of a yes
 minChance:1/3        // no proposal with a smaller chance of a yes, limited terms included
});
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),pct=x=>Math.round(x*100)+"%";
const camp=D.camp;
// Nobody is asked to fight a people of its own side.
const sided=(b,enemy)=>camp(b)!=="free"&&camp(b)===camp(enemy);
const released=(s,f)=>(s.genesis.releaseTurn?.[f]??0)<=s.turn;
const asked=(s,a)=>s.events.filter(e=>e.kind==="diplomacy"&&e.action==="negotiate"&&e.a===a);
function chance(s,a,b,request,circumstances){
 const m=T.calculate(s,a,b,request,circumstances,false,"dice",[],null).modifier;let yes=0,limited=0;
 for(let x=1;x<=6;x++)for(let y=1;y<=6;y++){const o=D.diceOutcome(x+y+m);if(o==="counteroffer")limited++;else if(!o.endsWith("refusal"))yes++}
 return {yes:yes/36,limited:limited/36};
}
// What the faction has lost since the opening: the share of its land's yield, and of its troops.
function losses(s,f){
 const home=s.genesis.sites.filter(d=>d.owner===f&&(d.production??0)>0),now=new Map(s.sites.map(d=>[d.id,d.owner])),gone=home.filter(d=>now.get(d.id)!==f),total=sum(home,d=>d.production);
 const people=new Set(s.roster.cohorts.filter(c=>c.faction===f&&c.domain==="personnel").map(c=>c.id)),lots=s.roster.lots.filter(l=>people.has(l.cohortId)),all=sum(lots,l=>l.quantity);
 return {gone,takers:gone.map(d=>({owner:now.get(d.id),yield:d.production})),land:total?sum(gone,d=>d.production)/total:0,troops:all?sum(lots.filter(l=>["dead","captured","missing","disabled"].includes(l.status)),l=>l.quantity)/all:0};
}
// foes: the faction's reports, one entry per enemy and place. guard(hex): own and allied ready troops beside it.
// tooHard(f,helper): the nearest enemy place of f that its side is too weak to take. unhurried(f): f has no war it could
// not easily win. outweighed(f): the same place where all its enemies together outweigh its side.
// Peoples are named as on the map, with the verb that goes with the name: "Northmen take", "Central Anduin takes".
const called=f=>root.EVSMapModel?.realm(f)??f,is=(f,one,many)=>called(f)+" "+(root.EVSMapModel?.verb(f,one,many)??one),its=f=>root.EVSMapModel?.verb(f,"its","their")??"its";
function build(w,faction,{foes,guard,tooHard=()=>null,outweighed=()=>null,aim=()=>null,unhurried=()=>false,soldiers=()=>0,names,rough=Math.round}){
 const s=w.state,near=C.distance,rel=(a,b)=>D.political(s,a,b),mine=asked(s,faction);
 if(!released(s,faction)||mine.some(e=>s.turn-e.turn<POLICY.restMonths))return []; // courting counts too: envoys take time
 // The state does not change here, so each people is judged once.
 const kept=f=>{const m=new Map();return (...x)=>{const k=x.join("|");if(!m.has(k))m.set(k,f(...x));return m.get(k)}};tooHard=kept(tooHard);outweighed=kept(outweighed);aim=kept(aim);unhurried=kept(unhurried);
 // The agreements are read from the whole history, so once is enough.
 let seen=null;const view=()=>seen??=D.view(s),yielded=(a,b)=>!!s.peaceTerms&&rel(a,b)!=="hostile"&&view().agreements.some(x=>x.status==="active"&&x.submission&&x.a===a&&x.b===b);
 const lands=f=>s.sites.filter(d=>d.owner===f&&(d.production??0)>0),own=lands(faction),lost=losses(s,faction),list=a=>a.length>3?a.slice(0,3).join(", ")+" and "+(a.length-3)+" more":a.join(", ").replace(/, ([^,]*)$/," and $1");
 // Who presses it: enemies holding its land, then reported enemies too strong for the troops beside a settlement.
 const press=new Map(),add=(owner,weight,text)=>{const p=press.get(owner)??{owner,weight:0,text:[]};p.weight+=weight;p.text.push(text);press.set(owner,p)};
 for(const owner of new Set(lost.takers.map(x=>x.owner)))if(rel(faction,owner)==="hostile"){const at=s.sites,held=lost.gone.filter(d=>at.find(x=>x.id===d.id).owner===owner);add(owner,1e9+sum(held,d=>d.production),is(owner,"holds","hold")+" "+list(held.map(d=>names.place(d.hex)))+".")}
 for(const f of foes){const d=own.filter(d=>near(d.hex,f.hex)<=POLICY.threatHexes).sort((a,b)=>near(a.hex,f.hex)-near(b.hex,f.hex))[0];if(d&&f.might>guard(d.hex))add(f.owner,f.might,"About "+rough(f.people).toLocaleString("en-US")+" "+called(f.owner)+" troops are reported near "+names.place(d.hex)+", stronger than the troops there to defend it.")}
 const foe=[...press.values()].sort((a,b)=>b.weight-a.weight||a.owner.localeCompare(b.owner))[0];
 const betrayed=b=>view().agreements.some(a=>a.status==="breached"&&[a.a,a.b].includes(faction)&&[a.a,a.b].includes(b))?["prior-betrayal"]:[];
 const offer=(request,b,opponent,circumstances,against=opponent,least=POLICY.minChance)=>{
  const last=mine.filter(e=>e.b===b&&e.request===request&&(e.opponent??null)===opponent).at(-1),more=last&&s.events.some(e=>e.kind==="capture-site"&&e.turn>=last.turn&&lost.gone.some(d=>d.id===e.site));
  const war=request==="join-war",left=war&&last?D.patience(s,faction,b,opponent):null;
  if(last&&!more&&(left?left.percent<POLICY.againPercent:s.turn-last.turn<POLICY.againMonths))return null;
  const c=chance(s,faction,b,request,circumstances);if(left){c.yes*=left.percent/100;c.limited*=left.percent/100}if(c.yes+c.limited<least)return null;
  return {kind:"talk",faction,request,b,opponent,circumstances,chance:c,left,changed:last?(more?is(faction,"has","have")+" lost more land since.":s.turn-last.turn+" months have passed since."):"",key:"talk:"+request+":"+(foe?.owner??against),foe:foe?.owner??against,ids:[],passage:[]};
 };
 const finish=x=>{const to=lands(x.b)[0]??s.sites.find(d=>d.owner===x.b);x.to=to?.hex;
  x.title={truce:x.submits?"Submit to "+called(x.b):"Ask "+called(x.b)+" for peace",alliance:"Ask "+called(x.b)+" for an alliance",supply:"Ask "+called(x.b)+" for food for its armies","join-war":"Ask "+called(x.b)+" to join the war against "+(x.opponent&&called(x.opponent))}[x.request];
  x.why+=" Odds: "+pct(x.chance.yes)+" yes, "+pct(x.chance.limited)+" yes on limited terms."+(x.left&&(x.left.cleared||x.left.recovers!==null)?" "+T.refused(s,x.left):"");
  try{order(s,x,[1,1])}catch{return []}return [x]};
 const gap=(a,b)=>{let m=Infinity;for(const x of a)for(const y of b)m=Math.min(m,near(x,y));return m};
 if(!foe){const asked=call();return asked.length?asked:court()}
 // 3. Not threatened: a people that can't take even the nearest enemy place, or whose enemies outweigh it, and one of
 // its own side with troops to spare find each other, at any distance (owner's decision, 2026-12-25). An ally is asked
 // into the war; a larger people on neither side offers its protection or is asked for an alliance, and later into it.
 function call(){
  const yields=f=>sum(lands(f),d=>d.production??0),both=!!s.allyTrials?.soldiers,all=both?[yields,soldiers].map(n=>[n,sum(s.factions,n)||1]):[[yields,1]],rows=[],goals=new Map(),need=f=>{if(!goals.has(f)){const hard=tooHard(f);goals.set(f,{hard,goal:hard??outweighed(f)})}return goals.get(f)};
  // A larger people: by the food of its lands. In the trial by the soldiers they raise too: more of either will do, and
  // of several the one with the largest shares of the world's food and soldiers together comes first.
  const larger=(a,b)=>all.some(([n])=>n(a)>n(b)),size=f=>sum(all,([n,whole])=>n(f)/whole);
  if(camp(faction)==="free"||!own.length)return [];
  // An ally is asked against whoever holds the place its side now aims for. One already called into the war is asked again
  // when that place belongs to somebody else, also where help is no longer badly needed: it said yes to this war.
  const joined=(a,b)=>view().agreements.some(x=>x.type==="join-war"&&x.status==="active"&&x.a===a&&x.b===b);
  const suits=(weak,strong)=>{
   const next=rel(weak,strong)==="allied"?aim(weak):null;if(next&&next.leader===weak&&rel(strong,next.owner)==="neutral"&&(need(weak).goal||joined(weak,strong))&&released(s,strong)&&camp(weak)===camp(strong)){const far=gap(lands(strong).map(d=>d.hex),[next.hex]);if(Number.isFinite(far))return {goal:next,hard:null,far,ally:true,again:joined(weak,strong)}}
   if(camp(weak)!==camp(strong)||!released(s,weak)||!released(s,strong)||rel(weak,strong)==="hostile")return null;
   const ally=rel(weak,strong)==="allied";if(!ally&&!larger(strong,weak))return null;
   const {hard,goal}=need(weak);if(!goal||rel(strong,goal.owner)!=="neutral"||hard&&!ally&&tooHard(weak,strong))return null;
   const far=gap(lands(strong).map(d=>d.hex),[goal.hex]);return Number.isFinite(far)?{goal,hard,far,ally}:null};
  // Allies first, then those near that war, then the largest.
  const helpers=weak=>s.factions.filter(x=>x!==weak&&unhurried(x)).map(x=>({x,fit:suits(weak,x)})).filter(h=>h.fit)
   .sort((a,b)=>b.fit.ally-a.fit.ally||(a.fit.far>POLICY.callHexes)-(b.fit.far>POLICY.callHexes)||size(b.x)-size(a.x)||a.x.localeCompare(b.x));
  const spare=unhurried(faction),asks=helpers(faction);
  // Distance is not held against an ally (owner's decision, 2026-12-23).
  for(const b of s.factions){if(b===faction)continue;
   const help=asks.find(h=>h.x===b)?.fit,give=!help&&spare&&rel(faction,b)==="neutral"&&helpers(b)[0]?.x===faction?suits(b,faction):null,fit=help??give;if(!fit)continue;const {goal,hard,far,ally,again}=fit;
   if(sided(b,goal.owner)||yielded(b,goal.owner))continue;
   const x=offer(ally?"join-war":"alliance",b,ally?goal.owner:null,["shared-interest",...(give?["credible-protection"]:far<=POLICY.sharedHexes||D.alarmed(s,b,goal.owner)?["shared-threat"]:ally?[]:["distant-war"]),...betrayed(b)].slice(0,3),goal.owner,POLICY.callChance);if(!x)continue;
   const trouble=f=>hard?is(f,"is","are")+" not strong enough to take "+names.place(goal.hex)+" from "+called(goal.owner)+" alone. ":"The enemies of "+called(f)+" can together raise more troops than "+its(f)+" side can easily beat. ";
   x.why=give?is(b,"is","are")+" on the same side and at war. "+trouble(b)+is(faction,"is larger and has","are larger and have")+" troops to spare. An ally can later join the war."
    :(again?is(b,"has","have")+" already joined this war. "+called(faction)+" now "+(its(faction)==="its"?"marches":"march")+" on "+names.place(goal.hex)+", which belongs to "+called(goal.owner)+", ":"")+(again?"and "+called(b)+" "+(its(b)==="its"?"is":"are")+" not at war with "+(its(goal.owner)==="its"?"it":"them")+" yet.":trouble(faction)+(ally?is(b,"is an ally","are allies")+" not yet in this war":is(b,"is larger, on the same side, and has","are larger, on the same side, and have")+" troops to spare")+"."+(ally?"":" An ally can later be asked to join the war."));
   if(help&&!ally)x.unless=b; // where that one follows its suggestions too, it makes the offer, with better odds
   rows.push({x,ally,far,rank:help?asks.findIndex(h=>h.x===b):0})}
  const score=c=>c.yes*2+c.limited;rows.sort((a,b)=>b.ally-a.ally||a.rank-b.rank||score(b.x.chance)-score(a.x.chance)||a.far-b.far||a.x.b.localeCompare(b.x.b));return rows.length?finish(rows[0].x):[]}
 // Whoever is at war courts the peoples in reach that take no side (owner 2026-12-26), the most valuable first: what the
 // land yields, more where an enemy could win or already draws food from it, and more the closer it lies to the war. Its
 // own side, and those of neither, are asked for an alliance. A people of the other side makes none, but may be asked by
 // Sauron's for food. In campaigns with the peace terms; it waits for whatever is more urgent.
 function court(){
  if(!s.peaceTerms||!own.length)return [];
  const side=camp(faction),mates=s.factions.filter(f=>f===faction||rel(faction,f)==="allied"),dark=mates.some(f=>D.profile(f).alignment==="Evil"),enemies=s.factions.filter(f=>rel(faction,f)==="hostile");if(!enemies.length&&!dark)return [];
  const war=[...enemies.flatMap(f=>lands(f).map(d=>d.hex)),...foes.filter(f=>enemies.includes(f.owner)).map(f=>f.hex)],from=s.sites.filter(d=>d.owner===faction||mates.includes(d.owner)&&(d.production??0)>0).map(d=>d.hex),yields=f=>sum(lands(f),d=>d.production),mine=yields(faction);
  const eats=(f,b)=>s.permissions.some(p=>p.actor===f&&p.owner===b&&p.supply),rows=[];
  for(const b of s.factions){if(b===faction||!released(s,b)||rel(faction,b)!=="neutral"||enemies.some(e=>rel(b,e)==="allied"||yielded(b,e))||mates.some(f=>rel(b,f)==="hostile"))continue;
   const at=lands(b).map(d=>d.hex);if(!at.length||gap(from,at)>POLICY.neighbourHexes)continue;
   const other=[side,camp(b)].sort().join()==="evil,good";if(other&&(!dark||eats(faction,b)))continue;
   const far=gap(at,war),common=enemies.some(e=>rel(b,e)==="hostile"),rivals=enemies.filter(e=>eats(e,b)||[camp(e),camp(b)].sort().join()!=="evil,good"&&gap(lands(e).map(d=>d.hex),at)<=POLICY.neighbourHexes);
   const near2=!other&&(far<=POLICY.sharedHexes||enemies.some(e=>D.alarmed(s,b,e))),why=[...(common||camp(b)===side?["shared-interest"]:[]),...(near2?["shared-threat"]:mine>yields(b)?["credible-protection"]:[]),...betrayed(b)].slice(0,3);
   const x=offer(other?"supply":"alliance",b,null,why,b);if(!x)continue;x.court=true;x.key="talk:court:"+b;x.foe=null;
   const fed=rivals.filter(e=>eats(e,b));
   x.why=(common?is(b,"is","are")+" also at war with "+called(enemies.find(e=>rel(b,e)==="hostile")):is(b,"takes","take")+" no side in the war of "+called(faction))+". "+(other?"If "+is(b,"feeds","feed")+" the armies of "+called(faction)+", there is no need to conquer "+(its(b)==="its"?"it":"them")+".":"An ally shares its food and can later be asked to join the war.")+(fed.length?" "+is(fed[0],"draws","draw")+" food from "+its(b)+" land today.":rivals.length?" "+called(rivals[0])+" could win "+(its(b)==="its"?"it":"them")+" over instead.":"");
   rows.push({x,far,worth:yields(b)*(rivals.length?2:1)*(x.chance.yes+x.chance.limited)/(1+Math.min(far,1e3)/POLICY.neighbourHexes)})}
  rows.sort((a,b)=>b.worth-a.worth||a.far-b.far||a.x.b.localeCompare(b.x.b));return rows.length?finish(rows[0].x):[]}
 // 1. Losing: peace, leaving the enemy what it has taken.
 const terms=D.terms(s,faction,foe.owner);
 if(terms&&Math.max(lost.land,lost.troops)>=POLICY.losing){
  const x=offer("truce",foe.owner,null,[...(lost.takers.some(t=>t.owner===foe.owner)?["fair-offer"]:[]),...betrayed(foe.owner)]);
  if(x){x.submits=terms==="submission";x.why=is(faction,"has","have")+" lost "+(lost.land>=lost.troops?pct(lost.land)+" of "+its(faction)+" land":pct(lost.troops)+" of "+its(faction)+" troops")+". "+foe.text[0]+(x.circumstances.includes("fair-offer")?" Peace would leave "+called(foe.owner)+" what "+(its(foe.owner)==="its"?"it has":"they have")+" taken.":"")+(x.submits?" In return "+is(faction,"lets","let")+" "+its(foe.owner)+" armies through and "+(its(faction)==="its"?"feeds":"feed")+" them.":"");return finish(x)}
 }
 // 2. Threatened: an ally not yet in this war, or else a neighbour on neither side.
 const spots=[...lands(foe.owner).map(d=>d.hex),...foes.filter(f=>f.owner===foe.owner).map(f=>f.hex)];
 const rows=[];
 for(const b of s.factions){
  if(b===faction||b===foe.owner||sided(b,foe.owner)||yielded(b,foe.owner)||!released(s,b)||rel(faction,b)==="hostile"||rel(b,foe.owner)==="allied")continue;
  const at=lands(b).map(d=>d.hex);if(!at.length||[camp(faction),camp(b)].sort().join()==="evil,good")continue;
  const far=gap(own.length?own.map(d=>d.hex):lost.gone.map(d=>d.hex),at),ally=rel(faction,b)==="allied",fighting=rel(b,foe.owner)==="hostile",alarm=D.alarmed(s,b,foe.owner);if(ally&&fighting||!ally&&far>POLICY.neighbourHexes&&!alarm)continue;
  const close=gap(at,spots)<=POLICY.sharedHexes,why=[...(fighting?["shared-interest"]:[]),...(close||fighting||alarm?["shared-threat"]:ally?[]:["distant-war"]),...(ally&&close?["local-risk"]:[]),...betrayed(b)].slice(0,3);
  const x=offer(ally?"join-war":"alliance",b,ally?foe.owner:null,why);if(!x)continue;
  x.why=foe.text[0]+" "+(ally?is(b,"is an ally","are allies")+" not yet in this war":fighting?is(b,"is","are")+" also at war with "+called(foe.owner):is(b,"takes","take")+" neither side")+(close&&!fighting?", and "+is(foe.owner,"is","are")+" close to "+its(b)+" lands too":alarm&&!fighting?", and the fall of a town of its side alarms "+called(b):!fighting&&!close&&!ally?", but the war is far from "+its(b)+" lands":"")+".";rows.push({x,far,ally});
 }
 const score=c=>c.yes*2+c.limited;rows.sort((a,b)=>b.ally-a.ally||score(b.x.chance)-score(a.x.chance)||a.far-b.far||a.x.b.localeCompare(b.x.b));
 return rows.length?finish(rows[0].x):court();
}
// answer: what the player decides for the side asked, instead of the dice.
function order(s,x,dice,answer=null,roll=1){
 const e={kind:"diplomacy",action:"negotiate",reason:"Suggested diplomacy",evidence:"Referee approved "+x.faction+"'s suggested proposal to "+x.b+(answer?" (its player answered)":" (2D6)"),a:x.faction,b:x.b,request:x.request,opponent:x.opponent,coercion:false,circumstances:x.circumstances,method:answer?"direct":"dice",dice:answer?null:dice,direct:answer,acceptCounteroffer:true,terms:T.label(x.request)+(x.opponent?" against "+x.opponent:""),level:0,expires:null,changedCircumstance:x.changed};
 if(x.request==="join-war"){const p=D.patience(s,x.faction,x.b,x.opponent);e.again={percent:p.percent,threat:p.threat,roll:answer||p.percent===100?null:roll}}
 if(!answer&&D.diceOutcome(dice[0]+dice[1]+T.calculate(s,x.faction,x.b,x.request,x.circumstances,false,"dice",dice,null).modifier)==="counteroffer")e.terms+=", on limited terms";
 return {...e,result:D.preview(s,e)};
}
// The dice belong to the position: cancelling the preview and approving again gives the same answer.
const rolls=new WeakMap(),die=()=>1+Math.floor(Math.random()*6);
function ask(w,x,answer=null){
 const m=rolls.get(w.state)??new Map(),k=JSON.stringify([x.faction,x.b,x.request,x.opponent]);rolls.set(w.state,m);if(!m.has(k))m.set(k,{dice:[die(),die()]});const luck=m.get(k);
 if(x.request==="join-war"&&!luck.roll&&D.patience(w.state,x.faction,x.b,x.opponent).percent<100)luck.roll=1+Math.floor(Math.random()*100); // only an ally who refused before
 let cur=w;for(const a of T.leftovers(w.state,x.faction,x.b,x.request)){const e={kind:"diplomacy",action:"end",agreement:a.id,breach:false,reason:"Suggested diplomacy: end",evidence:"Referee: superseded by a new proposal"};e.result=D.preview(cur.state,e);cur=E.order(cur,e)}
 const e=order(cur.state,x,luck.dice,answer,luck.roll),sign=e.result.modifier;cur=E.order(cur,e);
 // Peace leaves armies where they stand, and they need leave to cross what is no longer enemy land.
 let stay="";if(x.request==="truce"&&e.result.agreement){const land=new Map(w.state.hexes.map(h=>[h.id,h.owner])),left=[[x.faction,x.b],[x.b,x.faction]].map(([a,b])=>[a,b,w.state.groups.filter(g=>g.owner===a&&land.get(g.hex)===b).length]).filter(r=>r[2]);
  stay=left.map(([a,b,n])=>" "+n+" of "+a+"'s armies "+(n===1?"stands":"stand")+" on "+b+"'s land and "+(n===1?"needs":"need")+" passage to leave.").join("")}
 return {next:cur,event:e,text:answer?x.title+": "+x.b+(answer==="agreement"?" says yes. ":" says no. ")+T.describe(e)+stay:x.title+": rolled "+e.dice.join(" + ")+(sign?(sign>0?" + ":" − ")+Math.abs(sign):"")+" = "+e.result.total+(e.result.outcome==="counteroffer"?", a yes on limited terms":"")+(e.again?.roll?"; asked again: "+e.again.roll+" of 100, at most "+e.again.percent+" for a yes":"")+". "+T.describe(e)+stay};
}
// Few at a time: what is left of the month's allowance for all factions together.
const room=w=>Math.max(0,POLICY.monthLimit-w.state.events.filter(e=>e.kind==="diplomacy"&&e.action==="negotiate"&&e.turn===w.state.turn&&e.reason==="Suggested diplomacy").length);
root.EVSEnvoys=Object.freeze({POLICY,build,ask,room,losses,chance});
})(globalThis);
