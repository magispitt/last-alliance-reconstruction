/* War of the Ring scenarios (1st edition rulebook, 2009, pp. 76-81 and 244-305), summarised in our own words so that a
   campaign battle can be laid out and won by them. What a scenario needs from named heroes is left out or given to the
   army's leader. Which campaign situation suggests which scenario is a gameplay choice, not a rule of the book. */
(function(root){
"use strict";
const third=x=>x+" is broken: at the end of a turn less than a third of its companies are left";
// Set-ups of the book's general battle, for the three objectives below.
const DEPLOY=Object.freeze({
 shieldwalls:{name:"Shieldwalls",page:"79",rules:["The table is split along its length. Roll off: the winner decides who sets up first.","The first side picks a long table edge and sets up within 12\" of it. The other sets up anywhere in the opposite half.","The side that set up first decides who has priority in turn 1. Reinforcements come on from each side's own edge."]},
 pass:{name:"Battle for the Pass",page:"80",rules:["The table is split across its width, so the armies face each other down its length. Roll off: the winner decides who sets up first.","The first side takes one end of the table and sets up within 18\" of that edge. The other sets up anywhere in the opposite half.","The side that set up first decides who has priority in turn 1. Reinforcements come on from each side's own edge."]},
 maelstrom:{name:"Maelstrom of Battle",page:"80",rules:["Number the table edges 3 to 6. Nobody starts on the table.","At the end of its Move phase each side rolls a D6 for every formation still to come: on 1 or 2 it waits, on 3 to 6 it comes on from the edge with that number.","Roll for priority in turn 1."]}
});
// roles: what the two sides are, a first. leaves: this role wins by getting away, so the enemy is left holding the field.
const SCENARIOS=Object.freeze([
 {id:"swords",name:"The Field of Swords",page:"78",points:true,general:true,table:"6' by 4'",turns:8,setup:()=>[],special:()=>[],
  win:()=>["4 victory points for killing the enemy leader, and 1 for every enemy hero killed.","1 for every enemy banner bearer killed.","1 for every 3 enemy companies destroyed, rounded up."]},
 {id:"high-ground",name:"The High Ground",page:"77",points:true,general:true,table:"6' by 4'",turns:8,setup:()=>["Before set-up, agree on one hill, building or other feature and put a marker in it."],special:()=>[],
  win:()=>["10 victory points for the side that holds the marker at the end: it has a formation within 3\" and the enemy has none.","When both have one there, infantry beats cavalry and monsters, and cavalry beats monsters. Otherwise nobody holds it."]},
 {id:"prize",name:"Seize the Prize",page:"78",points:true,general:true,table:"6' by 4'",turns:8,setup:()=>["Before set-up, roll off and take turns to place 5 prize markers, none in impassable ground or within 9\" of a table edge or another marker."],
  special:()=>["A formation that touches a marker carries it. If it loses a fight, an enemy formation from that fight takes the marker. If it is destroyed in any other way, the marker drops where it stood."],win:()=>["5 victory points for every marker carried at the end."]},
 {id:"fords",name:"River crossing",from:"The Fords of Isen",page:"248-249",roles:["Holds the river","Attacks across it"],table:"10' by 6'",turns:null,
  setup:(a,b)=>["A river about 24\" wide runs across the middle of the table. It can only be crossed at three fords, each about 10\" wide.",a+" sets up first, on both banks if it likes, and has priority in turn 1.",b+" sets up on its own half, not within 12\" of the enemy. It may keep a flanking force back, which comes on from a side edge in turn 2.",a+" may keep a relief force back, which comes on from its own edge in turn 3."],
  special:()=>["A formation that loses a fight while touching a ford takes D6 more hits, unless it rolled a steadfast result."],
  win:(a,b)=>[a+" wins when "+third(b)+".",b+" wins when it holds all three fords at the end of a turn: a company within 3\" and no enemy within 3\".","Both in the same turn is a draw."]},
 {id:"city-river",name:"City on a river",from:"Battle for Osgiliath",page:"266-267",roles:["Holds the city","Attacks across the river"],table:"10' by 6'",turns:6,
  setup:(a,b)=>["A deep river splits the table, with one bridge and several ferry points. Ruins and buildings stand on both banks and give +3 Defence.","Pick four buildings, two on each bank. With the bridge they are the five objectives.",a+" sets up first, on the bridge or its own bank. "+b+" sets up on the other bank, not within 12\" of the river or of an enemy.","Roll off for priority in turn 1."],
  special:()=>["A formation that moves along a road for its whole move goes 2\" further.","A formation touching a ferry point at the end of the Charge phase may cross. The companies that do not fit within 6\" of the far bank stay behind as a formation of their own.","If an enemy is within 3\" of the landing, one company must win a fight there first, against up to two."],
  win:()=>["After turn 6 the side with more objectives wins. A building belongs to the formation inside it, the bridge to the side with more companies on it."]},
 {id:"escape",name:"Fighting retreat",from:"Uglúk's Last Stand",page:"254-255",roles:["Trying to get away","In pursuit"],leaves:"a",table:"8' by 4'",turns:null,
  setup:(a,b)=>[a+" sets up first, in one half of the table. It chooses the formation that carries what must be saved (its leader, its baggage or its prisoners), at least 48\" from the far short edge.",b+" sets up anywhere, not within 12\" of the enemy.",a+" may keep one formation back, which comes on from any edge in turn 3."],
  special:(a)=>["The formation with the burden moves 1\" less.","At the start of its Move phase "+a+" may pass the burden to a formation within 6\" on a D6 roll of 3 or more. Both then move at half rate, even if it fails.","If the carriers are destroyed, leave a marker. The next formation of "+a+" to touch it takes it up."],
  win:(a,b)=>[a+" wins when the formation with the burden leaves by the far short edge in a normal move.",b+" wins when "+third(a)+". If its own leader has been killed, this is only a draw."]},
 {id:"ambush",name:"Ambush",from:"Disaster at Gladden Fields",page:"300-301",roles:["Walks into the ambush","Lies in wait"],leaves:"a",table:"8' by 6'",turns:null,
  setup:(a,b)=>["The short edge "+a+" is heading for is lined with a river and marsh (difficult ground) with a few 6\" paths through it. Woods stand at the other end: each holds 3 companies and gives +2 Defence.",a+" sets up first, within 12\" of the wooded short edge.",b+" sets up anywhere else, not within 12\" of the enemy, and has priority in turn 1.","Nobody may use the Ambushers rule."],
  special:(a)=>["Every formation of "+a+" may use its leader's Courage."],
  win:(a,b)=>[a+" wins when its leader reaches the far short edge.",b+" wins when that leader is killed. An army without a hero names a captain as its leader."]},
 {id:"walls",name:"Before the gates",from:"Dáin's Last Stand",page:"290-291",roles:["Holds the fortress","Attacks it"],table:"6' by 8'",turns:8,
  setup:(a,b)=>["The gates stand in the middle of one short edge. A few fortified ruins in front of them each hold 4 companies and give +3 Defence.",a+" sets up first, within 60\" of the gates' edge, and has priority in turn 1.",b+" sets up within 24\" of the opposite edge."],
  special:(a)=>[a+" may re-roll failed Courage tests, and counts as steadfast when it loses a fight within 18\" of the gates.",a+" may give three formations Bane Weapons, choosing the kind before set-up."],
  win:()=>["After turn 8 the side with more companies within 18\" of the gates wins. If it is a tie, play one more turn; if it still is, the battle is a draw."]},
 {id:"sortie",name:"The garrison rides out",from:"The Relief of Helm's Deep",page:"256-257",roles:["Comes out of the fortress","Besieges it"],table:"8' by 6'",turns:null,
  setup:(a,b)=>["The fortress runs along one short edge.",a+" sets up first, within 12\" of the walls. A relief army, if there is one, sets up within 24\" of the far corner.",b+" sets up anywhere, not within 6\" of an enemy."],
  special:(a,b)=>[a+" has priority in the first two turns.","In turn 1 "+b+" has -1 Fight and -1 Courage and gets no bonus for pikes."],
  win:(a,b)=>["Either side wins when, at the end of a turn, less than a quarter of the enemy's companies are left.",b+" also wins by killing three of the enemy's four best heroes, if it has that many."]},
 {id:"ruins",name:"Fight for the town",from:"Cair Andros",page:"286-287",roles:["Holds the town","Attacks it"],table:"6' by 4'",turns:6,
  setup:(a,b)=>["Ruins and low walls are scattered over the table, with a crossroads in the middle. Divide it into four quarters.",a+" sets up first, with at least two formations in every quarter if it has that many.",b+" sets up along one short edge, in the shallows of a river if there is one (difficult ground), and has priority in turn 1."],
  special:(a,b)=>[b+" may re-roll failed Courage tests."],
  win:()=>["After turn 6 the side with more quarters wins. A quarter belongs to a side that has a company in it when the enemy has none.","If they are level, the crossroads decide."]},
 {id:"forest",name:"Battle in the woods",from:"The Siege of Lothlórien",page:"288-289",roles:["Holds the forest","Attacks into it"],table:"6' by 8'",turns:null,
  setup:(a,b)=>["Woods cover the table with gaps of no more than 9\" to 12\" between them. Each holds 2 to 6 companies. A stream (difficult ground) runs through one half.",b+" sets up first, within 18\" of one short edge, and may put part of its army within 12\" of one long edge.",a+" sets up within 18\" of the other short edge and has priority in turn 1."],
  special:(a)=>[a+" may hide up to five formations as Ambushers. Write down where they are.",a+" adds 1 to its priority rolls."],
  win:()=>["Either side wins when "+third("the enemy")+". Both in the same turn is a draw."]},
 {id:"halls",name:"Battle under the mountain",from:"The Battle of Khazad-dûm",page:"304-305",roles:["Holds the halls","Breaks into them"],table:"8' by 4'",turns:8,
  setup:(a,b)=>["The table is a cavern with rock walls (impassable), rows of pillars and a doorway in the middle of every edge. A stone dais, about 36\" by 12\", stands at one long edge.",a+" sets up first, every company within 12\" of a doorway.",b+" sets up anywhere, not within 8\" of an enemy.","Roll off for priority in turn 1."],
  special:(a,b)=>["A formation of "+a+" that touches the dais has +2 Defence and counts as steadfast when it loses a fight.","After set-up "+b+" may swap one of its formations with an enemy one that is no larger and not on the dais."],
  win:(a,b)=>[b+" wins when it holds all four doorways at the end of a turn: a formation within 6\" and no enemy within 6\".",a+" wins by killing the enemy leader, or when turn 8 ends without that."]},
 {id:"last-stand",name:"Battle to the death",from:"Battle of the Pelennor Fields",page:"278-281",table:"8' by 10'",turns:null,
  setup:()=>["Open ground. Both armies set up on opposite sides; the side that comes at the other has priority in turn 1.","Formations that do not fit come on from their own edge, in turn 3 or later."],special:()=>[],
  win:()=>["Either side wins when "+third("the enemy")+", counting those still to come on. Both in the same turn is a draw.","A side that has lost more than half of its named heroes can only draw."]}
]);
const byId=id=>SCENARIOS.find(x=>x.id===id)??null;
const HALLS=new Set(["home-18","home-33"]); // Khazad-dûm and Gundabad
// facts (EVSPlay.fieldFacts): cls, sallying, walls, town, site, terrain, water, defender, surprised [bool,bool], withdrawing.
// Returns {id, deploy, a, why}; a is the side that takes the first role.
function suggest(f){
 const d=f.defender,s=f.surprised[0]?0:f.surprised[1]?1:null,out=(id,why,a=d,deploy="shieldwalls")=>({id,deploy,a:a??0,why});
 if(f.sallying)return out("sortie","the garrison comes out against the besiegers",d===null?0:1-d);
 if(f.walls&&f.holder!==null)return HALLS.has(f.site)?out("halls","the fight is for halls under a mountain",f.holder):out("walls","the fight is for a fortress",f.holder);
 if(["rearguard-action","rearguard-envelopment"].includes(f.cls))return out("escape","one army is trying to get away",f.withdrawing??s??0);
 if(["ambush","envelopment","deep-envelopment"].includes(f.cls)||s!==null)return out("ambush","one army is caught by surprise",s??0);
 if(["meeting-engagement","skirmish"].includes(f.cls))return out("prize","the armies run into each other on the march",0,"maelstrom");
 if(f.water==="river"&&d!==null)return f.town?out("city-river","the fight is for a town on a river"):out("fords","one army holds a river against the other");
 if(f.town&&d!==null&&d===f.holder)return out("ruins","the fight is for a town");
 if(f.terrain==="forest"&&d!==null)return out("forest","one army holds a forest");
 if(f.terrain==="mountain")return out("high-ground","the armies meet in the mountains",0,"pass");
 if(f.terrain==="hills")return out("high-ground","the armies meet among hills",0);
 if(["forest","wetland"].includes(f.terrain))return out("swords","there is little room to manoeuvre in "+(f.terrain==="forest"?"woods":"marshland"),0,"pass");
 return out("swords","the armies meet on open ground",0);
}
// The page of rules for one battle, as titled lists. label: the names of side 0 and side 1.
function sheet(c,label){
 const x=byId(c.id);if(!x)throw Error("Unknown War of the Ring scenario");const a=label[c.a],b=label[1-c.a],D=x.general?DEPLOY[c.deploy]:null;
 return {title:x.name+(D?", "+D.name:""),source:"War of the Ring rulebook, 1st edition, "+(x.from?x.from+", p. "+x.page:"pp. "+x.page+(D?" and "+D.page:""))+". Summarised, and fitted to your armies.",
  parts:[["Set-up",["Table: about "+x.table+(x.general?" for 1,000 to 2,000 points a side, larger for more.":" in the book. Scale it to your armies."),...x.setup(a,b),...(D?D.rules:[])]],["Special rules",x.special(a,b)],
   ["Who wins",[...x.win(a,b),x.turns?"The game lasts "+x.turns+" turns."+(x.points?" Formations in disorder at the end count as destroyed. The most victory points win, and a tie is a draw.":""):"Play until one side has won.","A side with nobody left on the table or still to come has lost."]]].filter(([,l])=>l.length)};
}
// Who holds the field: a side that wins by getting away leaves it to the enemy.
function field(c,winner){if(winner===null)return null;const x=byId(c.id);return x.leaves&&winner===c.a?1-winner:winner}
root.EVSWotRScenarios=Object.freeze({SCENARIOS,DEPLOY,byId,suggest,sheet,field});
})(globalThis);
