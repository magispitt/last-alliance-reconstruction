"use strict";
// Parts 4 to 6: maps and marching days, record sheets, and where everything comes from.
exports.maps=c=>{const {MAPS,N,D,n}=c,V=[["south","Map 1 · Gondor and Mordor",[["GONDOR",103,97,30],["MORDOR",140,101.5,38]]],["north","Map 2 · Arnor and the north-west",[["ARNOR",48,48,40],["LINDON",18,27,26]]],["east","Map 3 · Greenwood, Rhovanion and the Dwarves",[["GREENWOOD",122,42,26],["RHOVANION",146,46,26]]],["harad","Map 4 · Umbar and Harad",[["NEAR HARAD",118,109,26],["FAR HARAD",150,138,30]]],["west","Map 5 · Western Gondor and Enedwaith",[["ENEDWAITH",72,67,22]]],["rhun","Map 6 · Rhûn and Khand",[["RHÛN",188,42,34],["KHAND",188,98,30],["MORDOR",141,97,18]]]];
 const all=[["GONDOR",99,91,26],["ARNOR",61,30,36],["LINDON",16,33,22],["MORDOR",147,88,30],["RHÛN",198,48,40],["KHAND",201,98,36],["HARAD",146,122,34],["UMBAR",96,143,18],["GREENWOOD",122,36,17]];
 const rows=[...MAPS.LINKS].map(l=>{const f=x=>x.code?`<b>${x.code}</b> ${x.name}`:x.name;return [f(l.a),f(l.b),l.days+(l.river?" ≈":""),l.a]}).sort((a,b)=>(a[3].code??"0").localeCompare(b[3].code??"0","en",{numeric:true}));
 return `<section id="maps" class="part"><h2>Part 4 · Maps</h2>
<p class="lead">The number on a line is marching days. Blue dashes cross a great river, and the wait is counted in. Squares are fortresses, circles towns and depots, the cross open ground.</p>
<p class="small">The land is the hex map of the engine, 12 miles to a hex, by way of the Idraluna map. Borders and holders in 3429 are partly from Tolkien's texts and partly our reading. Barad-dûr stands further east here than on Tolkien's map, because the engine's town does; the start is being looked at.</p>
<figure class="sheetmap"><h3>The whole war</h3>${MAPS.overlay("whole",c.pics.whole,{links:false,realms:all,small:.85,title:"Middle-earth in March 3429"})}</figure>
${V.map(([v,t,realms])=>`<figure class="sheetmap"><h3>${t}</h3><div class="pan">${MAPS.overlay(v,c.pics[v],{title:t,realms,small:v==="south"?1.12:v==="harad"?1.05:1})}</div></figure>`).join("")}
<h3>All lines</h3><p class="small">${rows.length} lines. ≈ crosses a great river, wait included. Two places without a line are reached by way of others.</p>
<ul class="lines">${rows.map(r=>`<li>${r[0]} – ${r[1]} <b>${r[2]}</b></li>`).join("")}</ul></section>`};
exports.records=c=>{const blank=(k,x)=>Array.from({length:k},x??(()=>"")),box=k=>"☐".repeat(k),{table}=c;
 const months=["Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec","Jan","Feb"];
 return `<section id="records" class="part"><h2>Part 5 · Record sheets</h2><p class="lead">Print as many as you need. Each sheet is one page.</p>
<div class="rec"><h3>Army record</h3><p class="small">Side ______________________ Scenario ______________________</p><div class="cards">${blank(8,()=>`<div class="card"><p><b>Army</b> <u></u></p><p><b>People</b> <u></u></p><p><b>General</b> <u></u></p><div class="duo"><p><b>Fit</b> <u></u></p><p><b>Strength</b> <u></u></p><p><b>Scattered</b> <u></u></p><p><b>Hurt</b> <u></u></p><p><b>Gone</b> <u></u></p><p><b>Eats</b> <u></u></p></div><p><b>Carried food</b> ${box(2)} months</p><p><b>At, or going to</b> <u></u></p><p><b>Days left on the line</b> <u></u></p></div>`).join("")}</div></div>
<div class="rec"><h3>War calendar</h3><p class="small">Tick each month as it ends. Grey months are winter: ${c.winter} marching days.</p>${table(["Year",...months],blank(13,(_,i)=>[String(3429+i),...months.map((m,j)=>`<span class="${j>8&&j<12||j===9?"w":""}">☐</span>`)]),"grid cal")}<p class="small">A row runs from March to the next February.</p><h3>Log</h3><div class="ruled">${blank(12,()=>"<u></u>").join("")}</div></div>
<div class="rec"><h3>Fortresses and sieges</h3>${table(["Fortress","Held by","Food in store","Garrison","Besieged since","Besiegers","Months without food"],blank(9,()=>blank(7)),"grid tall")}<h3>Depots</h3>${table(["Where","Side","Built","Fed by","Links in the chain","Feeds"],blank(9,()=>blank(6)),"grid tall")}</div>
<div class="rec"><h3>Battle report</h3><p class="small">Place ______________________ Month ____________ Game ______________________</p>${table(["","Side A","Side B"],["Armies","General","Stance","Soldiers fit","Strength, with general and ground","Dead","Wounded","Missing","Scattered","Prisoners","Heroes lost","Goes back to"].map(x=>[x,"",""]),"grid tall")}<h3>Talks</h3>${table(["Month","Who asked whom","For what","Dice and total","Answer","Goodwill now"],blank(8,()=>blank(6)),"grid tall")}</div></section>`};
exports.sources=c=>{const {D,N,n,table,H,T,O}=c,mark={source:T,reading:"A reading of the texts",decided:"Decided by the project's owner",guess:"A guess",derived:"Worked out"};
 const seen=new Set(),rel=D.opening.evidence.relations.filter(r=>!/All serve Sauron/.test(r.why)).map(r=>[N.people(r.a)+" and "+N.people(r.b),r.kind==="hostile"?"At war":"Allied",mark[r.mark]??r.mark]);
 const counts={};for(const r of D.political.regions)counts[r.basis]=(counts[r.basis]??0)+1;
 return `<section id="sources" class="part"><h2>Part 6 · Where it comes from</h2>
<p class="lead">Three kinds of numbers. The first two can be argued with evidence. The third is a choice, and you may change it.</p>
<h3>From Tolkien</h3>
<ul><li>The course of the war, its years and who died: The Lord of the Rings, Appendix B; The Silmarillion, “Of the Rings of Power and the Third Age”.</li>
<li>Oropher and Amdír, and what became of their people: Unfinished Tales, “The History of Galadriel and Celeborn” and its appendices. There Amdír is also called Malgalad.</li>
<li>Isildur's sons, and Elrond's refuge: Unfinished Tales.</li>
<li>Dwarves don't fall ill: The Peoples of Middle-earth, “The Making of Appendix A”.</li>
<li>Who holds the land: of ${D.political.regions.length} regions, ${counts.source} rest on a text, ${counts.reading} on our reading of one, and ${counts.guess} are guesses.</li></ul>
<p class="small">Most of these texts were read through Tolkien Gateway, not in the books themselves.</p>
<h3>From history</h3>
${table(["Rule","Rests on"],[
["Winter: "+c.winter+" days","Hours of light at 45 to 50 degrees north, two thirds of the rest of the year. Sherman's army in the Carolinas, 1865, against its march to the sea"],
["Great rivers: "+c.river+" days","Henry II on the Oder in 1005, about a week. Caesar's bridge over the Rhine, ten days. The sources allow five to ten"],
["Supply trains lose a tenth per 100 km","Studies of Roman army supply: Roth 1999, Erdkamp 1998"],
["Hunger: "+c.hunger+"% a month","Lee's retreat in 1865, about 7%. Masséna in Portugal in 1810, 6 to 16%. Antony in Media in 36 BC, 12% or more"],
["Camp sickness: "+c.sick+"% a month","Harfleur in 1415, and the Union army of 1861 and 1862. The death rate among the sick is our choice"],
["A fortress stores a year of food","Roman forts in Britain: Tacitus, Agricola 22"],
["A quarter of the food is kept for the garrison","Diodorus 17.17 and Livy 21.21 to 23, on how many stay behind to hold a country"],
["Armies caught with nobody fit lose half","Betanzos and Talavera, 1809"],
["Gondor's, Arnor's and Umbar's mix: 1/7 veteran, 4/7 ordinary, 2/7 levy","The Roman legion of Polybius. A guess with a parallel"],
["Share of people who march: 0.81% of Men, 5.8% of Elves, 2.9% of eastern Men","Byzantine and Swiss musters, and eastern armies. The populations they are taken from are estimates"]],"stack")}
<h3>Ours</h3>
<ul><li><b>Every army size.</b> The middle estimate is used. Gondor's could be anything from ${n(D.sizes.peoples[0].soldiers.low)} to ${n(D.sizes.peoples[0].soldiers.high)}.</li>
<li>The costs of land, two months of carried food, half harvests, and losses in battle.</li>
<li>The time scattered and wounded soldiers take to return, and that nobody is replaced.</li>
<li>All dice for talking to other peoples.</li><li>The quick battle, the forces and goals of the scenarios, and everything in a <em>By hand</em> box. These hand rules have not been tested at a table yet.</li></ul>
<h3>Who stands with whom</h3>${table(["Peoples","In March 3429","Rests on"],rel,"stack")}
<p class="small">Mordor's southern and eastern allies are also allied to each other. No text names Rhûn or Khand in this war.</p>
<h3>The five weakest numbers</h3>
<ol><li>How many people Gondor and Arnor had.</li><li>How good their troops were.</li><li>What share of the eastern peoples marched.</li><li>What share of the Elves marched.</li><li>How much food Núrn grew.</li></ol>
<h3>Left out</h3>
<p>Fleets and food carried by boat, raids on supply lines, new recruits, Ents, Eagles, and the Rings as a power on the field. Some are being tried in the engine; this book has only what is in the game now.</p>
<h3>Games this book refers to</h3>
<p>Lost Battles (Philip Sabin). War of the Ring (Games Workshop, 2009). The Lord of the Rings Strategy Battle Game (Games Workshop). Domains at War: Campaigns (Autarch). You need your own copies. No text from them is printed here. This is a private fan work, not connected to the Tolkien Estate or those publishers.</p>
<p class="small">Made from the project's data on ${c.date}, opening ${D.state.genesis.openingVersion}. Fonts: Alegreya by Juan Pablo del Peral, SIL Open Font License.</p></section>`};
