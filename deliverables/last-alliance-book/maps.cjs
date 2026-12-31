"use strict";
// The printed maps. Land and marks are drawn as a picture; lines, days and names are drawn on top as vectors. A line
// joins two places an army marches between directly, with the days it takes by the engine's own march costs.
const D=require("./data.cjs"),N=require("./names.cjs"),s=D.state,SQ=Math.sqrt(3);
const FIELDS=[{id:"dagorlad",hex:"128,8",name:"Dagorlad",field:true}];
const NODES=[...s.sites.map(d=>({id:d.id,hex:d.hex,owner:d.owner,fort:d.fort>0,...N.site.get(d.id)})),...FIELDS].map(n=>{const [q,r]=n.hex.split(",").map(Number);return {...n,q,row:r+q/2}});
const DETOUR=1.22;
const LINKS=(()=>{const from=new Map(NODES.map(n=>[n.id,D.march(n.hex)])),d=(a,b)=>from.get(a.id).cost.get(b.hex)??Infinity,far=(a,b)=>(d(a,b)+d(b,a))/2,out=[];
 NODES.forEach((a,i)=>NODES.slice(i+1).forEach(b=>{const m=far(a,b);if(!Number.isFinite(m)||NODES.some(c=>c!==a&&c!==b&&far(a,c)<m&&far(c,b)<m&&far(a,c)+far(c,b)<=m*DETOUR))return;
  const path=from.get(a.id).path(b.hex);out.push({a,b,days:Math.round(m),hexes:D.dist(a.hex,b.hex),path,river:path.some((h,i)=>i&&D.crossing.has(D.pair(path[i-1],h)))})}));
 return out})();
