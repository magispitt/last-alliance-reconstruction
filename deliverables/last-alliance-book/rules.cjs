"use strict";
// Part 1, the rulebook. The words are ours; every number comes from the engine through c (see build.cjs).
module.exports=c=>{const {n,H,T,O,row,table}=c;return `
<section id="start" class="part"><h2>Part 1 · Rulebook</h2>
<p class="lead">You command a people, or a side, through the war of the Last Alliance: from March S.A. 3429, when Sauron is about to strike at Gondor, to the fall of the Dark Tower or of the West. You move armies month by month, keep them fed, and fight the battles they meet on your own table.</p>

<h3>1. Three ways to play</h3>
<ul>
<li><b>With the engine.</b> The computer map does the marching, food, sieges and losses. You give orders and play the battles, or let it settle them. Choose “War of the Last Alliance” on its first page. This book then explains why things happen.</li>
<li><b>By hand.</b> Use the maps and record sheets in this book, two or more players, and dice. The boxes marked <em>By hand</em> give shortcuts, so nobody has to count rations. Start with scenario 1.</li>
<li><b>Only a battle.</b> Go straight to Dagorlad (scenario 3) or to the three small fights at the end of part 2.</li>
</ul>
<p>For battles you need the rules you already own. We name three and copy none of them: <b>Lost Battles</b> by Philip Sabin for great battles, <b>War of the Ring</b> (2009) for middling ones, and the <b>Strategy Battle Game</b> for small ones. No other game is needed: the quick battle in section 8 settles any fight with three dice.</p>
<div class="key"><b>Where a number comes from</b><p>${H} from historical armies. ${T} from Tolkien. ${O} our own estimate or choice, made for the game. Part 6 lists the evidence. Tolkien gives no size for any army in this war, so <b>every army size here is an estimate</b>.</p></div>

<h3>2. A month</h3>
<p>One turn is a month of ${c.month} days. All sides act at the same time.</p>
<ol class="steps">
<li><b>Orders.</b> Talk, make offers, then give every army its order.</li>
<li><b>March.</b> Armies move. Enemies who meet, stop.</li>
<li><b>Fight.</b> Settle each meeting: battle, siege or stepping back.</li>
<li><b>Harvest.</b> Every town that isn't besieged brings in its month's food.</li>
<li><b>Eat.</b> Garrisons first, then armies near a town or depot, then armies on what they carry.</li>
<li><b>Lose and recover.</b> Hunger, sickness, then the scattered and wounded who come back.</li>
<li><b>Sieges.</b> Garrisons with nothing left to eat give up. Next month begins.</li>
</ol>

<h3>3. Armies</h3>
<p>An army is up to ${n(c.slot)} people, animals and engines that march together. ${O} Bigger forces are several armies in one place. A soldier is always in one of four states:</p>
${table(["State","What it means"],[["Fit","Fights and marches"],["Scattered","Lost touch in a defeat or from hunger. Back after ${1} month with food"],["Hurt","Wounded or sick. Wounded are back after 2 months with food, sick after 1"],["Gone","Dead or missing"]].map(r=>r.map(x=>x.replace("${1}","1"))))}
<p>The month of the battle doesn't count towards recovery. ${O} <b>Nobody is replaced.</b> Every people starts with all the soldiers it could raise, and has no more to come.</p>
<p>Troops come in three grades: <b>veteran</b> (guards, household men, knights), <b>ordinary</b> (most soldiers, and every Orc) and <b>levy</b> (militia and wild men). ${O}</p>

<h3>4. Marching</h3>
<p>A hex on the map is 12 miles. An army has <b>${c.month} marching days a month, but only ${c.winter} in December, January and February</b>. ${H} Entering a hex costs days:</p>
${table(["Land","Days"],[["Open land",c.cost.open],["Forest, hills, tundra",c.cost.forest],["Marsh, desert, wasteland",c.cost.wetland],["Mountains",c.cost.mountain],["Sea and lakes","No way across"]])}
<p><b>Great rivers.</b> Crossing the Anduin, Lune, Gwathló or Isen takes ${c.river} more days to gather boats or build a bridge. ${H} There is no delay at a town that stands on the bank, nor at the Fords of Isen and the ford of the Carrock. Hold Osgiliath and you hold the bridge.</p>
<p><b>Whose land.</b> You may cross your own, allied, enemy and empty land. Neutral land needs leave (section 10).</p>
<p><b>Stop</b> when you meet an enemy army, or reach an enemy fortress or a town with a garrison.</p>
<div class="hand"><b>By hand</b><p>Use the printed maps. A line joins two places; the number on it is the days it takes, worked out by the engine from the land it crosses. A dashed blue line crosses a great river and has the ${c.river} days in it. Spend ${c.month} days a month (${c.winter} in winter) and write down the days left on a line you haven't finished. Enemies who meet on a line fight where they meet.</p></div>

<h3>5. Food</h3>
<p>Armies win this war by eating. A person eats one ration a day, a horse or beast ${c.beast}, an engine nothing. ${O}</p>
<ul>
<li><b>In a town or depot of your own side</b> an army eats from its stores.</li>
<li><b>Near one</b>, within ${c.near} hexes (100 km), supply trains bring the food. A tenth is eaten on the way for every 100 km. ${H}</li>
<li><b>Further off</b>, an army eats what it carries: ${c.carry} days, about two months. ${O}</li>
</ul>
<p>Trains cross enemy land, but not past an enemy army, fortress or garrison. An army facing the enemy gets no trains. Besiegers in camp do, the besieged don't.</p>
<p><b>Depots.</b> An army can build one where it stands: on its own side's land, on enemy land it holds, or on neutral land with leave. A chain of depots, each at most ${c.chain} hexes from the next, carries food forward, and the same tenth per 100 km is lost on the whole way. An enemy who takes a depot takes the food in it, or burns it.</p>
<p><b>Towns you capture</b> give half their harvest, from the month after. ${O} A freed town goes back to the ally who held it when the war began.</p>
<div class="hand"><b>By hand</b><p>Count in soldiers fed, not rations. Each town on the faction sheets <b>feeds</b> so many a month, and each army <b>eats</b> as many as its people plus two for every horse and beast.</p>
<ul><li>A town feeds armies in it, and armies within 10 days' march. For those, count a tenth more.</li>
<li>Each depot in a chain must be within 25 days of the last. For every link, count a fifth more.</li>
<li>A town feeds no more than its number. Food it doesn't use isn't saved, except in a fortress (section 9).</li>
<li>An army that isn't fed uses one of its two months' food. Tick the box on its record. It fills both again after a month in reach of enough food.</li>
<li>To build a depot, an army stands still for the rest of the month. It is ready next month.</li></ul></div>

<h3>6. Hunger, sickness, recovery</h3>
<p><b>Hunger.</b> An army that goes a whole month without food loses <b>${c.hunger}%</b> of its fit soldiers. Half are gone for good; half are scattered and come back once fed. Part of a month without food costs part of that. ${H} for the ${c.hunger}%, ${O} for the half.</p>
<p>A garrison, or an army shut in a siege, loses ${c.siegeHunger}% instead, all of them scattered. An army may march hungry, at ${c.siegeHunger}% more for a whole month of it.</p>
<p><b>Camp sickness.</b> When ${n(c.crowd)} or more of one side stand still together all month, away from their own towns, ${c.sick}% of them fall ill. ${H} One in ten of the sick dies. ${O} Elves and Dwarves don't fall ill. ${T}</p>
<p class="ex"><b>So</b> a great army must move, fight or go home. Sitting still kills more than a skirmish does.</p>

<h3>7. Meeting the enemy</h3>
<p>When armies meet, each side picks a stance: <b>attack</b>, <b>stand</b> or <b>avoid</b>. Then look here. The idea comes from <em>Domains at War</em>.</p>
${table(["Both know of the other","Enemy attacks","Enemy stands","Enemy avoids"],[["You attack","Pitched battle","Pitched battle","You catch its rearguard"],["You stand","Pitched battle","No battle","No battle"],["You avoid","It catches your rearguard","No battle","No battle"]],"grid")}
${table(["You were seen first, or saw first","Result"],[["You see them, they don't see you, and you attack","You fall on them by surprise. If they meant to avoid you, you catch their rearguard"],["They attack without seeing you, and you stand","Ambush: you surprise them"],["Neither sees the other, and one attacks","The vanguards run into each other"],["Anything else","No battle. A side that avoids steps back one hex"]])}
<p><b>Who sees whom.</b> The engine scouts for you and shows only what your side knows. An army of up to 120 people sees 2 hexes, up to 600 sees 4, up to 3,000 sees 6, larger ones 8.</p>
<div class="hand"><b>By hand</b><p>Everyone sees the map, so both sides know of the other. For hidden armies, a referee keeps the true map and each player writes orders.</p></div>
<p><b>Which game.</b> Take the first that fits:</p>
<ol><li>Either side has ${c.sbgMax} models or fewer: <b>Strategy Battle Game</b>.</li><li>Each side fills at least ${c.lbMin} counters: <b>Lost Battles</b>.</li><li>Otherwise: <b>War of the Ring</b>.</li></ol>
<p>One model is one soldier. If you don't own that many, field up to 1,500 points a side in the Strategy Battle Game or 10,000 in War of the Ring, each side by itself. That game then settles only its own skirmish, not the whole battle.</p>

<h3>8. Battle and after</h3>
<p><b>Lost Battles.</b> Make counters of equal size, so that the larger side has 16 to 24. A counter of ordinary foot is twice as many men as a veteran one, and half as many as levies; riders count double. In the end, count losses from the state of each counter: ${O}</p>
${table(["Counter at the end","Dead","Wounded","Missing","The rest"],c.rates)}
<p><b>The other games</b> count models lost on the table one for one. The loser's are shared out in the proportions of the “routed” row, the winner's in those of “spent”.</p>
<h4>The quick battle</h4>
<p>To settle a battle without playing it, compare strength. The faction sheets give the strength of every force: one ordinary foot soldier is 1. Add the best general's bonus. A side that waits on hills counts ${c.hills}% more, behind a river ${c.bank}%, in a mountain pass ${c.pass}%. Roll three dice:</p>
${table(["Stronger side has",...c.quick.map(q=>q[0]+"×")],[["It wins on",...c.quick.map(q=>q[1]+" or less")]],"grid")}
<p>The loser fares like the “routed” row and the rest of its army is scattered. The winner fares like “spent”, times the loser's strength divided by its own, and the rest stay fit. ${O}</p>
<h4>Afterwards</h4>
<ul>
<li><b>The loser goes back</b> one hex the way it came, or towards its nearest town. With no safe way, it breaks up and makes for the nearest friendly place within 30 hexes, losing a tenth per 100 km and all its engines. With no such place, it surrenders.</li>
<li><b>Pursuit.</b> A fleeing army can be caught once a month, by everyone who can reach it.</li>
<li><b>Caught with nobody fit</b>, an army loses half its people as prisoners. ${H}</li>
<li><b>Prisoners</b> go home when the army or town that holds them is beaten or taken, or when there is peace.</li>
<li><b>Named heroes</b> can fall in a battle you play. Sauron can only be scattered.</li>
</ul>
<div class="hand"><b>By hand</b><p>The loser goes back along the line it came by, to the nearest place its side holds, and loses a tenth on the way if that is more than 10 days.</p></div>

<h3>9. Sieges</h3>
<p>A town without a fortress falls to the first enemy army that enters it, unless someone fights for it. A fortress must be besieged.</p>
<ul>
<li><b>Shut the gates.</b> The defenders may refuse battle. Only as many stay as the stores feed for half a year; the rest fall back before the gates close.</li>
<li><b>Each month the besiegers choose:</b> wait, storm, or leave. Some armies may leave while others stay. A storm is a pitched battle against men behind walls.</li>
<li><b>Each month the garrison may come out</b> and fight. If it loses, it goes back in.</li>
<li><b>Relief.</b> A friendly army that arrives brings on a battle.</li>
<li><b>Hunger.</b> After a whole month with nothing to eat, the garrison surrenders.</li>
</ul>
<p>A fortress can store a year of food for its first garrison and keeps a quarter of that back for its own men, whoever else is hungry. ${H}</p>
<div class="hand"><b>By hand</b><p>Each fortress has two numbers on its sheet: the food it <b>opens with</b> and what it can hold when <b>full</b>, in soldiers fed for a month. Each month out of siege, add what its town feeds and nobody ate, up to full. In a siege, take off what the garrison eats. In a quick battle, count men behind walls at double strength. ${O}</p></div>

<h3>10. Talking to other peoples</h3>
<p>Ask for one thing at a time. Roll two dice, add the people's <b>goodwill</b> towards you (−2 to +2), what you ask for, and up to three reasons:</p>
<div class="two">${table(["You ask","Add"],[["Leave to march through","0"],["Leave to march and be fed","−1"],["Truce","0"],["Alliance","−3"],["Join a war","−3"]])}
${table(["Reason","Add"],[["You share a threat","+2"],["You share an interest","+1"],["You can protect them","+1"],["You offer something fair","+1"],["The war is far away","−1"],["It puts them at risk","−1"],["An old grievance","−2"],["You broke your word before","−2"],["You could crush them, and say so","+3, and −1 goodwill"]])}</div>
${table(["Total","Answer"],[["2 or less","No, and −1 goodwill"],["3 to 5","No"],["6 to 8","Yes, with a limit they name"],["9 to 11","Yes"],["12 or more","Gladly, and +1 goodwill"]])}
<ul>
<li><b>Allies aren't at war for you</b> until they agree to join. Each time one refuses, its chance is halved. That fades over a year, and at once if an enemy enters its land.</li>
<li><b>A neutral who lets you through also feeds you</b> when asked for both.</li>
<li><b>Good and Evil never negotiate.</b> A people of Men that is losing may submit: its war ends, and the victor may cross its land and be fed there. Elves, Dwarves, Orcs, Sauron and the Númenórean kingdoms never do. ${O}</li>
<li><b>Sauron's side may attack neutrals.</b> The West doesn't.</li>
<li><b>A people that has lost every town</b> joins an ally, who feeds and commands it. With no ally it makes a last attack on its nearest lost town, then lays down its arms.</li>
</ul>

<h3>11. How the war ends</h3>
<p>There are no points. The game compares your war with Tolkien's. It has run its course when one of these is true, and you may play on: ${O}</p>
<ul>
<li><b>Barad-dûr has fallen.</b> It has been out of Sauron's hands for 6 months, and Mordor has fewer soldiers than its enemies have in its land. In Tolkien: 3441.</li>
<li><b>The kingdoms have fallen.</b> Gondor and Arnor have held no town for 6 months, and no Elves stand outside their own lands.</li>
<li><b>The war has died down.</b> Three years without a battle, a siege or a captured town.</li>
</ul>

<h3>12. A month, played out</h3>
<p>${c.example}</p>
</section>`};
