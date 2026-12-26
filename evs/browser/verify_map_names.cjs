// Names on the map belong to the campaign's own year unless another year is asked for.
"use strict";const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),r={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(r);
const M=r.EVSMapModel,S=r.EVS.context().S,w=r.EVS.open("p02f-v8"),TA=y=>3441+y;let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names=()=>M.make(w,S).hydro.points.map(p=>p[0]);let asked;
t("a campaign in 1693 leaves out later names and shows the older name where one is known",()=>{
 const now=names();for(const x of ["Rohan","Minas Tirith","Minas Anor","Shire","Mirkwood","Rivendell","Dale","Mt Doom","Lond Daer","Lórien","Caras Galadhon","Cirith Ungol","Old Forest","Emyn Arnen"])assert.ok(!now.includes(x),x);
 for(const x of ["Greenwood the Great","Amon Lanc","Orodruin","Vinyalondë","Lórinand","Cirith Dúath","Eryn Fuir","Khazad-dûm","Barad-dûr","Ost-in-Edhil","Bree"])assert.ok(now.includes(x),x)});
t("asked for, the names of another year appear everywhere the map's names are used",()=>{
 const m=M.make(w,S),rohan=m.hydro.points.find(p=>p[0]==="Greenwood the Great");M.namesOf(TA(3018));asked=names();const all=M.make(w,S);
 for(const x of ["Rohan","Minas Tirith","Hobbiton","Mirkwood","Mt Doom"])assert.ok(asked.includes(x),x);assert.equal(all.placeName(rohan[1]+","+rohan[2]),"Mirkwood");
 assert.equal(M.search(all,"rohan")[0].name,"Rohan");M.namesOf(null);assert.equal(M.make(w,S).placeName(rohan[1]+","+rohan[2]),"Greenwood the Great");assert.equal(M.search(M.make(w,S),"rohan").length,0)});
t("a place takes each name in its year",()=>{
 assert.deepEqual([1693,3319,3320,TA(2001),TA(2002)].map(y=>M.nameIn("Minas Tirith",y)),[null,null,"Minas Anor","Minas Anor","Minas Tirith"]);
 assert.deepEqual([1693,3429].map(y=>M.nameIn("Mt Doom",y)),["Orodruin","Mt Doom"]);assert.equal(M.nameIn("Rivendell",1696),null);assert.equal(M.nameIn("Rivendell",1697),"Rivendell");assert.equal(M.nameIn("Bree",1),"Bree");
 assert.deepEqual(["Dagorlad","Isengard","Lond Daer","Cirith Ungol","Harondor"].map(x=>M.nameIn(x,3429)),[null,"Isengard","Lond Daer","Cirith Dúath",null],"the Last Alliance");
 assert.deepEqual(["Khazad-dûm","Minas Ithil","Mirkwood","Dol Guldur","Lórien","Rohan"].map(x=>M.nameIn(x,TA(3018))),["Moria","Minas Morgul","Mirkwood","Dol Guldur","Lórien","Rohan"],"the War of the Ring");
 for(const x of M.dated)assert.equal(M.nameIn(x,TA(3018))===null,false,x+" bears a name by the War of the Ring")});
const register=new Set([1693,3429,TA(1),TA(1500),TA(2500),TA(3018)].flatMap(y=>{M.namesOf(y);return M.placesNow(w.state).map(p=>p[0])}));M.namesOf(null);
t("every dated name is one the register has, and each name says what its date rests on",()=>{
 for(const x of M.dated){assert.ok(register.has(x),x);assert.match(M.nameDate(x),/^(name from (about )?[ST]\.A\. \d+|an older name, year unknown) \((LotR|UT|PM|VT|The Hobbit|The Silmarillion)\b/,x)}
 assert.equal(M.nameDate("Minas Anor"),"name from about S.A. 3320 (LotR, Appendix B)");assert.equal(M.nameDate("Erebor"),"no date known for this name");
 for(const x of M.ended)assert.ok(register.has(x),x);assert.match(M.nameDate("Dale"),/; in canon destroyed T\.A\. 2770 .*; rebuilt T\.A\. 2944 /)});
t("named shortcuts for orders keep to the same names",()=>{
 const list=()=>r.EVSCommand.objectives(w.state).map(x=>x.name);assert.ok(!list().includes("Rivendell"));assert.ok(list().includes("Vinyalondë"));assert.ok(w.state.sites.map(M.make(w,S).siteName).includes("Vinyalondë landing"));M.namesOf(TA(3018));assert.ok(list().includes("Rivendell"));M.namesOf(null)});
t("a year can be typed in any usual way, and nothing else is taken for one",()=>{
 for(const [text,year] of [["S.A. 3429",3429],["sa3429",3429],["3429",3429],["T.A. 3018",TA(3018)],["3018 TA",TA(3018)],[" t.a. 1 ",TA(1)]])assert.equal(M.readYear(text),year,text);
 for(const text of ["","0","S.A. 3442","T.A. 3022","SA 5 TA","Rohan","F.A. 1"])assert.equal(M.readYear(text),null,text);
 assert.equal(M.inWords(TA(3018)),"T.A. 3018");assert.equal(M.yearOf(w.state),1693);
 M.namesOf(3429);const x=names();M.namesOf(null);assert.ok(x.includes("Minas Anor")&&x.includes("Rivendell")&&!x.includes("Rohan"))});
console.log(n+" map name checks passed");
