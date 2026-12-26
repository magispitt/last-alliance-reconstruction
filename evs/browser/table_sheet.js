/* The sheet a person takes to the table for a War of the Ring or Strategy Battle Game battle: both armies with models and
   points, the ground, who attacks, the scenario and what to write down. Plain words only; the full desk keeps the engine's
   own packet (tabletop_packet.cjs) with table scales, source rows and exports. Profiles and points come from the project's
   reference tables, rules from the player's own books. */
(function(root){
"use strict";
const count=n=>Number(n).toLocaleString("en-CA"),esc=x=>root.EVSChronicle.esc(x??""),round=n=>Math.round(n*100)/100,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const ENGINES=["engine","chariot"],GROUND={hills:"hills",mountain:"mountains",forest:"woods",wetland:"marshland"};
const plural=(n,one,many)=>count(n)+" "+(n===1?one:many);
// The names of campaign troops that stand behind another profile, such as Durin III played as Dáin.
const clean=t=>String(t).replace(/\s*[([].*$/,"");
// What one army brings, from the packed roster. Lines that look the same at the table are one line here.
// refs: the price tables; name(component): its name in the campaign.
function army(manifest,roster,side,refs,name){
 const comp=new Map(manifest.components.map(c=>[c.id,c])),rows=new Map(),heroes=[],led=new Map();
 for(const l of roster.lines.filter(l=>l.side===side)){
  const c=comp.get(l.members[0].componentId),ref=l.reference&&refs.find(r=>r.table===l.reference.table&&r.line===l.reference.line),each=l.points===null?null:round(l.points/l.items),unit=ref?.unit??"";
  const hero=c.kind==="hero",company=roster.system==="WotR"&&["foot","mounted"].includes(unit),as=hero&&clean(name(c))!==clean(l.profile)?clean(name(c)):"";
  if(hero)heroes.push({id:c.id,name:clean(name(c))});
  // In War of the Ring captains, banners and the like march inside a company, which the points don't show.
  if(company&&c.role)led.set(c.role,(led.get(c.role)??0)+l.items);
  const key=JSON.stringify([l.profile,l.options,each,as,company]),x=rows.get(key)??{name:l.profile+(as?" (for "+as+")":""),options:l.options??"",each,company,n:0,models:0,points:0,crew:0,hero,machine:ENGINES.includes(unit)||c.domain==="hardware"};
  const own=sum(l.members.filter(m=>comp.get(m.componentId).domain===c.domain&&comp.get(m.componentId).kind!=="pairedMount"),m=>m.quantity);
  x.n+=l.items;x.models+=own;x.points+=l.points??0;if(x.machine)x.crew+=l.dimensions.personnel;rows.set(key,x)}
 const lines=[...rows.values()].sort((a,b)=>b.hero-a.hero||a.machine-b.machine||b.points-a.points),out=new Map();
 for(const r of roster.residuals){const c=comp.get(r.componentId);if(c.side!==side||c.domain==="nonfield"||c.kind==="pairedMount")continue;const n=c.kind==="crew"?"engine crew":clean(name(c));out.set(n,(out.get(n)??0)+r.quantity)}
 return {lines,heroes,led:[...led],left:[...out],models:sum(lines,x=>x.models),companies:sum(lines.filter(x=>x.company),x=>x.n),points:round(sum(lines,x=>x.points))};
}
// One line for the battle desk: "240 companies, 1,953 models, 9,990 points".
const size=a=>[a.companies?plural(a.companies,"company","companies"):"",plural(a.models,"model","models"),count(a.points)+" points"].filter(Boolean).join(", ");
// facts: EVSPlay.fieldFacts; label: the two sides' names; place: where. In sentences.
function ground(f,label,place){
 const out=[],land=GROUND[f.terrain];
 if(f.sallying)out.push("The garrison comes out to fight in front of the walls of "+place+".");
 else if(f.walls)out.push(f.holder===null?place+" is a fortress.":label[f.holder]+" holds the fortress of "+place+", and "+label[1-f.holder]+" storms it.");
 else if(f.town)out.push("The fight is for a town, "+place+".");
 out.push((f.walls||f.town||f.sallying?"Around it lies ":"The armies meet "+(land?"in ":"on "))+(land==="hills"?"hill country":land??"open ground")+".");
 if(f.water&&f.terrain!=="mountain")out.push(f.defender!==null?"A "+f.water+" runs across the field in front of "+label[f.defender]+".":"A "+f.water+" runs along one side of the field.");
 if(f.defender!==null)out.push(label[1-f.defender]+" attacks and "+label[f.defender]+" defends.");
 else out.push("Neither side is the defender.");
 f.surprised.forEach((y,i)=>{if(y)out.push(label[i]+" is taken by surprise.")});
 return out;
}
const list=x=>"<ul>"+x.map(y=>"<li>"+esc(y)+"</li>").join("")+"</ul>";
// A Lost Battles game on one's own table: counters, commanders, the field zone by zone, and the counts the result is
// entered by. m: the battle's manifest; name(unit): the troops a counter is mostly made of; score: the points in hand.
function counters(m,{label,name,title,scale,score,heroes}){
 const {TYPES,GRADES,ABILITY,GROUND:LAND}=root.EVSLBBoard.words,c=m.config,parts=m.specialAssignments??[],size=u=>m.ordinaryAllocation?.membership?.[u.id]?.capacity??null,bare=t=>String(t).replace(/\s*[([].*$/,"");
 const kind=u=>((GRADES[u.code[0]]??"")+" "+(TYPES[u.code.slice(1)]??u.code)).trim(),who=new Map(c.units.map(u=>[u.id,name(u)??kind(u)]));
 const side=i=>{const rows=new Map(),us=c.units.filter(u=>u.side===i);for(const u of us){const k=u.code+"|"+who.get(u.id),r=rows.get(k)??{u,n:0,men:0};r.n++;r.men+=size(u)??0;rows.set(k,r)}
  const lead=(c.generals??[]).filter(g=>g.side===i).map(g=>{const a=parts.find(a=>a.target===g.id);return bare(a?.parts[0].label??"A general")+" is "+(/^[aeiou]/.test(ABILITY[g.code[0]])?"an ":"a ")+ABILITY[g.code[0]]+" "+(g.guardId?"leader ("+g.code+") with a counter of "+who.get(g.guardId):"commander ("+g.code+")")+"."}),
   more=new Map();for(const a of parts.filter(a=>a.side===i&&a.mode==="support"))more.set(bare(a.parts[0].label),(more.get(bare(a.parts[0].label))??0)+a.quantity);
  return "<h3>"+esc(label[i])+": "+plural(us.length,"counter","counters")+"</h3><table><thead><tr><th>Counters</th><th>Troops</th><th>Type</th><th>Code</th><th>Soldiers</th></tr></thead><tbody>"+[...rows.values()].map(r=>"<tr><td>"+r.n+"</td><td>"+esc(who.get(r.u.id))+"</td><td>"+esc(kind(r.u))+"</td><td>"+esc(r.u.code)+"</td><td>"+(r.men?count(r.men):"")+"</td></tr>").join("")+"</tbody></table>"
   +(lead.length?"<p>"+esc(lead.join(" "))+"</p>":"")+(more.size?"<p>Also in the battle: "+esc([...more].map(([n,q])=>n+(q>1?" ("+count(q)+")":"")).join(", "))+". Lost Battles has no rules for them; only the board in the campaign gives them a part. Agree what they do, or leave them out.</p>":"")};
 const tags=z=>[c.terrain?.[z]??[]].flat().map(t=>LAND[t]).filter(Boolean),keys=c.keyZones??[7,12],cell=z=>[...tags(z),...(keys.includes(z)?["key zone"]:[])].join(", "),first=(c.order??[0,1])[0];
 const say=[label[first]+" moves first.",...[0,1].flatMap(i=>[c.surprised?.[i]?label[i]+" is surprised.":"",c.fatigued?.[i]?label[i]+" is fatigued.":""]),c.wet?"The weather is wet.":"",c.overcast?"The weather is overcast.":"",c.dust?"There is dust.":"","The attack limit is "+(c.AL??4)+".",...(score??[]).map((n,i)=>n?label[i]+" starts with "+n+" points in hand, for being the weaker army.":"")].filter(Boolean);
 return "<h2>"+esc(title)+"</h2><p>Lost Battles. "+esc(scale)+" You need your own rulebook and counters.</p>"+side(0)+side(1)
  +"<h3>The field</h3><p>"+esc(label[1])+" starts from the top edge and "+esc(label[0])+" from the bottom edge. All counters start in reserve.</p><table class=\"field\"><tbody>"+[3,2,1,0].map(r=>"<tr>"+[0,1,2,3,4].map(k=>"<td>"+(esc(cell(r*5+k))||"&nbsp;")+"</td>").join("")+"</tr>").join("")+"</tbody></table><p>"+esc(say.join(" "))+"</p>"
  +"<h3>How it ends</h3><p>The game lasts 10 turns. An army that breaks leaves the field, and the other one holds it. If neither breaks, the side with more of its army left holds the field.</p>"
  +"<h3>Write down</h3>"+list(["Who held the field: ____________",...label.map(n=>n+" counters at the end: spent ____   shattered ____   routed ____   withdrawn ____"),...heroes.map(h=>h+": came through, wounded, captured or killed")])
  +"<p>Counters you don't write down were still fresh. When an army breaks, you need not count what was left of it on the board.</p>";
}
// x: {system, game, title, label, armies, ground, idea, scenario, skirmish}, or {html} for a page made already. Returns the body of the page.
function body(x){
 if(x.html)return x.html;
 const wotr=x.system==="WotR",vs=x.label.map(esc);
 const table=(a,i)=>{const side="<h3>"+vs[i]+": "+esc(size(a))+"</h3>";
  return side+"<table><thead><tr><th>Number</th><th>Troops</th>"+(wotr?"<th>Models</th>":"")+"<th>Points each</th><th>Points</th></tr></thead><tbody>"+a.lines.map(l=>"<tr><td>"+(l.company?plural(l.n,"company","companies"):count(l.n))+"</td><td>"+esc(l.name.replace("(western analogue)","(for western knights)"))+(l.options?", "+esc(l.options):"")+(!wotr&&l.models>l.n?" ("+count(l.models/l.n)+" models each)":"")+(l.crew?" (with "+count(l.crew)+" crew)":"")+"</td>"+(wotr?"<td>"+count(l.models)+"</td>":"")+"<td>"+(l.each===null?"none":count(l.each))+"</td><td>"+count(round(l.points))+"</td></tr>").join("")+"</tbody></table>"
   +(a.led.length?"<p>Among these companies, "+esc(a.led.map(([role,n])=>count(n)+" "+(n===1?"has":"have")+" a "+role.toLowerCase()).join(", "))+". The points don't include them.</p>":"")
   +(a.left.length?"<p>Not on the table: "+esc(a.left.map(([t,n])=>count(n)+" "+t).join(", "))+". They stay with the army.</p>":"")};
 return "<h2>"+esc(x.title)+"</h2><p>"+esc(x.game)+". One model is one soldier. "+(wotr?"A company is 8 models on foot or 2 riders. ":"")+"You need your own rulebook for the profiles and rules.</p>"
  +x.armies.map(table).join("")
  +"<h3>The ground</h3><p>"+esc(x.ground.join(" "))+(x.idea?" "+esc(x.idea):"")+"</p>"
  +(x.scenario?"<h3>Scenario: "+esc(x.scenario.title)+"</h3>"+x.scenario.parts.map(([t,l])=>"<p><b>"+esc(t)+"</b></p>"+list(l)).join("")+"<p>"+esc(x.scenario.source)+"</p>"
   :"<h3>Scenario</h3><p>Pick one from your rulebook that suits the ground and who attacks. It says how big the table is, who sets up first, how long you play and who wins. Without one, roll off for who sets up first, on opposite edges, and play until one side has fled or is gone. The side still there holds the field.</p>")
  +"<h3>Write down</h3>"+list([...(x.scenario?.title.includes("fan-made")?["Who won the scenario."]:x.scenario?["Victory points: "+x.label.map(n=>n+" ______").join("   ")]:[]),"Who held the field: ____________",...x.label.map((n,i)=>n+" lost: soldiers ______"+(x.armies[i].beasts?"   beasts ______":"")+(x.armies[i].engines?"   engines ______":"")),...x.armies.flatMap(a=>a.heroes.map(h=>h.name+": came through, wounded, captured or killed"))])
  +"<p>"+(x.skirmish?"This is a skirmish between parts of the two armies. The losses count, and the armies still face each other afterwards.":"Afterwards the losing side falls back and the winner keeps the ground.")+"</p>";
}
const page=x=>"<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><title>"+esc(x.title)+"</title><style>body{font:14px/1.45 system-ui,sans-serif;max-width:48em;margin:2em auto;padding:0 1em;color:#111}h2{font-size:1.4em}h3{font-size:1.1em;margin:1.2em 0 .3em;break-after:avoid}p,ul{margin:.3em 0}table{border-collapse:collapse;width:100%}th,td{border-bottom:1px solid #bbb;padding:3px 8px 3px 0;text-align:left}tr{break-inside:avoid}.field td{border:1px solid #888;width:20%;height:3.2em;text-align:center}</style>"+body(x)+"</html>\n";
// Over the campaign, with Print and Save in it.
const open=x=>root.EVSChronicle.sheet({label:"Setup sheet",file:"EVS-setup-sheet.html",page:()=>page(x),fill:make=>{const d=make("div");d.className="table-sheet";d.innerHTML=body(x)}});
root.EVSTableSheet=Object.freeze({army,counters,size,ground,body,page,open});
})(globalThis);
