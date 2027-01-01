/* EVS campaign chronicle: the campaign told month by month, from what the save records and nothing else. It gives no
   motives and adds no events. Months with nothing to tell are left out. */
(function(root){
"use strict";
const W=root.EVSWars,ROOM=210,NAMED=3;
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),count=n=>Number(n).toLocaleString("en-CA"),{list,plural}=W;
// Pairs told together under the realm that appears in most of them: "Mordor with Lindon, Eregion and Khazad-dûm".
function gather(pairs){
 let left=pairs.slice();const out=[];
 while(left.length){const n=new Map();for(const p of left)for(const f of p)n.set(f,(n.get(f)??0)+1);
  const top=[...n].reduce((a,b)=>b[1]>a[1]?b:a)[0],mine=left.filter(p=>p.includes(top));out.push([top,[...new Set(mine.map(p=>p[0]===top?p[1]:p[0]))]]);left=left.filter(p=>!p.includes(top))}
 return out;
}
const RELATION=[
 [r=>r.to==="hostile",(a,bs)=>"War began between "+a+" and "+bs+".","war begun","wars begun"],
 [r=>r.from==="hostile"&&r.to!=="hostile",(a,bs)=>a+" made peace with "+bs+".","peace made","peaces made"],
 [r=>r.to==="allied",(a,bs)=>a+" became allied with "+bs+".","alliance made","alliances made"],
 [r=>r.from==="allied"&&r.to==="neutral",(a,bs)=>"The alliance between "+a+" and "+bs+" ended.","alliance ended","alliances ended"]];
// What happened, by turn. Each item: rank (lower is chosen first when room is short), step (its place
// in the journal, which is the order of telling), text, and what it counts as if left out. The closing chronicle
// (ending.js) also reads what kind of event it was, who took part and how much it weighed.
function items(s,names){
 const by=new Map(),add=(turn,x)=>by.set(turn,[...(by.get(turn)??[]),x]),site=new Map(s.sites.map(d=>[d.id,d])),siege=new Map(s.sieges.map(z=>[z.id,z])),army=W.armyRealm(s),who=fs=>list(fs.map(names.realm)),at=id=>names.place(site.get(id).hex);
 const worth=new Map(s.genesis.sites.map(d=>[d.id,d.production??0])),turns=a=>[...new Set(a.map(x=>x.turn))];
 const changes=W.relations(s);for(const t of turns(changes))for(const [is,say,one,many] of RELATION){
  const rs=changes.filter(r=>r.turn===t&&is(r));for(const [a,bs] of gather(rs.map(r=>[r.a,r.b])))add(t,{rank:1,step:rs[0].step,text:say(names.realm(a),who(bs)),kind:"relation",who:[a,...bs],n:bs.length,one,many})}
 const fights=W.battles(s);for(const t of turns(fights))fights.filter(x=>x.turn===t).sort((a,b)=>sum(b.lost,n=>n)-sum(a.lost,n=>n)).forEach((x,i)=>{
  const [a,b]=x.won===1?[1,0]:[0,1];add(t,{rank:i?3:0,step:x.step,text:who(x.sides[a])+(x.won===null?" fought ":" beat ")+who(x.sides[b])+" at "+names.place(x.hex)+", losing "+(x.lost[a]?plural(x.lost[a],"soldier"):"nobody")+" and costing them "+(x.lost[b]?count(x.lost[b]):"none")+".",kind:"battle",who:x.sides.flat(),weight:sum(x.lost,n=>n),n:1,one:"battle",many:"battles"})});
 const falls=W.captures(s);for(const t of turns(falls)){const hands=new Map();for(const c of falls.filter(c=>c.turn===t)){const k=JSON.stringify([c.by,c.from,c.holder]);hands.set(k,[...(hands.get(k)??[]),c])}
  for(const cs of hands.values()){cs.sort((a,b)=>(worth.get(b.site)??0)-(worth.get(a.site)??0));const more=cs.length>NAMED?cs.length-NAMED+1:0,said=cs.slice(0,cs.length-more).map(c=>names.place(c.hex));
   add(t,{rank:2,step:Math.min(...cs.map(c=>c.step)),text:names.realm(cs[0].by)+(cs[0].holder!==cs[0].by?" freed ":" took ")+list(more?[...said,plural(more,"other settlement")]:said)+(cs[0].from?" from "+names.realm(cs[0].from):"")+(cs[0].holder!==cs[0].by?" and gave "+(cs.length>1?"them":"it")+" back to "+names.realm(cs[0].holder):"")+".",kind:"capture",sites:cs.map(c=>c.site),who:[cs[0].by,cs[0].from,cs[0].holder],weight:sum(cs,c=>worth.get(c.site)??0),n:cs.length,one:"settlement taken",many:"settlements taken"})}}
 // The first time a realm's armies set foot in the land of an enemy or an ally. Whose land it is goes by the opening.
 const land=new Map((s.genesis.hexes??s.hexes).map(h=>[h.id,h.owner])),key=(a,b)=>JSON.stringify([a,b].sort()),stand=new Map(s.genesis.relations.map(r=>[key(r.a,r.b),r.kind])),been=new Set(),queue=changes.slice(),entered=new Map();
 s.events.forEach((e,step)=>{if(e.kind!=="march")return;while(queue.length&&queue[0].turn<=e.turn){const r=queue.shift();stand.set(key(r.a,r.b),r.to);if(r.to==="hostile"||r.from==="hostile")for(const k of [[r.a,r.b],[r.b,r.a]])been.delete(JSON.stringify(k))}
  const f=army(e.group);for(const h of e.traversed){const o=land.get(h),k=JSON.stringify([f,o]),how=stand.get(key(f,o));if(!f||!o||f===o||been.has(k)||!["hostile","allied"].includes(how))continue;
   been.add(k);const g=JSON.stringify([e.turn,f,how]);entered.set(g,{step:entered.get(g)?.step??step,os:[...(entered.get(g)?.os??[]),o]})}});
 for(const [k,{step,os}] of entered){const [t,f,how]=JSON.parse(k);add(t,{rank:how==="hostile"?3:4,step,text:names.realm(f)+(how==="hostile"?" marched into the land of ":" sent an army to the land of ")+who(os)+".",n:1,one:"march abroad",many:"marches abroad"})}
 const taken=new Set(falls.map(c=>c.turn+"|"+c.site));
 s.events.forEach((e,step)=>{
  if(e.kind==="siege"&&root.EVSPlay&&e.reason===root.EVSPlay.BACK){add(e.turn,{rank:4,step,text:"The garrison of "+at(e.site)+" was beaten and went back inside the walls.",n:1,one:"sally beaten back",many:"sallies beaten back"});return}
  if(e.kind==="lift-siege"&&root.EVSPlay&&e.reason===root.EVSPlay.SALLY){add(e.turn,{rank:4,step,text:"The garrison of "+at(siege.get(e.siege).site)+" came out to fight the besiegers.",n:1,one:"sally",many:"sallies"});return}
  if(e.kind==="lift-siege"&&root.EVSPlay&&e.reason===root.EVSPlay.RELIEF)return; // the battle itself is told
  if(e.kind==="siege"&&!taken.has(e.turn+"|"+e.site))add(e.turn,{rank:4,step,text:names.realm(siege.get(e.siege).attacker)+" laid siege to "+at(e.site)+".",n:1,one:"siege begun",many:"sieges begun"});
  if(e.kind==="lift-siege")add(e.turn,{rank:4,step,text:names.realm(e.actor)+" gave up the siege of "+at(siege.get(e.siege).site)+".",n:1,one:"siege lifted",many:"sieges lifted"});
  if(e.kind==="surrender-site")add(e.turn,{rank:3,step,text:"Troops at "+at(e.site)+" surrendered to "+names.realm(army(e.group))+".",n:1,one:"surrender",many:"surrenders"});
  if(e.kind==="landing")add(e.turn,{rank:1,step,text:names.realm(e.owner)+(e.landings.some(x=>x.assault)?" attacked from the sea at ":" landed at ")+list([...new Set(e.landings.map(x=>at(x.at)))])+".",kind:"landing",who:[e.owner],n:1,one:"landing",many:"landings"});
  // Prisoners by the people they belong to: freed when the side that held them was beaten, or sent home after a peace.
  const homes=moves=>{const by=new Map();for(const m of moves){const id=m.place.slice(m.place.indexOf(":")+1),f=m.place.startsWith("group:")?army(id):site.get(id)?.owner;if(f)by.set(f,(by.get(f)??0)+m.quantity)}return by};
  if(e.freed)for(const [f,n] of homes(e.freed))add(e.turn,{rank:4,step,text:plural(n,"prisoner")+" of "+names.realm(f)+(n===1?" was":" were")+" freed.",n:1,one:"freeing of prisoners",many:"freeings of prisoners"});
  if(e.kind==="repatriate")for(const [f,n] of homes(e.moves))add(e.turn,{rank:5,step,text:plural(n,"prisoner")+" came home to "+names.realm(f)+".",n:1,one:"return of prisoners",many:"returns of prisoners"})
 });
 return by;
}
// A line or two: what matters most is told, and the rest of the month is only counted.
function month(xs){
 const told=new Set();let room=ROOM;for(const x of xs.map((x,i)=>({x,i})).sort((a,b)=>a.x.rank-b.x.rank||a.i-b.i))if(!told.size||x.x.text.length<=room){told.add(x.x);room-=x.x.text.length+1}
 const rest=new Map();for(const x of xs)if(!told.has(x)){const r=rest.get(x.one)??{n:0,one:x.one,many:x.many};r.n+=x.n;rest.set(x.one,r)}
 const lines=[...told].sort((a,b)=>a.step-b.step).map(x=>x.text);if(rest.size)lines.push("Also "+list([...rest.values()].map(r=>count(r.n)+" "+(r.n===1?r.one:r.many)))+".");
 return lines.join(" ");
}
// names: {realm(f), place(hex), date(turn)}. Returns {title, opening, months:[{turn, date, text}]}.
function tell(s,names){
 const foes=gather(s.genesis.relations.filter(r=>r.kind==="hostile").map(r=>[r.a,r.b]));
 return {title:"Chronicle of the campaign, "+names.date(0)+(s.turn?" to "+names.date(s.turn):""),
  opening:foes.length?"At war when the campaign began: "+foes.map(([a,bs])=>names.realm(a)+" against "+list(bs.map(names.realm))).join("; ")+".":"When the campaign began, nobody was at war.",
  months:[...items(s,names)].sort((a,b)=>a[0]-b[0]).map(([turn,xs])=>({turn,date:names.date(turn),text:month(xs)}))};
}
const esc=x=>String(x).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const NOTHING="Nothing has happened yet that a chronicle would tell. Wars, treaties, battles, sieges and captured settlements appear here.";
function page(c){
 return "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><title>"+esc(c.title)+"</title><style>body{font:16px/1.5 Georgia,serif;max-width:42em;margin:2em auto;padding:0 1em;color:#111}h1{font-size:1.5em}h2{font-size:1em;margin:1.1em 0 0;break-after:avoid}p{margin:.2em 0}</style><h1>"+esc(c.title)+"</h1><p>"+esc(c.opening)+"</p>"+c.months.map(m=>"<h2>"+esc(m.date)+"</h2><p>"+esc(m.text)+"</p>").join("")+(c.months.length?"":"<p>"+NOTHING+"</p>")+"</html>\n";
}
// A sheet over the campaign, with print, save and close inside it. page() gives the web page to save; fill adds the text.
function sheet({label,file,page,fill,buttons=[],close="Close"}){
 const box=document.createElement("dialog"),make=(tag,text,to=box)=>{const n=document.createElement(tag);if(text)n.textContent=text;to.append(n);return n},bar=make("div"),press=(label,f)=>{const b=make("button",label,bar);b.type="button";b.addEventListener("click",f)};
 box.id="chronicle";box.setAttribute("aria-label",label);bar.className="chronicle-bar";
 for(const [name,f] of buttons)press(name,()=>{box.close();box.remove();f()});
 press("Print",()=>root.print());
 press("Save",()=>{const url=URL.createObjectURL(new Blob([page()],{type:"text/html"})),a=document.createElement("a");a.href=url;a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});
 press(close,()=>box.close());fill(make);
 box.addEventListener("close",()=>box.remove());document.body.append(box);box.showModal();box.scrollTop=0;
}
function open(c){sheet({label:"Chronicle",file:"EVS-chronicle.html",page:()=>page(c),fill:make=>{
 make("h2",c.title);make("p",c.opening);for(const m of c.months){make("h3",m.date);make("p",m.text)}if(!c.months.length)make("p",NOTHING)}})}
root.EVSChronicle=Object.freeze({tell,page,open,items,sheet,esc});
})(globalThis);
