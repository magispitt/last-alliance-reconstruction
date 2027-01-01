"use strict";
// Part 2, the scenario book. Forces are counted from the opening; what is ours and what is Tolkien's is said each time.
module.exports=c=>{const {D,N,TR,MAPS,n,k,H,T,O,table,price}=c,S=D.state,site=id=>S.sites.find(d=>d.id===id)??(()=>{throw Error("No place "+id)})(),name=id=>{const x=N.site.get(id);return x.code+" "+x.name},at=ids=>S.groups.filter(g=>ids.some(id=>site(id).hex===g.hex));
 const line=(who,ids)=>{const o=TR.force(at(ids));return [who,ids.map(name).join(", "),at(ids).length,n(o.people),n(o.eats),n(o.strength)]};
 const heads=["Side","Where","Armies","Soldiers","Eats","Strength"];
 const west1=["minas-ithil","osgiliath","minas-anor"],east1=["home-28","home-27","p02c-128,19","p02c-128,24","p02c-133,24","p02c-145,15"];
 // Dagorlad: shares of whole peoples, dealt into Lost Battles counters.
 const West=["Lindon","Greenwood","Lórinand","Imladris","Khazad-dûm","Gondor","Arnor"],all=f=>TR.force(S.groups.filter(g=>g.owner===f));
 const deal=(list)=>{const m={},o={people:0,strength:0};for(const [f,share] of list){const a=all(f),q=share>1?share/a.people:share;o.people+=a.people*q;for(const t of a.types.values()){let code=t.code,x=t.n;if(t.kind==="soldiers"){}else if(TR.BEAST[t.kind]){code="AHI";x*=TR.BEAST[t.kind].worth}else continue;m[code]=(m[code]??0)+x*q}}o.strength=Object.entries(m).reduce((a,[code,x])=>a+x*TR.worth(code),0);o.m=m;return o};
 const nominal=require(D.R+"lb/campaign_commitment.cjs").nominal,counters=(a,b)=>{let M=1;const cut=o=>Object.fromEntries(Object.entries(o.m).map(([x,q])=>[x,Math.round(q/nominal(x,M))]).filter(x=>x[1])),sum=o=>Object.values(cut(o)).reduce((p,q)=>p+q,0);while(Math.max(sum(a),sum(b))>24)M++;return {M,a:cut(a),b:cut(b),na:sum(a),nb:sum(b)}};
 const even=[deal(West.map(f=>[f,.5])),deal([["Mordor",.75],["Rhûn",70000]])],strong=deal(West.map(f=>[f,.75])),K=counters(...even),words=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([x,q])=>q+" "+x).join(", ");
 const tests=c.tests,K2=counters(strong,even[1]);for(const [x,y] of [[K,tests.even],[K2,tests.strong]])if(words(x.a)!==y.counters[0]||words(x.b)!==y.counters[1])c.warn("Scenario 3: the counters differ from the ones in the 400 test battles; run dagorlad_test.cjs again. Now "+words(x.a)+" | "+words(x.b));
 // Three years on: the survivors of the even battle, by the engine's own loss table.
 const R=c.rate,after=[even[0].people*(1-R.spent.dead),(even[1].people-70000)*(1-R.routed.dead-R.routed.missing)],tower=site("home-28"),full=tower.capacity/30,years=7,guard=TR.force(at(["home-28"])).people;
 const way=(a,b)=>Math.round(D.march(a).cost.get(b)),dag=MAPS.FIELDS[0].hex;
 const p=(sys,f,pool)=>price(sys,f,pool),tot=xs=>xs.reduce((a,x)=>a+x[1]*x[2],0),list=xs=>table(["Models","Number","Points each"],xs,"nums")+`<p class="small">Together ${n(tot(xs))} points.</p>`;
 const A1=[["Isildur",1,p("SBG","Gondor","named:Isildur")],["Captains, his three sons",3,p("SBG","Gondor","num:Captain")],["Númenórean warriors with shields",12,p("SBG","Gondor","num")],["Númenórean archers",8,p("SBG","Gondor","numa")]],A2=[["Orc captains",2,p("SBG","Mordor","orc:Captain")],["Orc warriors with shields",24,p("SBG","Mordor","orc")],["Orc archers",12,p("SBG","Mordor","orcbow")],["Warg riders",6,p("SBG","Mordor","warg")]];
 const B1=[["Oropher",1,p("WotR","Greenwood","named:Oropher (Thranduil stand-in)")],["Thranduil",1,p("WotR","Greenwood","named:Thranduil")],["Companies of Wood-elves with glaives",12,p("WotR","Greenwood","wood")],["Companies of Wood-elf archers",6,p("WotR","Greenwood","woodbow")]],B2=[["Ringwraith",1,p("WotR","Mordor","named:Nazgûl")],["Companies of Morannon Orcs with shields",18,p("WotR","Mordor","mor")],["Companies of Orcs with shields",12,p("WotR","Mordor","orc")],["Companies of Orc archers",9,p("WotR","Mordor","orcbow")],["Trolls",3,p("WotR","Mordor","troll")]];
 const C1=[["Gil-galad",1,p("SBG","Lindon","named:Gil-galad")],["Elendil",1,p("SBG","Arnor","named:Elendil")],["Elrond",1,p("SBG","Imladris","named:Elrond")],["Círdan",1,p("SBG","Lindon","named:Círdan")],["Isildur",1,p("SBG","Gondor","named:Isildur")]],C2=[["Sauron",1,p("SBG","Mordor","named:Sauron")],["Morannon Orcs with shields",24,p("SBG","Mordor","mor")],["Mordor Trolls",2,p("SBG","Mordor","troll")]];
 return `<section id="scenarios" class="part"><h2>Part 2 · Scenario book</h2>
<p class="lead">Five scenarios, from one evening to a whole war, and three small fights. Take them in order: each one adds a few rules.</p>
${table(["Scenario","When","Players","Learn"],[["1. The taking of Minas Ithil","March to October 3429","2","Marching, battles, sieges"],["2. The kingdoms alone","March 3429 to February 3431","2 to 3","Depots, winter, hunger"],["3. Dagorlad","One day in 3434","2","The great battle"],["4. The seven-year siege","3434 to 3441","2","Feeding a siege"],["5. The war of the Last Alliance","3429 to 3441","2 to 7","Everything"]],"stack")}

<article class="scn" id="s1"><h3>1. The taking of Minas Ithil</h3>
<p class="small">March to October 3429 · two players · map 1 · one evening</p>
<p>${T} Sauron struck at Gondor before it was ready. He took Minas Ithil and burned the White Tree. Isildur escaped down the river with a seedling of the Tree. Anárion held Osgiliath and for a while drove Sauron back.</p>
${table(heads,[line("Gondor",west1),line("Mordor",east1)],"stack")}
<p class="small">These are the real armies of the opening, but only those near the front, and the host of Núrnen for Sauron. ${O} Copy each army from its faction sheet: soldiers divide evenly between the armies of a place.</p>
<ul><li>Nobody else takes part. Leave out talking (section 10).</li>
<li>Mordor marches first in March. After that both sides write their orders at the same time.</li>
<li>From Minas Anor and Osgiliath, Gondor can reach the city within the month. Sauron himself needs ${way(tower.hex,site("minas-ithil").hex)} days from Barad-dûr, and the host of Núrnen ${way(site("p02c-145,15").hex,site("minas-ithil").hex)}.</li></ul>
${table(["At the end of October","Compared with Tolkien"],[["Sauron holds Minas Ithil and Osgiliath","Sauron does better"],["Sauron holds only Minas Ithil","As it was"],["Sauron holds neither","Gondor does better"]])}</article>

<article class="scn" id="s2"><h3>2. The kingdoms alone</h3>
<p class="small">March 3429 to February 3431 · two or three players · maps 1, 2 and 5 · a weekend</p>
<p>${T} The Alliance was made in 3430, and its host gathered in the north for years after that. This scenario asks what happens if nobody but Elendil comes. ${O}</p>
<ul><li><b>The West:</b> Gondor and Arnor, with all their armies. A third player can take Arnor.</li>
<li><b>Sauron:</b> Mordor, with all its armies. Its allies stay at home.</li>
<li>Arnor and Gondor may cross Enedwaith and Dunland and be fed there. Leave out the rest of section 10.</li>
<li>Osgiliath is ${way(site("tharbad").hex,site("osgiliath").hex)} marching days from Tharbad, longer in winter. Arnor carries food for two months, so build the depots first.</li></ul>
<p>${O} In computer battles with every soldier in one place, Mordor beat Gondor alone every time in 200, and lost to both kingdoms together in 140 of 200. So the question is whether Gondor lasts until Arnor comes.</p>
${table(["At the end of February 3431","Compared with Tolkien"],[["Minas Anor or Osgiliath has fallen","Sauron does better"],["Both stand, Minas Ithil is Sauron's","As it was"],["All three stand","The West does better"]])}</article>

<article class="scn" id="s3"><h3>3. Dagorlad</h3>
<p class="small">3434 · two players · Lost Battles · one evening</p>
<p>${T} In 3434 the host of the Alliance came down the Anduin and met Sauron on the plain before the Black Gate. The battle was long. Oropher attacked too soon and was killed. Amdír's people were cut off and driven into the marshes. In the end the Alliance won, because no one could stand against Gil-galad's spear and Elendil's sword.</p>
<p>No text gives the numbers. ${O} This is an even game:</p>
${table(["","The Last Alliance","Sauron"],[["Who came","Half of each: "+West.join(", "),"Three quarters of Mordor, and 70,000 of Rhûn"],["Soldiers",k(even[0].people),k(even[1].people)],["Strength",k(even[0].strength),k(even[1].strength)],["Counters",K.na+": "+words(K.a),K.nb+": "+words(K.b)],["Leaders","Gil-galad, Elendil, Anárion, Elrond, Oropher, Amdír","Sauron, the Nazgûl"]],"stack")}
<p class="small">One counter of ordinary foot is ${n(500*K.M)} men, of veterans ${n(250*K.M)}, of levies ${n(1000*K.M)}; half that for riders. Trolls are counted in with the heavy foot.</p>
<ul><li><b>Ground.</b> Open plain. Marsh along the edge on the Alliance's right as it faces the Gate. That edge can't be crossed.</li>
<li><b>First move</b> to the Alliance: it attacked. ${T}</li>
<li><b>Why 70,000 of Rhûn?</b> That is about what the land near the Black Gate can feed besides Mordor's own army, if the Northmen let them pass. ${O}</li></ul>
<p><b>How even is it?</b> The computer fought it 200 times without generals: the Alliance won ${tests.even.good}, Sauron ${tests.even.evil}, and ${tests.even.none} had no winner. <b>Our best guess for the real battle</b> is a stronger Alliance, with three quarters of each people (${k(strong.people)}): then it won ${tests.strong.good} of 200. Play that one with Sauron standing at the Gate for a last stand.</p></article>

<article class="scn" id="s4"><h3>4. The seven-year siege</h3>
<p class="small">May 3434 to 3441 · two players · map 1 · several evenings, many of them short</p>
<p>${T} After Dagorlad the Alliance went into Mordor and besieged Barad-dûr for seven years. Many fell to fire and stones from the tower, Anárion among them in 3440. At last Sauron himself came out.</p>
${table(["","The Last Alliance","Sauron"],[["Soldiers",k(after[0])+", as "+Math.ceil(after[0]/D.opening.slotCap)+" armies at Dagorlad",k(after[1])+", in Mordor's towns as you like"],["Holds","Osgiliath, Minas Anor and the rest of Gondor, and depots at Dagorlad","Everything in Mordor. Barad-dûr starts full"]],"stack")}
<p class="small">These are the two armies of scenario 3 after Sauron's defeat there, by the loss table of section 8. The men of Rhûn have gone home. ${O}</p>
<ul><li>The tower is ${way(dag,tower.hex)} marching days from Dagorlad. Everything the camp eats has to follow it there, or come from Mordor's own fields at half harvest.</li>
<li><b>The sum behind the siege.</b> Full, Barad-dûr holds food for ${k(full)} soldiers for one month. The ${n(guard)} who stand there in 3429 live on that for ${Math.floor(full/guard)} months. To last seven years, as in Tolkien, there could be only about <b>${n(Math.floor(full/(12*years)/10)*10)}</b>.</li>
<li><b>Deep vaults.</b> So for this scenario a garrison of up to ${n(guard)} never goes hungry. Anyone above that eats from the stores. ${O} For a harder war for Sauron, leave this rule out, as the engine does: then he must break the ring and bring food in from Núrn.</li>
<li>Sauron may come out in any month (section 9). Here, unlike there, nobody gets back in: if he loses that fight, the tower falls. ${O}</li>
<li>If the Alliance leaves the siege for three months running, it has failed.</li></ul>
${table(["The tower falls","Compared with Tolkien"],[["Before 3441","The Alliance does better"],["In 3441","As it was"],["Later, or never","Sauron does better"]])}</article>

<article class="scn" id="s5"><h3>5. The war of the Last Alliance</h3>
<p class="small">March 3429 onward · two to seven players · all maps · best with the engine</p>
<p>Everything in this book, from the first day. All ${S.groups.length} armies stand where the faction sheets put them.</p>
<ul><li><b>Two players:</b> the West and Sauron. The neutrals answer by the dice of section 10.</li>
<li><b>More players:</b> split them as Gondor; Arnor; the Elves and Khazad-dûm; Mordor; Harad and Umbar; Rhûn and Khand. A seventh person can be referee and speak for the neutrals.</li>
<li><b>At war on the first day:</b> Gondor and Arnor against Mordor. Everyone else has to be asked. Harad, Umbar, Rhûn and Khand are Mordor's allies, but it must call them in.</li>
<li><b>The end</b> is in section 11.</li></ul>
<p>In ten wars the computer played against itself on an earlier version of this start, Minas Anor first fell in the 57th month, by the middle one of the ten. Mordor is much the stronger side at the start, so give Mordor to the newest player. ${O}</p>
<h4>What happened in Tolkien</h4>
${table(["Year","Event"],Object.entries(D.start.ending.canon).map(([y,t])=>[y,t]))}</article>

<h3 id="small" class="newpage">Three small fights</h3>
<p>Moments from the war for a small table. The events are Tolkien's. Forces, tables and goals are ours. Points are this project's 2018 and 2009 lists.</p>
<article class="scn"><h4>The seedling</h4><p class="small">Strategy Battle Game · 120 × 120 cm · Minas Ithil, 3429</p>
<p>The city is lost. Isildur's household runs for the boats with the last seedling of the White Tree.</p>
<div class="two"><div><b>Gondor</b>${list(A1)}</div><div><b>Mordor</b>${list(A2)}</div></div>
<ul><li>Burning houses and walls, with one street from corner to corner. Gondor starts in the middle; the boats are in one corner. Half of Mordor starts on each of the two edges away from the boats.</li>
<li>One model carries the seedling and can't fight with a two-handed weapon. It can hand it to a friend it touches. If the carrier falls, the seedling lies there.</li>
<li>From turn 4, D6 dead Orc warriors come back each turn on a Mordor edge.</li>
<li><b>Gondor wins</b> if both Isildur and the seedling reach the boats. Only one of them: a draw.</li></ul></article>
<article class="scn"><h4>Too soon</h4><p class="small">War of the Ring · 180 × 120 cm · Dagorlad, 3434</p>
<p>Oropher will not wait for Gil-galad's signal. He charges with his own people, in light armour, against the main line.</p>
<div class="two"><div><b>Greenwood</b>${list(B1)}</div><div><b>Mordor</b>${list(B2)}</div></div>
<ul><li>Open ground. Marsh covers the short edge on the Elves' right. Mordor stands across the middle, two formations deep.</li>
<li>Oropher's formation must charge in the first turn if it can.</li>
<li>At the end of each turn from the third, roll a die: on a 5 or 6 Gil-galad gives the signal, and the game ends after one more turn.</li>
<li><b>The Elves win</b> if Thranduil lives, at least half of their companies are left, and they broke a formation. Fewer than a third left: Mordor wins. In between: a draw. In Tolkien, Oropher died, and about a third of his people came home from the war.</li></ul></article>
<article class="scn"><h4>The last fight</h4><p class="small">Strategy Battle Game · 90 × 90 cm · the slopes of Orodruin, 3441</p>
<p>Sauron comes out of his tower. Gil-galad and Elendil fight him; Elrond, Círdan and Isildur stand by.</p>
<div class="two"><div><b>The West</b>${list(C1)}</div><div><b>Sauron</b>${list(C2)}</div></div>
<ul><li>Broken rock, and a slope up to one edge. Sauron starts in the middle, the heroes on the lower edge, the Orcs and Trolls on the upper one.</li>
<li>Sauron must move towards the nearest hero each turn and fight if he can.</li>
<li><b>The West wins</b> if Sauron falls. Count its dead: with two or fewer it did as well as in Tolkien, where Gil-galad and Elendil died.</li>
<li><b>Then,</b> if Isildur lives, ask him what he does with the Ring.</li></ul></article>
</section>`};
