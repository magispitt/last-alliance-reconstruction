/* War of the Ring's battle scenario (1st edition rulebook, 2009, pp. 76-81), summarised in our own words: three objectives
   times three set-ups, nine battles in all. The book rolls or agrees on both; which campaign situation suggests which is a
   gameplay choice, not a rule of the book. One named battle stands beside them, the fan-made Gwathló: it is offered only
   when a campaign battle matches it, with whatever armies and points the campaign brings. */
(function(root){
"use strict";
const LATER=["Formations that do not fit, or that you keep back, are reinforcements. At the end of its own Move phase, once everything else has moved, a side may bring on any of them."];
const ENTER="To come on, a formation puts one company against the edge and makes a normal move with it (not At the Double). The rest form up around that company, and the formation does nothing more that turn but fight if it is charged. Without room it waits for the next turn.";
const EDGE="Reinforcements come on from their side's own edge.",FIRST="The side that set up first decides who has priority in turn 1.";
// Listed in the order of the book's D6 tables: 1-2, 3-4, 5-6.
const DEPLOY=Object.freeze({
 shieldwalls:{name:"Shieldwalls",page:"79",rules:["The table is split along its length, so the armies face each other from the long edges. Roll off: the winner decides who sets up first.","The first side picks a long edge and sets up within 12\" of it. The other sets up anywhere in the opposite half.",FIRST,...LATER,EDGE,ENTER]},
 pass:{name:"Battle for the Pass",page:"80",rules:["The table is split across its width, so the armies face each other from the short edges. Roll off: the winner decides who sets up first.","The first side picks a short edge and sets up within 18\" of it. The other sets up anywhere in the opposite half.",FIRST,...LATER,EDGE,ENTER]},
 maelstrom:{name:"Maelstrom of Battle",page:"80",rules:["Number the table edges 3 to 6. Nobody starts on the table.","At the end of its own Move phase each side rolls a D6 for every formation still to come. On 3 to 6 it comes on from the edge with that number. On 1 or 2 it waits and rolls again next turn.",ENTER,"Roll for priority in turn 1."]}
});
const SCENARIOS=Object.freeze([
 {id:"high-ground",name:"The High Ground",page:"77",setup:["Before set-up, agree on one hill, building or other feature, or roll for one, and put the objective marker in it."],special:[],
  win:["10 victory points for the side that holds the marker at the end: it has a formation within 3\" and the enemy has none.","When both have one there, infantry beats cavalry and monsters, and cavalry beats monsters. If the best on both sides are of the same type, nobody holds it. Monsters never take it from an enemy who is there."]},
 {id:"prize",name:"Seize the Prize",page:"78",setup:["Before set-up, roll off. The winner places the first of 5 prize markers, then take turns. None may lie in impassable ground or within 9\" of a table edge or another marker."],
  special:["A formation that touches a marker carries it.","If the carrier loses a fight, an enemy formation from that fight takes the marker. If it is wiped out in any other way, the marker drops where it stood."],win:["5 victory points for every marker your side carries at the end."]},
 {id:"swords",name:"The Field of Swords",page:"78",setup:[],special:["If you both like, each side secretly draws one of the three ways to score below and scores only by that one. Show them at the end."],
  win:["Kingslayer: 4 victory points for killing the enemy leader, and 1 more for every enemy hero killed.","Battle Flags: 1 for every enemy banner bearer killed.","To the Death: 1 for every 3 enemy companies destroyed, rounded up."]}
]);
const GWATHLO=Object.freeze({id:"gwathlo",name:"Battle of the Gwathló",fan:true,
 why:"Sauron's side meets Elves, Númenóreans or their allies on the Gwathló",source:"Fan-made: from the War of the Ring Unofficial Second Edition narrative scenarios, pp. 41 to 42. Summarised.",
 parts:[["Set-up",["Table: 6' by 6'. A river 12\" wide runs across the middle from side to side. It can only be crossed at three fords, each 9\" wide.","Sauron's side sets up first, within 18\" of the southern edge. The other side then sets up within 12\" of the northern edge.","The northern side keeps a flanking force back, Númenóreans if it has any. It comes on in turn 3 from a side edge, between the river and the southern corner.","Roll for priority in turn 1."]],
  ["Special rules",["Only if Sauron himself fights: his formations within 12\" of him re-roll failed rolls To Hit, and his Inspiring Leader rule reaches the whole table. Roll a D6 for each wound he takes: on a 6 he leaves the field."]],
  ["Who wins",["Sauron's side wins when fewer than a third of the enemy's companies are left.","The other side wins when it holds all three fords at the end of a turn: a company within 3\" of each and no enemy within 3\".","Both in the same turn is a draw. There is no turn limit."]]]});
// The one named battle that fits these facts, or null.
const named=f=>f.gwathlo&&!f.sallying&&!f.walls&&!/^rearguard/.test(f.cls??"")?GWATHLO:null;
// Three places in the rulebook's later battles: only their ground is borrowed, for the table.
const TABLES=Object.freeze({isen:{from:"Fords of Isen",page:"248-249",text:"a river about 24\" wide across the middle, crossed only at three fords, each about 10\" wide."},moria:{from:"Battle of Khazad-dûm",page:"304-305",text:"a cavern with impassable rock walls, rows of pillars, a doorway in the middle of every edge and a stone dais at one long edge."},lorien:{from:"Siege of Lothlórien",page:"288-289",text:"woods over the whole table with gaps of 9\" to 12\" between them, and a stream through one half."}});
const table=f=>f.place==="moria"&&(!f.walls||f.sallying)?null:TABLES[f.place]??null;
const byId=id=>id===GWATHLO.id?GWATHLO:SCENARIOS.find(x=>x.id===id)??null;
// The book's tables: a D6 for the objective and a D6 for the set-up.
const third=d=>Math.floor((d-1)/2),roll=(objective,setup)=>({id:SCENARIOS[third(objective)].id,deploy:Object.keys(DEPLOY)[third(setup)]});
// facts: EVSPlay.fieldFacts. Returns {id, deploy, why}.
function suggest(f){
 const out=(id,deploy,why)=>({id,deploy,why});
 if(f.sallying)return out("swords","shieldwalls","the garrison comes out against the besiegers");
 if(f.walls&&f.holder!==null)return out("high-ground","pass","the fight is for a fortress");
 if(["rearguard-action","rearguard-envelopment"].includes(f.cls))return out("prize","pass","one army is trying to get away with what it carries");
 if(["ambush","envelopment","deep-envelopment"].includes(f.cls)||f.surprised.some(Boolean))return out("swords","maelstrom","one army is caught by surprise");
 if(["meeting-engagement","skirmish"].includes(f.cls))return out("prize","maelstrom","the armies run into each other on the march");
 if(f.terrain==="mountain")return out("high-ground","pass","the armies meet in the mountains");
 if(f.water==="river"&&f.defender!==null)return out("high-ground","shieldwalls","one army holds a river crossing");
 if(f.town&&f.defender!==null)return out("high-ground","shieldwalls","the fight is for a town");
 if(f.terrain==="forest"||f.terrain==="wetland")return out("swords","pass","there is little room to manoeuvre in "+(f.terrain==="forest"?"woods":"marshland"));
 if(f.terrain==="hills")return out("high-ground","shieldwalls","the armies meet among hills");
 return out("swords","shieldwalls","the armies meet on open ground");
}
// The page of rules for one battle, as titled lists.
function sheet(c){
 if(c.id===GWATHLO.id)return {title:GWATHLO.name+" (fan-made)",source:GWATHLO.source,parts:GWATHLO.parts};
 const x=byId(c.id),d=DEPLOY[c.deploy];if(!x||!d)throw Error("Unknown War of the Ring scenario");
 return {title:x.name+", "+d.name,source:"War of the Ring rulebook, 1st edition, pp. 76 to 81. Summarised.",
  parts:[["Set-up",["Table: 6' by 4' for 1,000 to 2,000 points a side, larger for bigger armies. That size takes four or five pieces of terrain. Agree what each one does before you start.",...x.setup,...d.rules,"A formation may start in a defensible feature only if all of it lies in its set-up area."]],["Special rules",x.special],
   ["Who wins",[...x.win,"The game lasts 8 turns. Formations in disorder at the end count as destroyed and hold nothing. The most victory points win, and a tie is a draw.","A side with nobody left on the table or still to come loses at once, whatever the points.","In a bigger game you can play two or all three objectives together and add up the points."]]].filter(([,l])=>l.length)};
}
root.EVSWotRScenarios=Object.freeze({SCENARIOS,DEPLOY,byId,roll,suggest,named,table,sheet});
})(globalThis);
