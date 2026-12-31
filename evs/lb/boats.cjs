"use strict";
// Food by boat (trial, 2026-12-31; off unless ordered, for every people). A besieged fortress on water that ships can sail
// is fed from a port of its own side on the same water, as Constantinople was in 717-18 and Lilybaeum in 250 BC. The boats bring
// the month's rations, so what is stored inside lasts. An enemy stops them by holding the river between the two (an army or a
// town within a hex of it), or a port on that water that lies nearer to the fortress than the one that sends the food.
// Water: the sea; the Anduin below the Falls of Rauros, for tall ships came up from the sea to the quays of Osgiliath (The
// Silmarillion); the Gwathló up to Tharbad (Unfinished Tales, "The Port of Lond Daer").
//  20 of 1,000 are eaten per 100 km, a fifth of what a supply train takes: in Diocletian's edict a load costs 1 by sea, 5
//  down a river, 10 up it and 52 by wagon (W. Scheidel). The rate up a river is taken for all of it.
//  1,500 km: how far the boats come at most, a month at 50 km a day. NEAR: a town within two hexes counts as a port, since the
//  map puts Pelargir that far from both the river and the sea. Both are gameplay choices.
const POLICY="food-by-boat-2026-12-31",LOSS=20,REACH=1500,NEAR=2,RIVERS=["Anduin","Gwathló"],MOUTH=3,KM=19.312;
const S3=Math.sqrt(3),dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]],id=(q,r)=>q+","+r,qr=h=>h.split(",").map(Number),around=h=>{const [q,r]=qr(h);return dirs.map(([a,b])=>id(q+a,r+b))};
const far=(a,b)=>{const [q,r]=qr(a),[u,v]=qr(b);return (Math.abs(q-u)+Math.abs(r-v)+Math.abs(q+r-u-v))/2};
function hexAt(x,y){let q=x/1.5,r=y/S3-q/2,a=Math.round(q),b=Math.round(r),c=Math.round(-q-r);const p=Math.abs(a-q),s=Math.abs(b-r),t=Math.abs(c+q+r);if(p>s&&p>t)a=-b-c;else if(s>t)b=-a-c;return id(a,b)}
// The ways between ports: [{a, b, km, banks}], banks being the hexes from which the river part of the way can be closed.
function ways(rivers,hexes,ports){
 // The sea is the largest stretch of water on the map.
 const wet=new Set(hexes.filter(h=>h.terrain==="water").map(h=>h.id)),seen=new Set();let sea=[];
 for(const w of wet){if(seen.has(w))continue;const body=[w];seen.add(w);for(const x of body)for(const y of around(x))if(wet.has(y)&&!seen.has(y)){seen.add(y);body.push(y)}if(body.length>sea.length)sea=body}
 const next=new Map(sea.map(x=>[x,[]])),river=new Set(),join=(a,b)=>{if(a!==b){next.get(a).push(b);next.get(b).push(a)}},shore=new Set(sea.filter(x=>around(x).some(y=>!wet.has(y))));
 for(const x of sea)for(const y of around(x))if(next.has(y))next.get(x).push(y);
 for(const [name,,pts] of rivers){if(!RIVERS.includes(name))continue;const line=[];
  for(let i=1;i<pts.length;i++){const [a,b]=[pts[i-1],pts[i]],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*4));for(let k=0;k<=n;k++){const h=hexAt(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n);if(line.at(-1)!==h)line.push(h)}}
  const mouth=[line[0],line.at(-1)].flatMap(e=>[...shore].map(x=>[far(e,x),e,x])).filter(x=>x[0]<=MOUTH).sort((a,b)=>a[0]-b[0])[0];if(!mouth)continue;
  for(const h of line)if(!next.has(h)){next.set(h,[]);river.add(h)}for(let i=1;i<line.length;i++)join(line[i-1],line[i]);join(mouth[1],mouth[2])}
 const quay=p=>[...next.keys()].filter(x=>far(x,p.hex)<=NEAR),at=ports.map(p=>[p,new Set(quay(p))]).filter(([,q])=>q.size),out=[];
 for(let i=0;i<at.length;i++){const [p,from]=at[i],back=new Map([...from].map(x=>[x,null])),step=new Map([...from].map(x=>[x,0])),queue=[...from];
  for(const x of queue)for(const y of next.get(x))if(!step.has(y)){step.set(y,step.get(x)+1);back.set(y,x);queue.push(y)}
  for(const [q,quays] of at.slice(i+1)){const end=[...quays].filter(x=>step.has(x)).sort((a,b)=>step.get(a)-step.get(b))[0];if(end===undefined)continue;const km=Math.round(Math.max(1,step.get(end))*KM);if(km>REACH)continue;
   const banks=new Set();for(let x=end;x!==null;x=back.get(x))if(river.has(x))for(const y of [x,...around(x)])banks.add(y);out.push({a:p.id,b:q.id,km,banks:[...banks].sort()})}}
 return out;
}
module.exports={POLICY,LOSS,REACH,NEAR,RIVERS,ways};
