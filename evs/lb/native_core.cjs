"use strict";
// Sabin-first research prototype. See run report for limitations.
function build(){
const BASE={HI:"HI",AR:"HI",HO:"HI",PH:"HI",LE:"HI",LI:"LI",HC:"HC",CA:"HC",LC:"LC",EL:"EL",CH:"CH",SCH:"CH"};
const TYPES=["HI","LI","HC","LC","EL","CH"];
const TABLE=[[9,9,8,9,9,8],[9,9,8,8,8,8],[9,7,7,8,9,8],[10,9,9,9,9,9],[8,8,7,8,8,7],[9,8,7,9,9,8]];
const subtype=u=>u.code.slice(1), quality=u=>u.code[0], type=u=>BASE[subtype(u)], fresh=u=>u.status==="fresh", alive=u=>["fresh","spent"].includes(u.status), levy=u=>quality(u)==="L", veteran=u=>quality(u)==="V", scythed=u=>subtype(u)==="SCH", indian=u=>u.code==="IEL";
function validCode(code){return typeof code==="string"&&(/^[VAL](HI|LI|HC|LC|AR|HO|PH|LE|CA)$/.test(code)||/^(AEL|IEL|ACH|ASCH)$/.test(code))}
function victoryLevel(vp){if(!Array.isArray(vp)||vp.length!==2||vp.some(n=>!Number.isFinite(n)))throw Error("invalid score");let d=Math.abs(vp[0]-vp[1]);return{winner:d===0?null:vp[0]>vp[1]?0:1,difference:d,level:d===0?"draw":d<25?"narrow":d<50?"clear":d<75?"major":d<100?"resounding":"stunning"}}
function value(u,score=false){if(scythed(u))return 1;if(u.code==="ALE"&&!score)return 4;return ({L:2,A:3,V:4,I:4})[quality(u)]}
function generalValue(g){return ({U:3,T:3,A:6,I:12,B:18})[g.code[0]]}
function moveAllowance(u){return ["HC","LC","CH"].includes(type(u))&&subtype(u)!=="CA"?2:1}
function weight(u,leadAtStart=false){if(subtype(u)==="CA")return veteran(u)?.5:1;if(type(u)==="HI")return veteran(u)&&subtype(u)!=="LE"?.5:1;if(veteran(u))return 1;if(leadAtStart&&(type(u)==="EL"||type(u)==="LI"&&fresh(u)))return 1;return 2}
function stacking(u){return levy(u)?2:1}
function groupCost(units,discount=false){return discount||units.length===1||units.length===2&&units.every(veteran)?1:2}
function bonusCost(u,lead){return type(u)==="LC"||lead&&(veteran(u)||indian(u))?1:2}
function threshold(a,d){return TABLE[TYPES.indexOf(type(a))][TYPES.indexOf(type(d))]}
function modifiers(a,d,c={}){let m=0;const add=(yes,n)=>{if(yes)m+=n};
add(c.lead&&!scythed(a)&&!c.surrounded,1);add(c.bonus,1);add(c.guardSecondBonus,1);add(!levy(a)&&levy(d),1);add(type(a)==="HI"&&["HO","PH","AR"].includes(subtype(d))&&c.defenderNotFacing,1);add(subtype(a)==="HO"&&c.enemyHopliteStayed,1);
add(c.lead&&fresh(a)&&["HO","PH"].includes(subtype(a))&&type(d)==="HI"&&(subtype(a)!=="PH"||!c.phalanxFlankedOrTerrain),1);
add(c.pairedFreshAverage&&fresh(a)&&quality(a)==="A"&&["HO","PH"].includes(subtype(a))&&type(d)==="HI"&&!c.lead,1);
add(["HC","LC","CH"].includes(type(a))&&type(d)==="HI"&&(c.edgeBoth||c.defenderHasFreshMobile||c.lead&&c.defenderFacingAway),1);
add(c.lead&&["HI","LI"].includes(type(a))&&c.downhill,1);add(c.lead&&c.intoRiver,1);add(subtype(a)==="AR"&&["LI","LC"].includes(type(d)),1);
add(c.movedOrTurned,-1);add(c.roughTerrain&&(!["HI","LI"].includes(type(a))||type(a)==="HI"&&c.lead&&!c.ownFortifiedCamp),-1);add(c.halfWeight,-1);
add((subtype(d)==="CA"||c.lead&&["HC","LC","CH"].includes(type(a))&&type(d)==="EL"||c.lead&&["HI","LI"].includes(type(a))&&subtype(d)==="LE"&&fresh(d))&&!c.defenderNotFacing,-1);
add(a.code==="AEL"&&c.enemyIndianElephant,-1);add(c.fatigued&&!fresh(a),-1);add(c.wet&&(["CH"].includes(type(a))||subtype(a)==="AR"||["LI","LC"].includes(type(a))&&!fresh(a)||c.lead&&c.streamOrRiver),-1);
return m}
function attackResult(a,d,roll,c={}){let delta=roll+modifiers(a,d,c)-threshold(a,d);
let hits=delta>0?1:0;if(delta>=4||delta>=3&&type(d)==="EL")hits=2;
let eligible=fresh(a)&&!scythed(a)&&(type(d)!=="LC"||["LI","LC"].includes(type(a)))&&(delta===0||delta===3&&hits<2&&!c.screen);
let allOut=eligible&&(subtype(a)==="HO"||c.allOut);if(allOut)hits++;
if(c.screen)hits=Math.min(1,hits);
return {delta,hits,allOut:!!allOut}}
function moraleBase(dice,c={}){if(!dice.length)throw Error("no morale trigger");return Math.ceil(Math.min(...dice)/2)+(c.friendlyOnField>=2*c.enemyOnField&&c.friendlyOnField>0?1:0)-Math.floor((c.shattered??0)/4)-((c.lostUninspired??0)>=2||(c.lostBetter??0)>=1?1:0)-(c.enemyOnField>=2*c.friendlyOnField&&c.enemyOnField>0?1:0)-(c.territoryPenalty?1:0)}
function unitMorale(u,base,c={}){let undeployed=c.undeployed;return base+(veteran(u)||u.code==="ALE"||indian(u)?1:0)+(type(u)==="HI"&&(!c.adjacentEnemyHoplite||undeployed)?1:0)-(levy(u)||scythed(u)||c.timidGuard?1:0)+(undeployed?0:(c.distance>=3?1:0)+(c.generalSupport&&type(u)!=="EL"?1:0)-(!fresh(u)?1:0)-(c.encircled?1:0))}
function commandCount(units,generals,roll,c={}){return Math.floor((units.filter(u=>alive(u)&&!(c.surprised&&u.zone==null)).reduce((s,u)=>s+value(u),0)+generals.filter(g=>g.status==="active"&&!(c.surprised&&g.zone==null)).reduce((s,g)=>s+generalValue(g),0))/10)+(c.dust||c.wet?Math.ceil(roll/2):roll)}
function victoryPoints(enemyUnits,enemyGenerals,initialOwn,initialEnemy,c={}){return enemyUnits.reduce((s,u)=>s+(u.status==="shattered"?2*value(u,true):["spent","withdrawn","routed"].includes(u.status)?value(u,true)+(u.status==="routed"?1:0):0),0)+enemyGenerals.reduce((s,g)=>s+(g.status==="killed"?2*generalValue(g):g.status==="lost"?generalValue(g):0),0)+2*Math.max(0,initialEnemy-initialOwn)+(c.fatigued?20:0)+(c.surprised?30:0)+(c.campOccupied&&c.enemyRemains?5:0)}
function breakWeight(units){return units.filter(alive).reduce((s,u)=>s+(levy(u)||scythed(u)?.5:1),0)}
function rng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return 1+Math.floor(x/4294967296*6)}}
function unitsFrom(counts,side){let units=[];for(const [code,n] of Object.entries(counts)){if(!validCode(code)||!Number.isInteger(n)||n<0)throw Error("bad roster");for(let i=0;i<n;i++)units.push({id:side+"-"+code+"-"+i,code,status:"fresh",zone:null,side})}return units}
function validateRoster(roster){return {units:unitsFrom(roster.units,0).length,FV:unitsFrom(roster.units,0).reduce((s,u)=>s+value(u),0)+(roster.generals??[]).reduce((s,code)=>s+generalValue({code}),0)}}
const historical=[
{name:"Marathon",page:95,M:1,AL:5,sides:[{name:"Athenians",units:{AHO:20},generals:["UL"],expectedFV:63},{name:"Persians",units:{AAR:6,LAR:13,LHO:2,AHC:1,LHC:1},generals:["UC","UC"],expectedFV:59}]},
{name:"Delium",page:101,M:1,AL:3,sides:[{name:"Thebans",units:{AHO:14,ALI:1,LLI:1,AHC:4},generals:["AL"],expectedFV:65},{name:"Athenians",units:{AHO:14,AHC:3},generals:["UL"],expectedFV:54}]},
{name:"Nemea",page:114,M:3,AL:3,sides:[{name:"Allies",units:{AHO:16,ALI:1,AHC:2},generals:[],expectedFV:57},{name:"Spartans",units:{VHO:6,AHO:10,ALI:1,AHC:1},generals:["UL"],expectedFV:63}]}
];
// Restricted executable model: fixed facing, five independent front-to-rear lanes,
// no terrain, generals or deployment phase. Never present as full rules engine.
function laneBattle(left,right,config={}){let roll=rng(config.seed??1),AL=config.AL??4;
let U=[unitsFrom(left,0),unitsFrom(right,1)],turn=0,trace=[],lead=new Map();
if(U.flat().some(scythed))throw Error("Scythed chariot automatic removal not implemented in lane model");
for(let side=0;side<2;side++){let i=0;for(let u of U[side]){let col=i++%5;let row=side===0?1:2;let front=row*5+col,back=(side===0?0:3)*5+col;let w=z=>U[side].filter(v=>v.zone===z).reduce((s,v)=>s+stacking(v),0);u.zone=w(front)+stacking(u)<=12?front:back;u.entered=-2;if(w(u.zone)+stacking(u)>12)throw Error("deployment exceeds lane capacity")}}
const all=U.flat(), occupants=(z,s)=>U[s].filter(u=>alive(u)&&u.zone===z),enemy=(z,s)=>occupants(z,1-s), front=(z,s)=>z+(s===0?5:-5),valid=z=>z>=0&&z<20, dist=(a,b)=>Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5));
const choose=(z,s)=>{let us=occupants(z,s);if(!us.length){lead.delete(z);return null}let choices=us.filter(u=>!(type(u)==="LI"&&!fresh(u)));if(!choices.length)choices=us;let u=choices.find(scythed)??choices.find(fresh)??choices[0];lead.set(z,u.id);return u};
const current=(z,s)=>occupants(z,s).find(u=>u.id===lead.get(z))??choose(z,s);
for(let u of all)current(u.zone,u.side);
const initial=U.map(us=>us.reduce((s,u)=>s+value(u),0));let ended=null;
function flee(u){u.status=fresh(u)?"withdrawn":"routed"}
function checkEnd(){for(let s=0;s<2;s++)if(breakWeight(U[s])<3){for(let u of U[s].filter(alive))flee(u);ended=s;return true}return false}
function morale(s,z,k,shattered){let own=U[s].filter(alive),opp=U[1-s].filter(alive);
let territory=0;for(let col=1;col<=3;col++){let weight=col===2?2:1;let ownZ=(s===0?1:2)*5+col,oppZ=(s===0?2:1)*5+col;if(enemy(ownZ,s).length)territory+=weight;if(occupants(oppZ,s).length)territory-=weight}
let b=moraleBase(Array.from({length:k},roll),{friendlyOnField:own.length,enemyOnField:opp.length,shattered:U[s].filter(u=>u.status==="shattered").length,territoryPenalty:territory>=2});let vals=new Map(own.map(u=>[u.id,unitMorale(u,b,{distance:dist(u.zone,z),encircled:enemy(u.zone-5,s).length>0&&enemy(u.zone+5,s).length>0,adjacentEnemyHoplite:subtype(u)==="HO"&&[u.zone-5,u.zone+5,u.zone%5?u.zone-1:-1,u.zone%5<4?u.zone+1:-1].some(w=>enemy(w,s).some(v=>subtype(v)==="HO"))})]));
let triggers=new Map();function trigger(u){let t=triggers.get(u.zone)??{li:0,other:0};t[type(u)==="LI"?"li":"other"]++;triggers.set(u.zone,t)}
for(let u of shattered)trigger(u);for(let u of own)if(vals.get(u.id)<=-1){flee(u);trigger(u)}
let changed=true;while(changed){changed=false;for(let u of own)if(alive(u)&&vals.get(u.id)===0){let t=triggers.get(u.zone);if(t&&(t.other||t.li>=2||t.li&&type(u)==="LI")){flee(u);trigger(u);changed=true}}}
}
if(checkEnd())turn=1;else for(turn=1;turn<=10&&ended===null;turn++){for(let s=0;s<2&&ended===null;s++){if(checkEnd())break;let commands=commandCount(U[s],[],roll()),zones=[...new Set(U[s].filter(alive).map(u=>u.zone))].sort((a,b)=>s===0?b-a:a-b);let activated=new Set(),attacks=0;
for(let z of zones){if(commands<1||ended!==null)break;let us=occupants(z,s).filter(u=>!activated.has(u.id));if(!us.length||us.length!==occupants(z,s).length)continue;let dest=front(z,s);if(!valid(dest))continue;
if(!enemy(dest,s).length){let ds=occupants(dest,s),capacity=12-ds.reduce((n,u)=>n+stacking(u),0);if(us.reduce((n,u)=>n+stacking(u),0)>capacity)continue;let cost=groupCost(us);if(cost>commands)continue;commands-=cost;for(let u of us){u.zone=dest;u.entered=(turn-1)*2+s;activated.add(u.id)}choose(z,s);current(dest,s);continue}
let discount=groupCost(us)>commands;commands-=groupCost(us,discount);let oldLead=current(z,s),first=us.find(u=>u.id===oldLead?.id);if(first&&type(first)==="LI"&&!fresh(first)&&us.some(u=>type(u)!=="LI"||fresh(u)))first=null;first=first??us.find(u=>type(u)!=="LI"||fresh(u))??us[0];let ordered=[first,...us.filter(u=>u!==first)],used=0;for(let u of us)activated.add(u.id);
for(let i=0;i<ordered.length&&enemy(dest,s).length&&ended===null;i++){if(discount&&i>0)break;let a=ordered[i],d=current(dest,1-s);let w=weight(a,i===0&&a===oldLead),half=false;if(used+w>AL){if(used+w/2>AL)continue;w/=2;half=true}
let bonus=config.buyBonuses&&commands>=bonusCost(a,i===0);if(bonus)commands-=bonusCost(a,i===0);
let adj=enemy(dest,s),screen=type(d)==="LI"&&adj.every(fresh)&&adj.some(u=>type(u)==="HI");let c={lead:i===0,bonus,halfWeight:half,allOut:config.allOut??false,screen,edgeBoth:z%5===0||z%5===4,enemyHopliteStayed:adj.some(u=>subtype(u)==="HO"&&u.entered!==(turn-1)*2+s-1),defenderHasFreshMobile:adj.some(u=>fresh(u)&&["HC","LC","CH","LI"].includes(type(u))),enemyIndianElephant:adj.some(indian)};
let r=attackResult(a,d,roll()+roll(),c);used+=w;attacks++;if(r.allOut){a.status="spent";lead.delete(z)}else if(i===0)lead.set(z,a.id);
let broken=[];for(let hit=0;hit<r.hits;hit++){if(!d||!alive(d))break;if(fresh(d)){d.status="spent"}else{d.status="shattered";broken.push(d)}if(hit===0&&r.hits===2&&!(levy(d)&&alive(d)))d=choose(dest,1-s)}
if(r.hits>0)choose(dest,1-s);if(broken.length)morale(1-s,dest,broken.length,broken);current(dest,1-s);if(checkEnd())break;
if(half)break;
}
if(ended===null&&!enemy(dest,s).length){let advance=us.filter(alive);let cap=12;for(let u of advance){if(stacking(u)>cap)continue;u.zone=dest;u.entered=(turn-1)*2+s;cap-=stacking(u)}choose(z,s);choose(dest,s)}
}
for(let z of new Set(U[s].filter(alive).map(u=>u.zone)))current(z,s);trace.push({turn,side:s,attacks,commandsRemaining:commands});
}}
let vp=[victoryPoints(U[1],[],initial[0],initial[1]),victoryPoints(U[0],[],initial[1],initial[0])];
return {turns:Math.min(turn-1,10),fieldLoser:ended,vp,initialFV:initial,statuses:U.map(us=>Object.fromEntries(["fresh","spent","shattered","withdrawn","routed"].map(k=>[k,us.filter(u=>u.status===k).length]))),trace}
}
return {validCode,victoryLevel,type,value,generalValue,moveAllowance,weight,groupCost,bonusCost,threshold,modifiers,attackResult,moraleBase,unitMorale,commandCount,victoryPoints,breakWeight,validateRoster,historical,laneBattle,unitsFrom};
}
module.exports=build();
