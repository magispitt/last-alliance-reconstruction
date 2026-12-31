"use strict";
// Part 3, the faction sheets. Tables come from the opening state; only the short introductions are written by hand, and
// they give no numbers.
const INTRO={
"Gondor":["Isildur and Anárion's kingdom, face to face with Mordor.","You can't beat Mordor alone. Hold Osgiliath, because it is the bridge. Call in the Men of the Mountains, wait for Arnor, and don't let Isildur's army fight by itself."],
"Arnor":["Elendil's kingdom in the north. He is High King of both, so Arnor is at war from the first day.","The war is far away. Build depots by Tharbad and Enedwaith, and march early: your army decides whether Gondor lives."],
"Lindon":["Gil-galad's realm, the strongest Elves in the west.","Friendly to both kingdoms, but not yet allied. The Alliance has to be made. Your soldiers are the best in quality, and the furthest from Mordor."],
"Imladris":["Elrond's refuge, held for Gil-galad.","A small army of the best troops, and the place where a host can gather before it crosses the mountains."],
"Khazad-dûm":["Durin's folk, allies of Lindon and Imladris.","Few, and very hard to shift from their gates. You hold the short way through the mountains."],
"Greenwood":["Oropher's Wood-elves.","Neutral at the start. Many archers in light armour, close to Dagorlad. In Tolkien they fought beside Gil-galad but not under his orders."],
"Lórinand":["Amdír's woods on both sides of the Anduin.","Neutral at the start. Nearer to Dagorlad than any other Elves."],
"Men of the Mountains":["They swore an oath to Isildur. In Tolkien they broke it.","Allied to Gondor, but they can refuse a call like anyone else. Close by, badly armed."],
"Mordor":["Sauron has come back, and Mordor is armed.","You are stronger than Gondor today and weaker than everyone together. Strike before the north arrives. Your food comes from Núrn, far behind the mountains. Call in Harad, Umbar, Rhûn and Khand early: they need months to come."],
"Umbar":["Númenóreans who never followed Elendil.","Allied to Mordor, not yet at war. Pelargir is a long march north, and you have no fleet in these rules."],
"Near Harad":["The nearest of Sauron's southern allies.","You threaten Gondor's soft side, the lower Anduin."],
"Far Harad":["The deep south, with mûmakil.","Strong and slow. Everything you send crosses desert, so build depots first."],
"Rhûn":["The great host of the east.","The largest army in the war, and the hardest to feed. Only a part of it can ever eat near Mordor at one time."],
"Khand":["Riders and war chariots.","Rich in horses, and horses eat double. Reach southern Mordor and its fields first."],
"Mountain Orcs":["Gundabad and the Grey Mountains.","At war with the Dwarves of the north, and with nobody else yet."],
"Dunlendings":["Dunland, Enedwaith and empty Eregion.","Neutral. You let both kingdoms use the road by Tharbad. Arnor's army needs you."],
"Drúedain":["The Wild Men of the woods, in three far-apart lands.","Neutral, few, and on Gondor's doorstep."],
"Harondor Men":["The people between Gondor and Harad.","Neutral. Every army from the south has to pass you."],
"Men of Eryn Vorn":["The forest folk of the western cape.","Neutral, and far from everything."],
"Hill-men of the North":["The hills that will one day be Angmar.","Neutral, and very few."],
"Men of the Vales of Anduin":["Horsemen of the upper river.","Neutral, on good terms with Lórinand. The way over the High Pass ends in your land."],
"Northmen of Rhovanion":["Scattered farms and horse-herds east of the Greenwood.","Neutral. Your land feeds whoever fights at Dagorlad, so both sides want you."],
"Dorwinion":["Vineyards and trade by the Sea of Rhûn.","Neutral. The road from Rhûn to Mordor runs past you, and so does much of its food."],
"Iron Hills":["Dwarves of the Iron Hills and Erebor.","At war with the Mountain Orcs, and too few to go far."],
"Northern Longbeards":["Durin's folk in the eastern Grey Mountains.","At war with the Mountain Orcs, who hold Gundabad."],
"Blue Mountains Dwarves":["The old mines beyond the Lune.","Neutral, safe and few."]};
const ORDER=[["The two kingdoms and their friends",["Gondor","Arnor","Men of the Mountains","Lindon","Imladris","Khazad-dûm","Greenwood","Lórinand"]],["Sauron and his allies",["Mordor","Near Harad","Far Harad","Umbar","Rhûn","Khand","Mountain Orcs"]],["The neutrals and the Dwarves of the north",["Dunlendings","Drúedain","Harondor Men","Northmen of Rhovanion","Men of the Vales of Anduin","Dorwinion","Iron Hills","Northern Longbeards","Blue Mountains Dwarves","Men of Eryn Vorn","Hill-men of the North"]]];
const GRADE={V:"Veteran",A:"Ordinary",L:"Levy"},ROLE={HI:"heavy foot",PH:"spears in a phalanx",LI:"light foot",AR:"foot archers",HC:"heavy horse",LC:"light horse",CA:"armoured horse"},KIND={artillery:"Engine",ram:"Engine",crew:"Crew",beast:"Beasts",giant:"Creature",mumak:"Creature",chariot:"Chariot",marauder:"Riders",marauderCrew:"Crew",administrative:"Scribes"};
module.exports=c=>{const {D,N,TR,n,k,table}=c,S=D.state,size=f=>D.sizes.peoples.find(p=>p.people===f);
 const rel=f=>{const by=kind=>S.relations.filter(r=>r.kind===kind&&(r.a===f||r.b===f)).map(r=>N.people(r.a===f?r.b:r.a)),good=S.genesis.diplomacy?.goodwill??D.opening.goodwill,g=good.filter(x=>x.a===f||x.b===f&&!good.some(y=>y.a===f&&y.b===x.a)).map(x=>N.people(x.a===f?x.b:x.a)+" +"+x.value),pass=S.permissions.filter(p=>p.actor===f&&p.transit).map(p=>N.people(p.owner)),of=S.permissions.filter(p=>p.owner===f&&p.transit).map(p=>N.people(p.actor));
  return [["At war with",by("hostile")],["Allied to",by("allied")],["Goodwill",[...new Set(g)]],["May cross and be fed by",pass],["Lets through",of]].filter(x=>x[1].length).map(([t,x])=>`<b>${t}:</b> ${x.join(", ")}.`).join(" ")||"No allies, no enemies."};
 const sheet=f=>{const sites=S.sites.filter(d=>d.owner===f).map(d=>({d,id:N.site.get(d.id),g:S.groups.filter(g=>g.hex===d.hex&&g.owner===f)})).sort((a,b)=>a.id.code.localeCompare(b.id.code,"en",{numeric:true})),all=TR.force(S.groups.filter(g=>g.owner===f)),z=size(f)??(/Harad/.test(f)?size("Harad"):null),lo=z&&Math.min(z.soldiers.low,z.soldiers.high),hi=z&&Math.max(z.soldiers.low,z.soldiers.high),harad=/Harad$/.test(f);
  const range=!z?"":lo===hi?"":`Could be ${n(lo)} to ${n(hi)}.`;
  const troops=[...all.types.values()].filter(t=>t.kind!=="crew"&&t.kind!=="marauderCrew").sort((a,b)=>(a.kind==="soldiers"?0:1)-(b.kind==="soldiers"?0:1)||b.n-a.n).map(t=>{const x=TR.kind(f,t.profile);const what=t.kind==="soldiers"?GRADE[t.code[0]]+" "+(ROLE[t.code.slice(1)]??t.code)+", "+t.code:KIND[t.kind]??t.kind;return [x.name+`<small>${what}</small>`,n(t.n),x.sbg||"",x.wotr?x.wotr+(x.size>1?" / "+x.size:""):""]});
  const color=D.political.peoples[f].colour,intro=INTRO[f];if(!intro)throw Error("No introduction for "+f);
  const crew=[...all.types.values()].filter(t=>t.kind==="crew").reduce((a,t)=>a+t.n,0);
  const [r,g0,b0]=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)),pale=(r*299+g0*587+b0*114)/1000>135;return `<article class="sheet${pale?" pale":""}" id="f-${N.LETTER[f]}" style="--c:${color}"><header><h4>${N.people(f)}</h4><p>${intro[0]}</p></header>
<dl class="facts"><div><dt>Soldiers</dt><dd>${n(all.people)}</dd></div><div><dt>Strength</dt><dd>${n(all.strength)}</dd></div><div><dt>Eats</dt><dd>${n(all.eats)}</dd></div><div><dt>Its land feeds</dt><dd>${n(sites.reduce((a,x)=>a+x.d.production/30,0))}</dd></div></dl>
<p>${intro[1]}</p><p class="small">${rel(f)}${all.heroes.length?` <b>Heroes:</b> ${heroes(sites)}.`:""}</p>
<p class="small">${harad?"":range} ${harad?"Near and Far Harad together: "+n(z.soldiers.middle)+". ":""}${crew?n(crew)+" of the soldiers serve engines, beasts or chariots.":""}</p>
<div class="pair">${table(["Troops","Number","SBG points","WotR points"],troops,"nums")}
${table(["Place","Feeds","Soldiers","Eats","Strength"],sites.map(({d,id,g})=>{const o=TR.force(g);return [`<b>${id.code}</b> ${id.ours?`<i>${id.name}</i>`:id.name}${d.fort>0?" ■":""}<small>${g.length===1?"1 army":g.length+" armies"}${d.fort>0?`. Food ${k(d.stock/30)}, full ${k(d.capacity/30)}`:""}</small>`,n(d.production/30),o.people?n(o.people):"",o.eats?n(o.eats):"",o.strength?n(o.strength):""]}),"nums")}</div></article>`};
 const heroes=sites=>sites.map(({id,g})=>{const h=TR.force(g).heroes;return h.length?[...new Map(h.map(x=>[x.replace(/ \(\d+\)/,""),h.filter(y=>y.replace(/ \(\d+\)/,"")===x.replace(/ \(\d+\)/,"")).reduce((a,y)=>a+Number(/\((\d+)\)/.exec(y)?.[1]??1),0)]))].map(([x,m])=>m>1?m+" "+x:x).join(", ")+" at "+id.name:""}).filter(Boolean).join("; ");
 const missing=S.factions.filter(f=>S.sites.some(d=>d.owner===f)&&!ORDER.some(o=>o[1].includes(f)));if(missing.length)throw Error("No faction sheet for "+missing);
 return `<section id="factions" class="part"><h2>Part 3 · Faction sheets</h2>
<p class="lead">Every people in the war, as it stands in March 3429. All sizes and strengths are estimates (part 6).</p>
<div class="key"><b>How to read a sheet</b><p><b>Strength</b> compares armies: one ordinary heavy foot soldier is 1. It is what the computer player goes by, measured in thousands of its own battles. It includes the best general's bonus. <b>Feeds</b> and <b>eats</b> are soldiers fed for a month. ■ is a fortress. Place names in <i>italics</i> are only our labels for finding a spot on the map; no text puts a town there. The letters after a troop type are its Lost Battles code: grade (V, A, L) and type. “45 / 8” is 45 points for a company of 8. For a fortress, “food” is what it opens with and “full” what it can hold. Points are from the 2018 Strategy Battle Game and the 2009 War of the Ring lists this project uses; stand-ins are used where no profile exists.</p></div>
<p class="index">${ORDER.flatMap(o=>o[1]).map(f=>`<a href="#f-${N.LETTER[f]}">${N.people(f)}</a>`).join(" ")}</p>
${ORDER.map(([t,fs])=>`<h3>${t}</h3><div class="sheets">${fs.map(sheet).join("")}</div>`).join("")}</section>`};
module.exports.INTRO=INTRO;
