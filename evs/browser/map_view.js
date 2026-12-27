/* Canvas renderer: flat-top axial hexes, viewport culling and batched colour paths. */
(function(root){
"use strict";
const M=root.EVSMapModel;
const corners=Array.from({length:6},(_,i)=>[Math.cos(i*Math.PI/3),Math.sin(i*Math.PI/3)]);
function create(canvas,onSelect,onViewport,onContext){
 const ctx=canvas.getContext("2d");if(!ctx)throw Error("Canvas 2D unavailable");
 let model=null,mode="terrain",ref="Lindon",selection=null,v=null,width=1,height=1,markers=[],labels=[],frame=0,drag=null,planned=[],affordable=[],accessActor=null,accessInfo=null;
 function resize(){
  const r=canvas.getBoundingClientRect();if(r.width<2||r.height<2)return;const w=r.width,h=r.height,dpr=Math.min(2,root.devicePixelRatio||1);
  if(v){v={...v,x:v.x+(w-width)/2,y:v.y+(h-height)/2}}
  width=w;height=h;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  if(model&&!v)v=M.fit(model.bounds,width,height);draw()
 }
 function draw(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint()})}
 function poly(x,y,k){ctx.moveTo(x+corners[0][0]*k,y+corners[0][1]*k);for(let i=1;i<6;i++)ctx.lineTo(x+corners[i][0]*k,y+corners[i][1]*k);ctx.lineTo(x+corners[0][0]*k,y+corners[0][1]*k)} // explicit return instead of closePath(): Chromium's closePath slows sharply as a path accumulates ~25k subpaths; fill() closes subpaths implicitly
 function visible(p,pad=40){return p.x>=-pad&&p.y>=-pad&&p.x<=width+pad&&p.y<=height+pad}
 function line(a,b,color,lw,dash=[]){
  let h=model.hexes.get(a),j=model.hexes.get(b);if(!h||!j)return;let p=M.screen(v,h),q=M.screen(v,j);
  if(Math.max(p.x,q.x)<0||Math.min(p.x,q.x)>width||Math.max(p.y,q.y)<0||Math.min(p.y,q.y)>height)return;
  ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();ctx.setLineDash([])
 }
 function text(s,x,y,align="left",color="#f5edd8",size=11){ctx.font="600 "+size+"px system-ui";ctx.textAlign=align;ctx.textBaseline="middle";ctx.lineWidth=3;ctx.strokeStyle="#192426";ctx.strokeText(s,x,y);ctx.fillStyle=color;ctx.fillText(s,x,y)}
 function marker(type,id,hex,x,y,r,label,color,count=1){
  ctx.beginPath();ctx.fillStyle=color;ctx.strokeStyle="#192426";ctx.lineWidth=1.5;
  if(type==="site"){ctx.rect(x-r,y-r,r*2,r*2);ctx.fill();ctx.stroke()}
  else{ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke()}
  if(count>1)text(String(count),x,y,"center","#fff",10);
  markers.push({type,id,hex,x,y,r:Math.max(7,r+3)});
  if(label)labels.push([type==="army"?0:1,label,x+r+4,type==="army"?y-2:y+3])
 }
 function paint(){
  ctx.clearRect(0,0,width,height);ctx.fillStyle=model?.restored?"#4c8ca3":"#202b31";ctx.fillRect(0,0,width,height);markers=[];labels=[];
  if(!model||!v){text("Start or load a campaign to explore Middle-earth",width/2,height/2,"center","#e9e1ce",15);return}
  const k=v.k,buckets=new Map(),visibleHexes=[];
  for(const h of model.hexes.values()){let p=M.screen(v,h);if(!visible(p,k+2)||h.terrain==="outside")continue;let color=M.fill(model,h,mode,ref);if(!buckets.has(color))buckets.set(color,[]);buckets.get(color).push(p);if(k>=9)visibleHexes.push(p)}
  for(const [color,ps] of buckets){ctx.beginPath();for(const p of ps)poly(p.x,p.y,k+.25);ctx.fillStyle=color;ctx.fill()}
  if(accessActor&&accessInfo){const z=accessInfo;ctx.beginPath();for(const h of model.hexes.values()){if(z.imp(h)||!z.denied(h))continue;const p=M.screen(v,h);if(visible(p,k+2))poly(p.x,p.y,k+.15)}ctx.fillStyle="#9b233e55";ctx.fill()}
  if(model.restored){
   // Disputed territory and blocked review cells retain the source distinction.
   ctx.beginPath();
   for(const h of model.hexes.values()){
    if(mode==="political"?h.claimStatus!=="disputed":h.terrain!=="review")continue;
    let p=M.screen(v,h);if(!visible(p,k))continue;let a=k*.75;ctx.moveTo(p.x-a,p.y+a*.5);ctx.lineTo(p.x+a,p.y-a*.5)
   }
   ctx.strokeStyle=mode==="political"?"#72573c":"#807975";ctx.lineWidth=Math.max(.45,Math.min(1.3,k*.18));ctx.stroke();
   // Archived river/stream geometry expressed in canonical world coordinates.
   for(const [name,kind,pts] of model.hydro.rivers){
    if(k<8&&kind==="Stream"&&!name)continue;
    ctx.beginPath();let first=true;for(const [x,y] of pts){let p=M.screen(v,{x,y});if(first){ctx.moveTo(p.x,p.y);first=false}else ctx.lineTo(p.x,p.y)}
    ctx.strokeStyle="#397d9c";ctx.lineWidth=kind==="Stream"?.65:1.25;ctx.setLineDash(kind==="Review connection"?[3,3]:[]);ctx.stroke()
   }ctx.setLineDash([]);
  }
  if(mode==="political"&&model.changed.size){ctx.beginPath();for(const id of model.changed){let h=model.hexes.get(id);if(h){let p=M.screen(v,h);if(visible(p,k))poly(p.x,p.y,k)}}ctx.strokeStyle="#fff1a4";ctx.lineWidth=Math.max(1,Math.min(2,k*.16));ctx.stroke()}
  if(k>=9){ctx.beginPath();for(const p of visibleHexes)poly(p.x,p.y,k);ctx.strokeStyle="#202b3138";ctx.lineWidth=.55;ctx.stroke()}
  if(k>=7||mode==="logistics"){for(const pair of model.s.roads)line(pair[0],pair[1],"#d4bf93",1.5);for(const pair of model.s.blocked)line(pair[0],pair[1],"#e4877a",1.3,[3,3])}
  if(mode==="logistics")for(const [edge,n] of Object.entries(model.s.freight)){let [a,b]=edge.split("|");line(a,b,n>=model.s.rules.edgeFreight?"#ff8f79":"#80d3ed",Math.min(5,1+4*n/model.s.rules.edgeFreight))}
  for(const h of model.hexes.values()){
   const ds=model.sitesAt.get(h.id)??[],gs=model.groupsAt.get(h.id)??[];if(!ds.length&&!gs.length&&!model.contacts.has(h.id))continue;
   const p=M.screen(v,h);if(!visible(p,80))continue;let offset=ds.length&&gs.length?Math.max(5,Math.min(10,k*.42)):0;
   if(ds.length){const d=ds[0],a=mode==="economic"||mode==="logistics"?Math.min(mode==="logistics"&&k<6?6:13,3+Math.sqrt(d.production??0)/65):k<6?3:5.2;
    const label=k>=13?model.siteName(d).replace(/ depot -?\d+,-?\d+$/," depot"):"";marker("site",ds.length===1?d.id:h.id,h.id,p.x-offset,p.y+offset,a,label,mode==="logistics"?M.supplyColor(d):mode==="economic"?"#e4bb6b":"#e7d6ad",ds.length)}
   if(gs.length){const g=gs[0],n=gs.reduce((a,x)=>a+M.fielded(model.tally("group:"+x.id)),0),r=mode==="military"?Math.max(4,Math.min(17,3+Math.sqrt(n)/13)):k<6?3.5:6;
    const label=k>=17?(gs.length===1?(M.shortName[g.owner]??g.owner)+" · "+M.fmt(n):gs.length+" armies · "+M.fmt(n)):"";
    marker("army",gs.length===1?g.id:h.id,h.id,p.x+offset,p.y-offset,r,label,mode==="logistics"?M.supplyColor(g):M.factionColor(g.owner),gs.length);
    // Supply ring (worst army in the stack) and contact / reserved-battle badge, in every map mode.
    const rank={out:4,unknown:3,low:2,ok:1,none:0},worst=gs.map(x=>model.armySupply?.(x.id)).filter(Boolean).sort((a,b)=>rank[b.level]-rank[a.level])[0];
    if(worst&&worst.level!=="none"){ctx.beginPath();ctx.arc(p.x+offset,p.y-offset,r+2.4,0,Math.PI*2);ctx.lineWidth=k<6?2:2.6;ctx.strokeStyle=worst.color;ctx.stroke()}
    const fight=model.contacts.has(h.id)||model.battles?.has(h.id);
    if(fight){const bx=p.x+offset+r+1.5,by=p.y-offset-r-1.5,br=Math.max(4.5,Math.min(7,k*.3));ctx.beginPath();ctx.arc(bx,by,br,0,Math.PI*2);ctx.fillStyle=model.battles?.has(h.id)?"#ffc95e":"#e0453a";ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle="#192426";ctx.stroke();ctx.font="700 "+Math.round(br*1.5)+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#192426";ctx.fillText("!",bx,by+.5)}}
   if(model.contacts.has(h.id)){ctx.beginPath();ctx.arc(p.x,p.y,Math.max(9,k*.85),0,Math.PI*2);ctx.lineWidth=3;ctx.strokeStyle="#e0453a";ctx.stroke()}
  }
  // Armies' labels first, then settlements', then geography: a label that would cover another is left out.
  const taken=[],free=(l,t,r,b)=>{if(taken.some(o=>l<o.r&&r>o.l&&t<o.b&&b>o.t))return false;taken.push({l,t,r,b});return true};ctx.font="600 11px system-ui";
  for(const [,s,x,y] of labels.sort((a,b)=>a[0]-b[0]))if(free(x-2,y-6,x+ctx.measureText(s).width+2,y+6))text(s,x,y);
  // Restore territorial component and original named geographic labels.
  if(model.restored){
   const placed=taken,label=(name,q,r,size=11)=>{let p=M.screen(v,M.point(q,r)),x=p.x,y=p.y;ctx.font="600 "+size+"px system-ui";let w=ctx.measureText(name).width+7;
    const box={l:x-w/2,r:x+w/2,t:y-size*.65,b:y+size*.65};if(box.l<0||box.r>width||box.t<0||box.b>height||placed.some(b=>box.l<b.r&&box.r>b.l&&box.t<b.b&&box.b>b.t))return;placed.push(box);text(name,x,y,"center","#f8ebcb",size)};
   if(mode==="political"||mode==="diplomatic")for(const [name,q,r,n] of model.mapData.labels){if(n>=45||k>=6)label(M.shortName[name]??name,q,r,n>800?12:10)}
   else{
    const principal=new Set(["Ered Luin","Misty Mountains","Ered Mithrin","Iron Hills","Ered Nimrais","Ephel Duath","Ered Lithui","Sea of Rhun","Sea of Nurn","Sea of Nurnen","Nenuial","Lake Evendim","Long Lake","Mt Doom","Orodruin","Dagorlad","Greenwood","Greenwood the Great","Mithlond","Lond Daer","Ost-in-Edhil","Gundabad","Barad-dûr","Rivendell","Umbar","Harnen","Rohan","Minas Tirith","Shire","Angmar","Mirkwood"]);
    const named=new Set(model.s.sites.map(d=>model.siteName(d))),forts=new Set();
    // Fortresses are named as soon as the map is near enough to tell them apart; closer in, every settlement has its own label.
    if(k>=5&&k<13)for(const d of model.s.sites)if(d.fort>0){const h=model.hexes.get(d.hex);forts.add(model.siteName(d));label(model.siteName(d),h.q-6/k,h.r+12/k,10)}
    for(const [name,q,r,status] of [...model.hydro.points].sort((a,b)=>(b[3]==="campaign_objective")-(a[3]==="campaign_objective"))){if(k>=13&&(model.sitesAt.has(q+","+r)||named.has(name))||forts.has(name))continue; /* the settlement label already names it */if(k>=9||principal.has(name)||status==="campaign_objective")label(name,q,r,10)}
    for(const [name,q,r,n] of model.mapData.labels)if(n>900)label(M.shortName[name]??name,q,r,11)
   }
  }else if(k<13){
   const anchors=root.EVS.module("./starts.cjs").of(model.s)?.anchors??[];
   for(const [id,label] of anchors){let d=model.sites.get(id),h=d&&model.hexes.get(d.hex);if(h){let p=M.screen(v,h);if(visible(p))text(label,p.x+8,p.y-11)}}
  }
  for(let i=1;i<planned.length;i++)line(planned[i-1],planned[i],"#192426",5.5);
  for(let i=1;i<planned.length;i++)line(planned[i-1],planned[i],"#fff0b8",3,[7,4]);
  const goal=model.hexes.get(planned.at(-1));if(goal){const p=M.screen(v,goal);ctx.beginPath();ctx.arc(p.x,p.y,Math.max(7,k*.55),0,Math.PI*2);ctx.strokeStyle="#192426";ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle="#fff0b8";ctx.lineWidth=2.5;ctx.stroke()}
  for(let i=0;i<affordable.length;i++){let j=planned.indexOf(affordable[i]);if(j>0)line(planned[j-1],planned[j],"#ffc95e",3)}
  let sel=M.selected(model,selection),id=selection?.type==="hex"?sel?.id:sel?.hex;if(selection?.type==="faction"&&sel){ctx.beginPath();for(const h of model.hexes.values())if(h.owner===sel.name){let p=M.screen(v,h);if(visible(p,k))poly(p.x,p.y,k)}ctx.strokeStyle="#fff4ce";ctx.lineWidth=k<6?.6:1.2;ctx.stroke()}
  if(id&&model.hexes.has(id)){let p=M.screen(v,model.hexes.get(id));ctx.beginPath();poly(p.x,p.y,Math.max(k,5));ctx.strokeStyle="#fff4ce";ctx.lineWidth=2.3;ctx.stroke();ctx.strokeStyle="#1a2323";ctx.lineWidth=.7;ctx.stroke()}
  onViewport?.({zoom:k,scaleMiles:12*100/(k*M.SQ)});
 }
 function pos(e){let r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
 function pick(p){const a=markers.filter(m=>Math.hypot(m.x-p.x,m.y-p.y)<=m.r).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
  // Zoomed out, a settlement and the army on it are a few pixels apart: the army wins.
  const m=(v.k<9?a.find(x=>x.type==="army"):null)??a[0];if(m){onSelect({type:m.id===m.hex?"hex":m.type,id:m.id},m.type,M.hit(model,v,p.x,p.y)?.id);return}
  let h=model&&M.hit(model,v,p.x,p.y);if(h)onSelect({type:"hex",id:h.id})
 }
 function pan(dx,dy){if(v){v={...v,x:v.x+dx,y:v.y+dy};draw()}}
 function zoomAt(f,x=width/2,y=height/2){if(v){v=M.zoom(v,f,x,y);draw()}}
 function reset(){if(model){v=M.fit(model.bounds,width,height);draw()}}
 function jump(id){let h=model?.hexes.get(id);if(h){v=M.focus(v,h,width,height);draw()}}
 // Bring a whole route into view, unless it already is.
 function show(ids,close=false){
  const hs=ids.map(id=>model?.hexes.get(id)).filter(Boolean);if(!hs.length||!v)return;
  if(hs.length===1){jump(hs[0].id);return}
  if(!close&&hs.every(h=>{const p=M.screen(v,h);return p.x>20&&p.y>20&&p.x<width-20&&p.y<height-20}))return;
  const xs=hs.map(h=>h.x),ys=hs.map(h=>h.y),to=M.fit({minX:Math.min(...xs)-2,maxX:Math.max(...xs)+2,minY:Math.min(...ys)-2,maxY:Math.max(...ys)+2},width,height,50),k=Math.max(v.minK,Math.min(18,to.k)),at={x:(Math.min(...xs)+Math.max(...xs))/2,y:(Math.min(...ys)+Math.max(...ys))/2};
  v={...v,k,x:width/2-at.x*k,y:height/2-at.y*k};draw()
 }
 canvas.addEventListener("pointerdown",e=>{if(e.button!==0||!v)return;const p=pos(e);drag={id:e.pointerId,x:p.x,y:p.y,sx:p.x,sy:p.y,moved:false};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;let p=pos(e);if(Math.hypot(p.x-drag.sx,p.y-drag.sy)>4)drag.moved=true;if(drag.moved)pan(p.x-drag.x,p.y-drag.y);drag.x=p.x;drag.y=p.y});
 canvas.addEventListener("pointerup",e=>{if(!drag||drag.id!==e.pointerId)return;const old=drag;drag=null;if(!old.moved)pick(pos(e))});
 canvas.addEventListener("pointercancel",()=>{drag=null});
 canvas.addEventListener("contextmenu",e=>{if(!v||!model)return;e.preventDefault();const p=pos(e),h=M.hit(model,v,p.x,p.y);if(h&&onContext)onContext(h.id)});
 canvas.addEventListener("wheel",e=>{if(!v)return;e.preventDefault();let p=pos(e);zoomAt(Math.exp(-Math.max(-200,Math.min(200,e.deltaY))*.0025),p.x,p.y)},{passive:false});
 canvas.addEventListener("keydown",e=>{const actions={ArrowLeft:()=>pan(60,0),ArrowRight:()=>pan(-60,0),ArrowUp:()=>pan(0,60),ArrowDown:()=>pan(0,-60),"+":()=>zoomAt(1.3),"=":()=>zoomAt(1.3),"-":()=>zoomAt(1/1.3),"Home":reset};if(actions[e.key]){e.preventDefault();actions[e.key]()}});
 const ro=new ResizeObserver(resize);ro.observe(canvas);
 resize();
 return {setModel(m,resetView=false){model=m;accessInfo=accessActor&&m?root.EVSOrders.accessDiagnostic(m.s,accessActor):null;if(resetView||!v)reset();else draw()},setMode(m,r){mode=m;ref=r;draw()},setSelection(s){selection=s;draw()},setRoute(p,a){planned=p;affordable=a;draw()},setAccess(actor){accessActor=actor;accessInfo=actor&&model?root.EVSOrders.accessDiagnostic(model.s,actor):null;draw()},reset,jump,show,look(x){if(v&&x.k){v={...v,k:x.k,x:x.x,y:x.y};draw()}},zoom:zoomAt,pan,draw,viewport:()=>({...v,width,height})}
}
root.EVSMapView=Object.freeze({create});
})(globalThis);
