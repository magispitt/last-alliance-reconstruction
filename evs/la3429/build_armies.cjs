"use strict";
// The army of every people in March 3429 (LA3), as the plain numbers lb/ledger_data.cjs reads. Sizes come from
// army_sizes.json; heroes and engine crews are counted inside them. Three ways to a list:
//   legion   Gondor, Arnor and Umbar: the shares of a Roman legion (decided by Angus 2026-12-25 for Gondor and Arnor)
//   mix      each part of a people fights as its forefathers did in 1693: that part's soldiers in the shares of their list
//   as1693   the 1693 list as it is, for peoples whose size has not changed
const fs=require("node:fs"),path=require("node:path");
const sizes=require("./build_sizes.cjs"),{shares}=require("../lb/opening_data.cjs"),{crewPer}=require("../lb/evs_tactical_manifest.cjs"),Dwarves=require("../lb/dwarf_size.cjs");
const FILE=path.join(__dirname,"armies.json"),sum=(a,f=x=>x)=>a.reduce((n,x)=>n+f(x),0);
const old=JSON.parse(fs.readFileSync(path.join(__dirname,"../reference/v47a_lb_reconstruction.json"))),ledger=Dwarves.sized(old,Dwarves.EREBOR);
const p=JSON.parse(fs.readFileSync(path.join(__dirname,"people.json"))),size=new Map(sizes.build(p).peoples.map(r=>[r.people,r.soldiers.middle]));
const list1693=name=>Object.fromEntries(Object.values(ledger.factions.find(f=>f.faction===name).sourceGroups).map(g=>[g.id,g.quantity]));
const TG="Tolkien Gateway",UT="Unfinished Tales",SIL="The Silmarillion, Of the Rings of Power and the Third Age";
// Engines for each soldier, as settled for the Númenórean relief of 1700: 64 bolt throwers and 32 stone engines to 26,133.
const ENGINES={avenger:64/26133,treb:32/26133};
const LEGION=[["fountain",1/7],["num",4/7*.68],["numa",4/7*.32],["mil",2/7*.69],["milbow",2/7*.31]];
const isildur={SBG:{profile:"Isildur",points:135},WotR:{profile:"Isildur",points:85}};
const standIn=(name,note)=>({name,SBG:{...isildur.SBG,notes:"Isildur as stand-in"},WotR:{...isildur.WotR,notes:"Isildur as stand-in"},evidence:note});
const HEROES={
 Gondor:[
  {name:"Isildur",general:"AC",note:"provisional",...isildur,evidence:`At Minas Ithil when Sauron took it; escaped with his wife and sons (${SIL}, through ${TG})`},
  {...standIn("Anárion",`Held Osgiliath and drove Sauron back towards the mountains (${SIL}, through ${TG}); born 3219`),general:"IL",note:"held Osgiliath against Sauron; provisional"},
  {name:"Elendur",SBG:{...isildur.SBG,notes:"Isildur as stand-in"},WotR:{profile:"Faramir",points:90,notes:"Faramir as stand-in"},evidence:`Isildur's eldest son, born 3299 (${UT}, The Disaster of the Gladden Fields, through ${TG})`},
  standIn("Aratan",`Isildur's second son, born 3339 (as above)`),standIn("Ciryon",`Isildur's third son, born 3379 (as above)`),
  standIn("Meneldil",`Anárion's son, born 3318; ruled Gondor after the war (${UT}, through ${TG}). No text says where he was in 3429`)],
 Arnor:[{name:"Elendil",general:"IC",note:"High King; led the Alliance with Gil-galad",SBG:{profile:"Elendil, High King of Gondor and Arnor",points:200},WotR:{profile:"Elendil",points:225},evidence:`High King at Annúminas until the Alliance marched (${SIL}, through ${TG})`}],
 Imladris:[{name:"Elrond",evidence:`Founded Rivendell in 1697 and held it (The Lord of the Rings, Appendix B, through ${TG})`},{name:"Glorfindel",evidence:`A guess: he returned to Middle-earth about 1600 and lived at Rivendell later (The Peoples of Middle-earth, through ${TG}); no text places him in 3429`}],
 Lindon:[{name:"Gil-galad",evidence:"High King in Lindon until 3441"},{name:"Círdan",evidence:"At the Grey Havens; at Gil-galad's side in 3441"}],
 Greenwood:[{name:"Oropher (Thranduil stand-in)",evidence:`King until he fell at Dagorlad in 3434 (${UT}, through ${TG})`},{name:"Thranduil",evidence:"His son, who led the survivors home (as above)"}],
 "Lórinand":[
  {name:"Amdír",like:"Oropher (Thranduil stand-in)",general:"AL",note:"as Oropher; low confidence",evidence:`King until he fell at Dagorlad in 3434 (${UT}, through ${TG})`},{name:"Amroth (Haldir stand-in)",evidence:"His son and heir (as above)"},
  ...["Galadriel","Celeborn"].map(name=>({name,evidence:`A guess. The Lord of the Rings has them in Lórien for "years uncounted"; ${UT} has them leave for Belfalas in 1701`}))],
 "Khazad-dûm":[{name:"King of Khazad-dûm",like:"Durin III (Dáin stand-in)",general:"AL",note:"as Durin III; low confidence",evidence:`Durin's folk of Moria fought Sauron in the Alliance (${SIL}); no text by Tolkien names their king in 3429`}],
 Mordor:[{name:"Sauron",evidence:"Back in Mordor since 3319"},{name:"Nazgûl",count:9,SBG:{profile:"Ringwraith",points:55,notes:"Price from memory: check it against the book"},WotR:{profile:"Ringwraith",points:50,notes:"A ninth of the Twilight Ringwraiths"},evidence:`First seen about 2251 (The Lord of the Rings, Appendix B, through ${TG})`}]
};
const people=[
 {people:"Gondor",how:"legion"},{people:"Arnor",how:"legion"},
 {people:"Umbar",how:"legion",mark:"guess",reason:"A Númenórean realm over native coast people, like Gondor, so the same shares: 1/7 guards and 4/7 regulars trained in the Númenórean way, 2/7 native levy. How many were Black Númenóreans by birth no text says. Check: at Raphia in 217 BC another settler kingdom, Ptolemy's, had 20,000 Egyptians among 70,000 foot, also 2/7 (Polybius 5.65, through Wikipedia). No Corsairs: they are of the Third Age"},
 {people:"Imladris",parts:x=>[["Eregion",x.elves*sizes.ELVES],["Bruinen valley local inhabitants",x.men*sizes.MEN]],reason:"The refugees of Eregion in Eregion's mix, the Men of the valley in theirs"},
 {people:"Greenwood",parts:()=>[["Greenwood",1]]},
 {people:"Lórinand",parts:x=>[["Lórinand",x.own],["Eregion",x.refugees],["Greenwood",x.south]],reason:"Its own Elves in their 1693 mix, the refugees of Eregion in Eregion's, the Elves of the southern forest in the Greenwood's"},
 ...[["Harondor Men","Harondor Men"],["Men of the Mountains","Hostile Mountain Men"],["Dunlendings","Dunlending ancestors"],["Men of Eryn Vorn","Men of Eryn Vorn"],["Hill-men of the North","Native Eriador Men"],["Men of the Vales of Anduin","Northmen"],["Northmen of Rhovanion","Northmen"]].map(([a,b])=>({people:a,parts:()=>[[b,1]]})),
 {people:"Drúedain",parts:()=>[["Men of Eryn Vorn",1]],mark:"guess",reason:"The people of the Drúedain's lands, most of them other Men of the woods and coast, in the mix of their neighbours of Eryn Vorn. The Drúedain themselves have no troop type of their own in the game: Wild Men stand in"},
 {people:"Iron Hills",parts:()=>[["Iron Hills",1]],engines:{dball:3},reason:"The 1693 list with Erebor"},
 ...["Lindon","Khazad-dûm","Mordor","Near Harad","Far Harad","Rhûn","Khand","Dorwinion","Northern Longbeards","Blue Mountains Dwarves"].map(people=>({people,as1693:true})),
 {people:"Mountain Orcs",as1693:["Northern mountain Orcs","Iron Hills Orcs"]}
];
const spread=(total,rows)=>{const n=shares(total,rows.map(([,w])=>w));return Object.fromEntries(rows.map(([id],i)=>[id,n[i]]).filter(([,n])=>n))};
function build(){
 const elves=sizes.elves(p);
 return {schema:"LA3429-armies-v1",status:"The middle army sizes; heroes and engine crews are inside them",notCommitted:"Forodwaith (about 74,000 people of its own) sends no army, as in 1693. Entwives and Fangorn have no soldiers",peoples:people.map(({people:name,how,parts,as1693,engines,mark,reason})=>{
  const heroes=HEROES[name],extra=heroes?{heroes}:{};
  if(as1693)return {people:name,as1693,...extra,mark:"derived",reason:"The 1693 army: its size has not changed"+(heroes?", with the heroes of 3429":"")};
  const total=size.get(name);if(how)engines=Object.fromEntries(Object.entries(ENGINES).map(([id,k])=>[id,Math.round(total*k)]));
  const soldiers=total-sum(Object.entries(engines??{}),([id,n])=>n*crewPer[id])-sum(heroes??[],h=>h.count??1);let rows=LEGION;
  if(parts){const w=new Map();for(const [from,n] of parts(elves[name]??{})){const l=list1693(from),all=sum(Object.values(l));for(const [id,k] of Object.entries(l))if(name!=="Hill-men of the North"||!id.startsWith("coast"))w.set(id,(w.get(id)??0)+n*k/all)}rows=[...w]}
  return {people:name,troops:spread(soldiers,rows),...(engines?{engines}:{}),...extra,mark:mark??(how?"guess":"derived"),reason:reason??(how?"The shares of a Roman legion, decided by Angus: 1/7 veteran, 4/7 ordinary, 2/7 levy (evs/runs/la3429/army-quality.md)":"The 1693 list of "+parts()[0][0]+" at the new size")};
 })};
}
const text=()=>JSON.stringify(build(),null,1)+"\n";
module.exports={build,text,FILE,size,list1693,spread,LEGION,ENGINES};
if(require.main===module){fs.writeFileSync(FILE,text());for(const r of build().peoples)console.log(r.people,JSON.stringify(r.troops??r.as1693),JSON.stringify(r.engines??""),(r.heroes??[]).map(h=>h.name).join(", "))}
