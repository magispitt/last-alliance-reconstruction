"use strict";
// Great rivers as barriers (trial, 2026-12-28; off unless ordered, for every people). An army that steps over one of these
// rivers away from a town or an old ford spends DAYS more there, to gather boats or build a bridge. At a town on the bank
// (its own hex) there is a bridge or a ferry, so whoever holds the town holds the crossing. Trains and bands are not slowed.
//  Seven days: Henry II took about a week over boats and a bridge on the Oder in 1005 (Thietmar, through D. Bachrach);
//  Caesar's bridge over the Rhine took ten (Gallic War 4.18). Which rivers count is a choice, from those that Tolkien
//  makes a line or a border in these wars: Anduin (Osgiliath), Lune (the line of the Lhûn), Gwathló (Tharbad), Isen (the Fords).
// The lines are the recovered map's own; it draws all of them as thin lines, whatever kind it calls them.
const DAYS=7,NAMES=["Anduin","Lune","Gwathló","Isen"],POLICY="great-rivers-2026-12-28";
const FORDS=["80,30","110,-18"]; // the Fords of Isen, and the ford of the Carrock (The Hobbit), as the map places them
const dirs=[[1,0],[0,1],[1,-1]],S3=Math.sqrt(3),point=h=>[1.5*h.q,S3*(h.r+h.q/2)],side=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0;
// The steps between neighbouring land hexes that cross a great river an odd number of times, so that a bend is no barrier.
function crossings(rivers,hexes,towns){
 const at=new Map(hexes.map(h=>[h.id,h])),free=new Set([...towns,...FORDS]),land=h=>h&&!["water","outside","review"].includes(h.terrain),out=[],parts=[];
 for(const [name,,pts] of rivers)if(NAMES.includes(name))for(let i=1;i<pts.length;i++)parts.push([pts[i-1],pts[i]]);
 const cells=new Map(),cell=(x,y)=>Math.floor(x/4)+","+Math.floor(y/4);
 for(const p of parts){const [[a,b],[c,d]]=p;for(let x=Math.floor(Math.min(a,c)/4)-1;x<=Math.floor(Math.max(a,c)/4)+1;x++)for(let y=Math.floor(Math.min(b,d)/4)-1;y<=Math.floor(Math.max(b,d)/4)+1;y++){const k=x+","+y,l=cells.get(k);if(l)l.push(p);else cells.set(k,[p])}}
 for(const h of hexes){if(!land(h))continue;const a=point(h),near=cells.get(cell(...a));if(!near)continue;
  for(const [dq,dr] of dirs){const y=at.get((h.q+dq)+","+(h.r+dr));if(!land(y)||free.has(h.id)||free.has(y.id))continue;const b=point(y);
   if(near.filter(([p,q])=>side(a,b,p)!==side(a,b,q)&&side(p,q,a)!==side(p,q,b)).length%2)out.push([h.id,y.id])}}
 return out;
}
module.exports={DAYS,NAMES,FORDS,POLICY,crossings};
