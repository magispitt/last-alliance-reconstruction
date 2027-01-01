"use strict";
// What the book prints, read from the engine as it is now: the opening state the game itself builds, its rules and its
// map. Nothing here is typed in by hand, so a change to the 3429 start changes the book the next time it is built.
const fs=require("node:fs"),path=require("node:path"),R=path.join(__dirname,"../../evs/");
const L=require(R+"lb/ledger_data.cjs"),O=require(R+"lb/opening_data.cjs"),P=require(R+"lb/tabletop_roster.cjs"),Rivers=require(R+"lb/great_rivers.cjs"),G=require(R+"lb/troop_grades.cjs"),start=require(R+"lb/start_3429.cjs");
const json=f=>JSON.parse(fs.readFileSync(R+f,"utf8")),read=n=>fs.readFileSync(R+"reference/"+n,"utf8"),src=n=>n.startsWith("la3429/")?fs.readFileSync(R+n,"utf8"):read(n),b=start.books;
const x=L.make(JSON.parse(read(b.ledger)),P.references(Object.fromEntries(Object.entries(b.prices).map(([t,f])=>[t,read(f)]))),JSON.parse(src(b.lists)));
const state=O.opening(x.ledger,x.refs,src,start.openings[0]),refs=x.refs;
const cohort=new Map(state.roster.cohorts.map(c=>[c.id,c])),hexes=new Map(state.hexes.map(h=>[h.id,h]));
const sizes=json("la3429/army_sizes.json"),armies=json("la3429/armies.json"),opening=json(start.openings[0].data),places=json("la3429/places.json"),political=json("reference/la3429_political_map.json"),recovered=json("reference/v63a_recovered_map.json"),hydro=json("reference/v63a_recovered_hydrography.json");
const dist=(a,c)=>{const [q,r]=a.split(",").map(Number),[u,v]=c.split(",").map(Number);return Math.max(Math.abs(q-u),Math.abs(r-v),Math.abs(q+r-u-v))};
// Marching days from one hex, by the engine's own costs: days to enter each hex, seven more over a great river away from
// a town or ford, no step over a blocked edge.
const pair=(a,c)=>a<c?a+"|"+c:c+"|"+a,blocked=new Set(state.blocked.map(e=>pair(...e))),towns=state.sites.filter(d=>d.fort>0||d.production>0).map(d=>d.hex);
const crossing=new Set(Rivers.crossings(hydro.rivers,state.hexes,towns).map(e=>pair(...e))),STEPS=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
function march(from,{stop=()=>false,limit=Infinity,allowed=()=>true}={}){
 const cost=new Map([[from,0]]),prev=new Map(),heap=[[0,from]],done=new Set();
 const push=e=>{heap.push(e);let i=heap.length-1;while(i){const p=i-1>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[i][0]<=heap[c][0])break;[heap[c],heap[i]]=[heap[i],heap[c]];i=c}}return top};
 while(heap.length){const [n,id]=pop();if(done.has(id))continue;done.add(id);if(id!==from&&stop(id))continue;const [q,r]=id.split(",").map(Number);
  for(const [a,c] of STEPS){const to=(q+a)+","+(r+c),h=hexes.get(to),step=h&&state.rules.terrainCost[h.terrain];if(!step||!allowed(h)||blocked.has(pair(id,to)))continue;
   const m=n+step+(crossing.has(pair(id,to))?Rivers.DAYS:0);if(m<=limit&&m<(cost.get(to)??Infinity)){cost.set(to,m);prev.set(to,id);push([m,to])}}}
 return {cost,path:to=>{const out=[to];while(prev.has(out[0]))out.unshift(prev.get(out[0]));return out}};
}
module.exports={R,start,ledger:x.ledger,state,refs,cohort,hexes,sizes,armies,opening,places,political,recovered,hydro,dist,march,crossing,pair,grades:G,json};
