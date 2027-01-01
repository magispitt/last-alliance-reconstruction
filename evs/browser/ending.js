/* EVS endings: the game notices when the war between Sauron and the west has run its course, tells it once beside
   canon, and play goes on. There are no goals or scores, and nothing here changes how anyone moves or fights.
   Everything is read from the campaign and its journal, so older saves work too; only which endings have been shown
   is kept, with the campaign's plans (campaign_command.js). */
(function(root){
"use strict";
const W=root.EVSWars,Ch=root.EVSChronicle,S=()=>root.EVS.context().S;
// The sides, canon's years and the wording belong to the campaign's starting point (lb/starts.cjs). Null where it has none.
const plot=s=>root.EVS.module("./starts.cjs").of(s)?.ending??null;
// Gameplay parameters: how many whole months each state must last. In test
// wars Sauron often came back more than a year after a defeat, so while he still has most of his soldiers it takes longer.
const UNBROKEN=60,LASTS=Object.freeze({"driven-out":24,prevails:6,peace:6,"tower-falls":6,"kingdoms-fall":6,"dies-down":36});
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),opening=s=>s.genesis.sites??[];
// Who fights for Sauron: Mordor and its present allies.
function camp(s){const SAURON=plot(s).enemy;return new Set([SAURON,...s.relations.filter(r=>r.kind==="allied"&&[r.a,r.b].includes(SAURON)).map(r=>r.a===SAURON?r.b:r.a)])}
const present=(s,f)=>s.groups.some(g=>g.owner===f&&S().present(s,g)),townless=(s,f)=>!s.sites.some(d=>d.owner===f&&d.production>0);
// Broken: Sauron has lost more soldiers for good than he has left under arms.
const LOST=["dead","captured","missing","disabled"],ARMS=["ready","wounded","regrouping","committed"];
function broken(s){
 const SAURON=plot(s).enemy,men=new Set(s.roster.cohorts.filter(c=>c.domain==="personnel").map(c=>c.id)),count=ks=>sum(s.roster.lots.filter(l=>l.owner===SAURON&&men.has(l.cohortId)&&ks.includes(l.status)),l=>l.quantity);return count(LOST)>count(ARMS);
}
// While one of his armies has orders to go there, he has not given up.
function coming(w){
 const s=w.state,WEST=plot(s).west,side=camp(s),land=new Map((s.genesis.hexes??s.hexes).map(h=>[h.id,h.owner])),at=new Map(s.groups.map(g=>[g.id,g.hex])),natives=new Set(opening(s).filter(d=>WEST.has(land.get(d.hex))).map(d=>d.owner));
 return (w.command?.operations??[]).some(o=>!o.paused&&o.target&&o.members.some(m=>side.has(m.owner)&&!natives.has(m.owner))&&WEST.has(land.get(o.target.type==="group"?at.get(o.target.id):o.target.id)));
}
// Since when Sauron has had no army and no town in Eriador, after an invasion that came to blows there. Null while he has.
function drivenOut(s){
 const {enemy:SAURON,gate:GATE,west:WEST}=plot(s),side=camp(s),land=new Map((s.genesis.hexes??s.hexes).map(h=>[h.id,h.owner])),west=hex=>WEST.has(land.get(hex)),eriador=hex=>west(hex)&&land.get(hex)!==GATE,first=new Map(opening(s).map(d=>[d.id,d.owner]));
 const taken=d=>d.production>0&&west(d.hex)&&side.has(d.owner)&&first.get(d.id)!==d.owner;
 if(!s.relations.some(r=>r.kind==="hostile"&&(r.a===SAURON&&WEST.has(r.b)||r.b===SAURON&&WEST.has(r.a))))return null;
 // Allies who live in Eriador are at home there; armies sent into it are not.
 const natives=new Set(opening(s).filter(d=>west(d.hex)).map(d=>d.owner)),sent=f=>side.has(f)&&!natives.has(f);
 if(s.sites.some(taken)||s.groups.some(g=>(sent(g.owner)||g.command===SAURON&&!natives.has(g.owner))&&west(g.hex)&&S().present(s,g)))return null;
 const realm=W.armyRealm(s),site=new Map(s.sites.map(d=>[d.id,d])),fights=W.battles(s).filter(x=>eriador(x.hex)&&x.sides.flat().some(sent)&&x.sides.flat().some(f=>WEST.has(f)));
 const held=W.captures(s).filter(c=>west(c.hex)&&site.get(c.site).production>0),won=held.filter(c=>eriador(c.hex)&&side.has(c.holder)&&first.get(c.site)!==c.holder);if(!fights.length&&!won.length)return null;
 // The last month with a battle there, a town of his there, or an army of his on that land.
 let last=Math.max(0,...fights.map(x=>x.turn),...held.filter(c=>side.has(c.from)||side.has(c.holder)).map(c=>c.turn));
 const at=new Map(),seen=new Map(),fought=new Map(s.engagements.map(x=>[x.id,x.groups])),alive=new Set(s.groups.filter(g=>S().present(s,g)).map(g=>g.id));
 s.events.forEach((e,i)=>{for(const g of [e.group,e.into,...(e.kind==="settle"?fought.get(e.battleId)??[]:[])])if(g)seen.set(g,i)});
 s.events.forEach((e,i)=>{const mine=e.group&&sent(realm(e.group));
  if(mine&&["march","retreat","scatter"].includes(e.kind)){const way=e.kind==="march"?e.traversed??[]:[e.to];if(way.length){if(at.has(e.group)||way.some(west))last=Math.max(last,e.turn);if(west(way.at(-1)))at.set(e.group,1);else at.delete(e.group)}}
  if(e.kind==="split"&&at.has(e.group))at.set(e.newGroup,1);
  if(e.kind==="merge"||e.kind==="capitulate")at.delete(e.group);
  // An army destroyed there was there until the last thing recorded of it.
  if(e.kind==="end-month"){for(const g of at.keys())if(!alive.has(g)&&(seen.get(g)??-1)<i)at.delete(g);if(at.size)last=Math.max(last,e.turn)}});
 return last+1;
}
// Since when Lindon and Eregion have held no town, with Sauron's side in Lindon.
function prevails(s){
 const ELVES=plot(s).elves,first=opening(s).filter(d=>d.production>0),side=camp(s),now=new Map(s.sites.map(d=>[d.id,d.owner]));
 if(!first.some(d=>d.owner===ELVES[0]&&side.has(now.get(d.id)))||ELVES.some(f=>!townless(s,f)))return null;
 const owner=new Map(first.map(d=>[d.id,d.owner]));let since=0,fallen=false;
 for(const c of W.captures(s)){if(!owner.has(c.site))continue;owner.set(c.site,c.holder);const gone=![...owner.values()].some(f=>ELVES.includes(f));if(gone&&!fallen)since=c.turn;fallen=gone}
 return fallen?since:null;
}
// Since when Sauron has been at war with none of the western peoples who can still fight, after a war with them.
function peace(s){
 const {enemy:SAURON,elves:ELVES,west:WEST}=plot(s);if(ELVES.every(f=>townless(s,f)))return null;const other=r=>r.a===SAURON?r.b:r.b===SAURON?r.a:null;
 if(s.relations.some(r=>{const f=other(r);return r.kind==="hostile"&&WEST.has(f)&&(s.genesis.releaseTurn?.[f]??0)<=s.turn&&(!townless(s,f)||present(s,f))}))return null;
 const made=W.relations(s).filter(r=>r.from==="hostile"&&WEST.has(other(r)));return made.length?made.at(-1).turn:null;
}
// The war of the Last Alliance ends by three other rules (owner 2026-12-26).
// Since when a settlement of the opening has been out of the hands of a side, or null while the side holds it.
function lostSince(s,id,side){const d=s.sites.find(d=>d.id===id);if(!d||side.has(d.owner))return null;const c=W.captures(s).filter(c=>c.site===id&&side.has(c.from)&&!side.has(c.holder));return c.length?c.at(-1).turn:0}
// Since when Sauron has lost the Dark Tower, while he has fewer soldiers under arms in all of Mordor's armies than his
// enemies have in his land: no army of his can take it back.
function towerFalls(s){
 const {enemy:SAURON,tower}=plot(s),since=lostSince(s,tower,camp(s));if(since===null)return null;
 const men=new Set(s.roster.cohorts.filter(c=>c.domain==="personnel").map(c=>c.id)),land=new Map((s.genesis.hexes??s.hexes).map(h=>[h.id,h.owner])),foes=new Set(s.relations.filter(r=>r.kind==="hostile"&&[r.a,r.b].includes(SAURON)).map(r=>r.a===SAURON?r.b:r.a));
 const there=new Set([...s.groups.filter(g=>foes.has(g.owner)&&land.get(g.hex)===SAURON).map(g=>"group:"+g.id),...s.sites.filter(d=>foes.has(d.owner)&&land.get(d.hex)===SAURON).map(d=>"site:"+d.id)]);
 const count=f=>sum(s.roster.lots.filter(l=>men.has(l.cohortId)&&ARMS.includes(l.status)&&f(l)),l=>l.quantity),his=count(l=>l.owner===SAURON);return !his||his<count(l=>foes.has(l.owner)&&there.has(l.place))?since:null;
}
// Since when the two kingdoms have held no town, some of them Sauron's side's, while no Elves stand or hold a town outside
// the lands Elves held at the opening.
function kingdomsFall(s){
 const {kingdoms,elves}=plot(s),side=camp(s),land=new Map((s.genesis.hexes??s.hexes).map(h=>[h.id,h.owner])),first=new Map(opening(s).filter(d=>d.production>0&&kingdoms.includes(d.owner)).map(d=>[d.id,d.owner]));
 if(!kingdoms.every(f=>townless(s,f))||!s.sites.some(d=>first.has(d.id)&&side.has(d.owner)))return null;
 const abroad=x=>elves.includes(x.owner)&&!elves.includes(land.get(x.hex));if(s.groups.some(g=>abroad(g)&&S().present(s,g))||s.sites.some(d=>d.production>0&&abroad(d)))return null;
 return Math.max(0,...W.captures(s).filter(c=>kingdoms.includes(c.from)&&s.sites.find(d=>d.id===c.site).production>0).map(c=>c.turn));
}
// Since when Sauron's side and the west have fought no battle, taken nothing from each other and besieged nothing, after
// a war between them and with both still holding towns.
function diesDown(s){
 const {enemy:SAURON,west:WEST}=plot(s),side=camp(s),west=f=>WEST.has(f)&&!side.has(f),between=(a,b)=>a.some(f=>side.has(f))&&b.some(west)||a.some(west)&&b.some(f=>side.has(f)),owner=new Map(s.sites.map(d=>[d.id,d.owner]));
 if(townless(s,SAURON)||![...WEST].some(f=>west(f)&&!townless(s,f))||s.sieges.some(z=>z.status==="active"&&between([z.attacker],[owner.get(z.site)])))return null;
 const last=[...W.battles(s).filter(b=>between(b.sides[0],b.sides[1])),...W.captures(s).filter(c=>between([c.from],[c.by]))].map(x=>x.turn);return last.length?Math.max(...last):null;
}
const FIND=[["prevails",prevails],["peace",peace],["driven-out",drivenOut],["tower-falls",towerFalls],["kingdoms-fall",kingdomsFall],["dies-down",diesDown]];
const shown=w=>w?.command?.endings??[];
// The ending that has now come about and has not been shown yet: {kind, turn, since}, or null.
function due(w){
 const s=w?.state,p=s&&plot(s);if(!p||s.phase!=="orders"||!s.factions.includes(p.enemy)||s.turn<Math.min(...Object.keys(p.kinds).map(k=>LASTS[k])))return null;const told=new Set(shown(w).map(x=>x.kind));
 for(const [kind,find] of FIND){if(!p.kinds[kind]||told.has(kind))continue;const since=find(s);if(since!==null&&s.turn-since>=(kind==="driven-out"&&!broken(s)?UNBROKEN:LASTS[kind])&&!(kind==="driven-out"&&coming(w)))return {kind,turn:s.turn,since}}
 return null;
}
const mark=(w,x)=>root.EVSCommand.addEnding(w,x);
const year=(s,turn)=>{const c=s.genesis.calendarStart??{year:1693,month:3};return c.year+Math.floor((c.month-1+turn)/12)};
function lead(s,x,names){
 const {kinds,canonEnd}=plot(s),k=kinds[x.kind],gap=year(s,x.since)-canonEnd;
 return [k.now(names.date(x.kind==="driven-out"?Math.max(0,x.since-1):x.since)),k.canon(gap?W.plural(Math.abs(gap),"year")+(gap>0?" earlier":" later"):"")];
}
const LATER=12; // years after canon's war that the table has room for
// Each year in at most three sentences: a landing, war or peace in the west, the richest conquest, the heaviest battle.
function years(s,x,names){
 const {enemy:SAURON,west:WEST,canon:CANON,words,tower}=plot(s),main=i=>i.who?.some(f=>f===SAURON||WEST.has(f)),by=new Map();
 for(const [turn,xs] of Ch.items(s,names))if(turn<x.turn)for(const i of xs)if(i.kind&&main(i)){const y=year(s,turn);by.set(y,[...(by.get(y)??[]),{...i,turn}])}
 const end=year(s,x.turn),rows=[];
 for(const y of new Set([...by.keys(),...Object.keys(CANON).map(Number)])){const xs=by.get(y)??[],best=k=>xs.filter(i=>i.kind===k).sort((a,b)=>(b.weight??0)-(a.weight??0))[0];
  // The fall that ended the war is told whatever else was taken that year.
  const fall=x.kind==="tower-falls"&&xs.find(i=>i.turn===x.since&&i.sites?.includes(tower)),told=[fall?null:best("landing"),best("relation"),fall||best("capture"),best("battle")].filter(Boolean).slice(0,3).sort((a,b)=>a.turn-b.turn||a.step-b.step),more=sum(xs.filter(i=>i.kind==="battle"&&!told.includes(i)),()=>1);
  const text=told.map(i=>i.text).join(" ")+(more?(told.length?" ":"")+"There "+(more===1?"was ":"were ")+W.plural(more,told.some(i=>i.kind==="battle")?"other battle":"battle")+".":"");
  rows.push({year:y,here:text||(y>end?"":"A quiet year in "+words.west+"."),canon:CANON[y]??"",weight:sum(xs,i=>i.kind==="battle"?i.weight:0)+(best("capture")||best("landing")||best("relation")?1e6:0)})}
 const later=rows.filter(r=>!r.canon),keep=new Set(later.slice().sort((a,b)=>b.weight-a.weight||a.year-b.year).slice(0,LATER));
 return {rows:rows.filter(r=>r.canon||keep.has(r)).sort((a,b)=>a.year-b.year).map(({weight,...r})=>r),left:later.length-keep.size};
}
// The cost of the war in the west: battles and soldiers lost by each side, towns in other hands, named heroes lost.
function reckoning(s,x,names){
 const {enemy:SAURON,west:WEST,words}=plot(s),side=camp(s),out=[],fights=W.battles(s).filter(b=>b.turn<x.turn&&b.sides.some(fs=>fs.some(f=>side.has(f)))&&b.sides.some(fs=>fs.some(f=>WEST.has(f)&&!side.has(f))));let evil=0,good=0;
 for(const b of fights)b.sides.forEach((fs,i)=>{if(fs.some(f=>side.has(f)))evil+=b.lost[i];else good+=b.lost[i]});
 if(fights.length)out.push(["Battles",W.plural(fights.length,"battle")+" between "+words.enemy+" and "+words.west+". "+words.enemy+"'s side lost "+W.plural(evil,"soldier")+" and "+words.west+" "+W.plural(good,"soldier")+"."]);
 const worth=new Map(opening(s).filter(d=>d.production>0).map(d=>[d.id,d])),hold=new Map();for(const c of W.captures(s))if(c.turn<x.turn&&worth.has(c.site))hold.set(c.site,c.holder);
 const moved=[...hold].map(([id,f])=>({d:worth.get(id),f})).filter(y=>y.f!==y.d.owner&&[y.f,y.d.owner].some(f=>f===SAURON||WEST.has(f))),to=new Map();for(const y of moved){const k=JSON.stringify([y.f,y.d.owner]);to.set(k,[...(to.get(k)??[]),y.d])}
 out.push(["Towns",to.size?[...to].map(([k,ds])=>{const [f,o]=JSON.parse(k);const of=names.realm(o);return names.realm(f)+root.EVSMapModel.verb(f," holds "," hold ")+(ds.length>4?W.plural(ds.length,"town"):W.list(ds.map(d=>names.place(d.hex))))+", once "+of+(/s$/.test(of)?"'.":"'s.")}).join(" "):"No town in "+words.west+" is in new hands."]);
 const hero=new Map(s.roster.cohorts.filter(c=>c.kind==="hero"&&/^named:/.test(c.profile??"")).map(c=>[c.id,c.label.replace(/ \(.*\)$/,"")])),day=new Map(s.roster.events.map(e=>[e.id,e.day])),lost={dead:[],captured:[],missing:[]};
 for(const l of s.roster.lots)if(l.quantity>0&&lost[l.status]&&hero.has(l.cohortId)&&day.has(l.origin)&&day.get(l.origin)<x.turn*s.rules.monthDays)lost[l.status].push(hero.get(l.cohortId)+" ("+year(s,Math.floor(day.get(l.origin)/s.rules.monthDays))+")");
 const say=[["dead","Slain"],["captured","Taken prisoner"],["missing","Missing"]].filter(([k])=>lost[k].length).map(([k,label])=>label+": "+W.list([...new Set(lost[k])])+".");out.push(["Heroes",say.join(" ")||"No named hero was lost."]);
 return out;
}
const GOES_ON="Nothing else has changed. You can carry on playing for as long as you like.";
const title=(s,kind)=>plot(s)?.kinds[kind]?.title??"How the war ended";
function tell(s,x,names){const [now,canon]=lead(s,x,names);return {title:title(s,x.kind),date:names.date(x.turn),now,canon,...years(s,x,names),source:plot(s).source,reckoning:reckoning(s,x,names)}}
const HEAD=["Year","This war","In canon"],left=c=>c.left?W.plural(c.left,"quieter year")+" left out; the full chronicle has every month.":"";
function page(c){
 const e=Ch.esc,p=x=>x?"<p>"+e(x)+"</p>":"";
 return "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><title>"+e(c.title)+"</title><style>body{font:16px/1.5 Georgia,serif;max-width:50em;margin:2em auto;padding:0 1em;color:#111}h1{font-size:1.5em}table{border-collapse:collapse;margin:1em 0}th,td{text-align:left;vertical-align:top;padding:.4em .8em .4em 0;border-top:1px solid #bbb}tr{break-inside:avoid}p{margin:.4em 0}</style><h1>"+e(c.title)+"</h1><p>"+e(c.date)+"</p>"+p(c.now)+p(c.canon)+"<table><tr>"+HEAD.map(h=>"<th>"+h+"</th>").join("")+"</tr>"+c.rows.map(r=>"<tr><td>"+r.year+"</td><td>"+e(r.here)+"</td><td>"+e(r.canon)+"</td></tr>").join("")+"</table>"+p(left(c))+c.reckoning.map(([h,t])=>"<p><b>"+e(h)+".</b> "+e(t)+"</p>").join("")+p(c.source)+"</html>\n";
}
function open(w,x,names){
 const c=tell(w.state,x,names);
 Ch.sheet({label:"How the war ended",file:"EVS-ending.html",page:()=>page(c),close:"Carry on",buttons:[["Full chronicle",()=>Ch.open(Ch.tell(w.state,names))]],fill:make=>{
  make("h2",c.title);make("p",c.date).className="subtle";make("p",c.now);make("p",c.canon);
  const table=make("table");table.className="ending-years";const row=(tag,xs)=>{const tr=make("tr","",table);for(const t of xs)make(tag,String(t),tr)};row("th",HEAD);for(const r of c.rows)row("td",[r.year,r.here,r.canon]);
  if(c.left)make("p",left(c)).className="subtle";for(const [h,t] of c.reckoning){make("h3",h);make("p",t)}
  make("p",GOES_ON).className="ending-on";make("p",c.source).className="subtle"}});
}
// For Continue: the run stops when an ending has come about.
const watcher=w=>{const told=shown(w);return cur=>{const x=due(cur);return x&&!told.some(y=>y.kind===x.kind)?{kind:"ending",text:"The war in "+plot(cur.state).words.west+" has run its course: "+title(cur.state,x.kind).replace(/^Peace/,"peace")+"."}:null}};
root.EVSEnding=Object.freeze({due,mark,shown,tell,page,open,watcher,title});
})(globalThis);
