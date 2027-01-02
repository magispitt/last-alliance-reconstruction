"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),P=require("./build_places.cjs");
const data=JSON.parse(fs.readFileSync(P.FILE,"utf8"));assert.equal(fs.readFileSync(P.FILE,"utf8"),P.text(),"places.json is out of date");
const {cells,people}=P.ground(),ids=new Set(),hexes=new Set(),beyond=new Set(data.beyondAMonth),by=new Map();
for(const p of data.places){const c=cells.get(p.hex);assert(c?.cost,p.id+" is not on passable land");assert.equal(c.owner,p.owner,p.id);assert(!ids.has(p.id)&&!hexes.has(p.hex),p.id+" is there twice");ids.add(p.id);hexes.add(p.hex);
 assert(["source","derived","guess"].includes(p.mark)&&p.source&&p.reason,p.id);assert(Number.isInteger(p.production)&&p.production>=0);assert([0,1].includes(p.fort));if(!by.has(p.owner))by.set(p.owner,[]);by.get(p.owner).push(p)}
for(const name of ["Gondor","Arnor","Imladris","Umbar","Lórinand","Men of the Mountains","Harondor Men","Dunlendings"]){
 const got=new Set(by.get(name).flatMap(p=>[...P.reach(cells.get(p.hex)).keys()]));for(const c of cells.values())if(c.owner===name&&c.cost&&c.v&&!got.has(c.id))assert(beyond.has(c.id),c.id+" of "+name+" lies more than a month from a depot")}
// Every people's food is what LA1 gives it, but for rounding and the few hexes cut off from its places.
for(const p of people.peoples){const own=by.get(p.people);if(!own)continue;const got=own.reduce((n,x)=>n+x.production,0),want=p.scenarioValues.middle.monthlySupplyPoints-(data.outputWithoutPlaceTgve[p.people]??0)*0.0225/0.00085/12;assert(Math.abs(got-want)<=own.length+3,p.people+": "+got+" of "+want)}
console.log("PASS: "+data.places.length+" towns and depots of "+by.size+" peoples, each on its own land; all food given out once; "+beyond.size+" settled hexes beyond a month's march.");