const VIEWS={south:{q:[92,156],row:[66,105],k:12},north:{q:[8,112],row:[14,68],k:8},east:{q:[92,172],row:[13,68],k:9.4},harad:{q:[78,168],row:[96,149],k:8.6},west:{q:[46,122],row:[60,100],k:11},rhun:{q:[120,214],row:[17,111],k:6.4},whole:{q:[2,226],row:[2,149],k:4.6}};
const regionAt=(()=>{const m=new Map();let i=0;for(const [r,n] of D.political.runs)for(let k=0;k<n;k++){const c=D.recovered.cells[i++];if(r)m.set(c[0]+","+c[1],D.political.regions[r-1])}return m})();
const mix=(hex,k)=>"#"+[1,3,5].map(i=>Math.round(255-(255-parseInt(hex.slice(i,i+2),16))*k).toString(16).padStart(2,"0")).join("");
const colour=(f,k=.42)=>mix(D.political.peoples[f]?.colour??"#dddddd",k);
const RIVERS=new Set(["Lune","Baranduin","Mitheithel","Bruinen","Gwathló","Glanduin","Isen","Limlight","Celebrant","Anduin","Entwash","Celduin","Poros","Harnen","Carnen","Gladden River"]),GREAT=new Set(["Anduin","Lune","Gwathló","Isen"]);
const f1=n=>n.toFixed(1),esc=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;");
function frame(view){const V=VIEWS[view],k=V.k,X=q=>(q-V.q[0])*1.5*k,Y=row=>(row-V.row[0])*SQ*k;return {V,k,X,Y,W:Math.round(X(V.q[1])),H:Math.round(Y(V.row[1]))}}
// The land, as an SVG to be turned into a picture.
function land(view){
 const {k,X,Y,W,H}=frame(view),fill={},marks=[],trees=[],borders=[],coast=[],side=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]],corner=(x,y,i)=>f1(x+k*Math.cos(i*Math.PI/3))+" "+f1(y+k*Math.sin(i*Math.PI/3)),dry=h=>h&&!["water","outside","review"].includes(h.terrain);
 const holder=h=>s.hexes&&(h.owner??null);
 for(const h of s.hexes){const x=X(h.q),y=Y(h.r+h.q/2);if(x<-2*k||x>W+2*k||y<-2*k||y>H+2*k||!dry(h))continue;const c=h.owner?colour(h.owner):"#f1f1ee";(fill[c]??=[]).push("M"+[0,1,2,3,4,5].map(i=>corner(x,y,i)).join("L")+"Z");
  side.forEach(([a,b],i)=>{const o=D.hexes.get((h.q+a)+","+(h.r+b));if(!dry(o))coast.push("M"+corner(x,y,i)+"L"+corner(x,y,i+1));else if(i<3&&o.owner!==h.owner)borders.push("M"+corner(x,y,i)+"L"+corner(x,y,i+1))});
  const m=k*.62;if(h.terrain==="mountain")marks.push(`M${f1(x-m)} ${f1(y+m*.6)}L${f1(x)} ${f1(y-m*.8)}L${f1(x+m)} ${f1(y+m*.6)}`);else if(h.terrain==="hills"&&(h.q+2*h.r)%3===0)marks.push(`M${f1(x-m*.8)} ${f1(y+m*.3)}q${f1(m*.8)} ${f1(-m)} ${f1(m*1.6)} 0`);else if(h.terrain==="forest"&&(h.q+h.r)%2===0)trees.push(`M${f1(x-m*.45)} ${f1(y)}a${f1(m*.45)} ${f1(m*.45)} 0 1 1 ${f1(m*.9)} 0Z`);else if(h.terrain==="wetland")marks.push(`M${f1(x-m*.7)} ${f1(y)}h${f1(m*1.4)}M${f1(x-m*.3)} ${f1(y+m*.4)}h${f1(m*.6)}`);else if(h.terrain==="desolation"&&(h.q+h.r)%2===0)marks.push(`M${f1(x-m*.3)} ${f1(y-m*.3)}l${f1(m*.6)} ${f1(m*.6)}m0 ${f1(-m*.6)}l${f1(-m*.6)} ${f1(m*.6)}`)}
 const river=g=>D.hydro.rivers.filter(r=>g===GREAT.has(r[0])&&RIVERS.has(r[0])).map(r=>"M"+r[2].map(([x,y])=>f1(X(x/1.5))+" "+f1(Y(y/SQ))).join("L")).join("");
 return {W,H,svg:`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#dfe9ef"/>${Object.entries(fill).map(([c,p])=>`<path d="${p.join("")}" fill="${c}" stroke="${c}" stroke-width=".8"/>`).join("")}<path d="${trees.join("")}" fill="#2d4a35" fill-opacity=".28"/><path d="${marks.join("")}" fill="none" stroke="#1b1b1b" stroke-opacity=".34" stroke-width="${f1(k/8)}"/><path d="${river(false)}" fill="none" stroke="#4f88b8" stroke-width="${f1(k/7)}"/><path d="${river(true)}" fill="none" stroke="#1f5f98" stroke-width="${f1(k/3.2)}" stroke-linejoin="round"/><path d="${borders.join("")}" stroke="#fff" stroke-width="${f1(k/4)}" fill="none"/><path d="${coast.join("")}" stroke="#6d8494" stroke-width="${f1(k/9)}" fill="none"/></svg>`}}
// What is drawn on top. picture: address of the land picture.
function overlay(view,picture,{links=true,realms=[],small=1,title}={}){
 const {X,Y,W,H}=frame(view),inside=n=>{const x=X(n.q),y=Y(n.row);return x>8&&x<W-8&&y>8&&y<H-8},nodes=NODES.filter(inside),on=new Set(nodes.map(n=>n.id)),boxes=[],hit=b=>boxes.some(o=>b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1]),R=5.5*small,out=[],pills=[];
 for(const n of nodes){const x=X(n.q),y=Y(n.row);boxes.push([x-R-2,y-R-2,x+R+2,y+R+2])}
 const ls=links?LINKS.filter(l=>on.has(l.a.id)&&on.has(l.b.id)):[],size=11.5*small,z=13*small;
 for(const l of ls)out.push(`<path d="M${f1(X(l.a.q))} ${f1(Y(l.a.row))}L${f1(X(l.b.q))} ${f1(Y(l.b.row))}" class="ln${l.river?" rv":""}"/>`);
 const names=[];for(const n of [...nodes].sort((a,b)=>(b.field?2:b.fort?1:0)-(a.field?2:a.fort?1:0))){const x=X(n.q),y=Y(n.row),t=links?(n.code?n.code+" ":"")+n.name:n.name,w=t.length*z*.5+4,h=z*1.05;
  if(!links&&n.ours)continue;
  const spots=[[x+R+3,y-h/2],[x-R-3-w,y-h/2],[x-w/2,y-R-3-h],[x-w/2,y+R+3],[x+R,y-h-2],[x+R,y+3],[x-w-R,y-h-2],[x-w-R,y+3],[x-w/2,y-R-3-2*h],[x-w/2,y+R+3+h]].filter(([a,b])=>a>2&&a+w<W-2&&b>2&&b+h<H-2),at=spots.find(([a,b])=>!hit([a,b,a+w,b+h]))??spots[0];if(!at)continue;
  boxes.push([at[0],at[1],at[0]+w,at[1]+h]);names.push(`<text x="${f1(at[0]+w/2)}" y="${f1(at[1]+h*.8)}" class="${n.ours?"o":"t"}" font-size="${f1(n.ours?z*.88:z)}">${esc(t)}</text>`)}
 for(const l of ls){const ax=X(l.a.q),ay=Y(l.a.row),bx=X(l.b.q),by=Y(l.b.row),t=String(l.days),w=t.length*size*.52+5,h=size*1.1;
  if(Math.hypot(ax-bx,ay-by)<R*2+4)continue;
  const at=[.5,.42,.58,.35,.65,.28,.72,.2,.8].map(p=>[ax+(bx-ax)*p-w/2,ay+(by-ay)*p-h/2]),p=at.find(([a,b])=>!hit([a,b,a+w,b+h]))??at[0];boxes.push([p[0],p[1],p[0]+w,p[1]+h]);
  pills.push(`<rect x="${f1(p[0])}" y="${f1(p[1])}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h/2)}" class="pl${l.river?" rv":""}"/><text x="${f1(p[0]+w/2)}" y="${f1(p[1]+h*.8)}" class="d" font-size="${f1(size)}">${t}</text>`)}
 const dots=nodes.map(n=>{const x=X(n.q),y=Y(n.row),c=n.owner?D.political.peoples[n.owner].colour:"#fff";return n.field?`<path d="M${f1(x-R)} ${f1(y-R)}L${f1(x+R)} ${f1(y+R)}M${f1(x+R)} ${f1(y-R)}L${f1(x-R)} ${f1(y+R)}" stroke="#111" stroke-width="${f1(2.4*small)}"/>`:n.fort?`<rect x="${f1(x-R)}" y="${f1(y-R)}" width="${f1(2*R)}" height="${f1(2*R)}" fill="${c}" class="dt"/>`:`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(R*.82)}" fill="${c}" class="dt"/>`});
 const big=realms.map(([t,q,row,size])=>`<text x="${f1(X(q))}" y="${f1(Y(row))}" class="realm" font-size="${size}">${esc(t)}</text>`);
 return `<svg class="map" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title??"Map")}"><image href="${picture}" width="${W}" height="${H}"/>${big.join("")}${out.join("")}${pills.join("")}${dots.join("")}${names.join("")}</svg>`}
const MAPCSS=`.map{display:block;width:100%;height:auto;border:1px solid #1a1f26;background:#dfe9ef}.map text{font-family:"Alegreya Sans",sans-serif;text-anchor:middle;fill:#111}.map .ln{stroke:#20262d;stroke-width:1.5;stroke-opacity:.75;fill:none}.map .ln.rv{stroke:#1f5f98;stroke-dasharray:7 4;stroke-width:2;stroke-opacity:1}.map .pl{fill:#fff;stroke:#20262d;stroke-width:.8}.map .pl.rv{stroke:#1f5f98;stroke-width:1.5}.map .d{font-weight:700}.map .t{font-weight:800}.map .o{font-weight:500;font-style:italic}.map .t,.map .o{stroke:#fff;stroke-width:3px;paint-order:stroke;stroke-linejoin:round}.map .dt{stroke:#111;stroke-width:1.4}.map .realm{font-family:"Alegreya SC",serif;font-weight:800;fill:#fff;stroke:#1a1f26;stroke-width:4px;paint-order:stroke;letter-spacing:.06em}`;
async function pictures(browser,views=Object.keys(VIEWS),quality=82){const out={};for(const v of views){const {W,H,svg}=land(v),p=await browser.newPage({viewport:{width:W,height:H},deviceScaleFactor:v==="whole"?1.4:1.6});await p.setContent(`<style>body{margin:0}</style>${svg}`);out[v]="data:image/jpeg;base64,"+(await p.screenshot({type:"jpeg",quality})).toString("base64");await p.close()}return out}
module.exports={NODES,LINKS,VIEWS,FIELDS,overlay,pictures,colour,MAPCSS,regionAt};
