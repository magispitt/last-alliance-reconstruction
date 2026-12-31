"use strict";
// Draws the draft 3429 political map as a PNG. Needs Playwright with Chromium.
//   node evs/scripts/render_la3429_map.cjs <west|all> out.png [harondor="Harondor Men"] [map=ta1409]
const fs=require("node:fs"),{chromium}=require("playwright");
const [view,out,...rest]=process.argv.slice(2),picks=Object.fromEntries(rest.map(x=>x.split("="))),L=require("./"+(picks.map??"la3429")+"_map.cjs"),D=L.DRAWING;delete picks.map;
const VIEWS={west:{q:[3,180],row:[8,122],k:5.2,f:1},all:{q:[0,226],row:[2,149],k:4.1,f:1}},V=VIEWS[view];if(!V||!out)throw Error("Usage: west|all out.png");
const data=JSON.parse(fs.readFileSync(L.FILE,"utf8")),map=L.read("v63a_recovered_map.json"),hydro=L.read("v63a_recovered_hydrography.json"),SQ=Math.sqrt(3),k=V.k;
const X=q=>(q-V.q[0])*1.5*k,Y=row=>(row-V.row[0])*SQ*k,W=Math.round(X(V.q[1])),H=Math.round(Y(V.row[1])),LEG=150,hs=L.hexes(data,picks),at=new Map(hs.map(h=>[h.q+","+h.r,h])),info=new Map(data.regions.map(r=>[r.id,r]));
const f=n=>n.toFixed(1),corner=(x,y,i,s=k)=>f(x+s*Math.cos(i*Math.PI/3))+" "+f(y+s*Math.sin(i*Math.PI/3)),inside=(x,y)=>x>-9&&x<W+9&&y>-9&&y<H+9;
const fill={},hatch=[],edges={source:[],reading:[],same:[]},marks=[];
// The neighbour across the side from corner i to corner i+1.
const side=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]],terrain=new Map(map.cells.map(c=>[c[0]+","+c[1],map.terrains[c[4]]])),sourced=new Set(data.sourcedBorders.flatMap(([a,b])=>[a+"|"+b,b+"|"+a]));
for(const h of hs){const x=X(h.q),y=Y(h.r+h.q/2);if(!inside(x,y))continue;const p="M"+[0,1,2,3,4,5].map(i=>corner(x,y,i)).join("L")+"Z";
 (fill[h.holder]??=[]).push(p);if(info.get(h.region).thin)hatch.push(p);
 side.forEach(([a,b],i)=>{const o=at.get((h.q+a)+","+(h.r+b));if(!o)return void edges.same.push("M"+corner(x,y,i)+"L"+corner(x,y,i+1));if(i>2||o.region===h.region)return;
  if(o.holder===h.holder)return;edges[sourced.has(h.region+"|"+o.region)?"source":"reading"].push("M"+corner(x,y,i)+"L"+corner(x,y,i+1))});
 const t=terrain.get(h.q+","+h.r),m=k*.62;if(t==="mountain")marks.push(`M${f(x-m)} ${f(y+m*.6)}L${f(x)} ${f(y-m*.8)}L${f(x+m)} ${f(y+m*.6)}`);else if(t==="forest"&&(h.q+h.r)%2===0)marks.push(`M${f(x-m*.4)} ${f(y)}a${f(m*.4)} ${f(m*.4)} 0 1 1 ${f(m*.8)} 0Z`)}
const named=new Set(["Lune","Baranduin","Mitheithel","Bruinen","Gwathló","Glanduin","Isen","Limlight","Celebrant","Anduin","Entwash","Celduin","Poros","Harnen","Carnen","Gladden River"]);
const rivers=hydro.rivers.filter(r=>named.has(r[0])).map(r=>"M"+r[2].map(([x,y])=>f(X(x/1.5))+" "+f(Y(y/SQ))).join("L")).join("");
// [text, column, row, size, kind] kind: r realm, n neutral people, p place
const LABELS=D?D.labels(view):[["LINDON",16,30,25,"r"],["ARNOR",61,27,40,"r"],["IMLADRIS",92,46.3,13,"r"],["GREENWOOD",124,31,25,"r"],["LÓRINAND",125,48.6,21,"r"],["LÓRINAND",100.5,57.7,11,"r"],["KHAZAD-DÛM",92.5,50,13,"r"],["CALENARDHON",97,71,15,"n"],["GONDOR",99,91,27,"r"],["ITHILIEN",123.4,90.5,11,"n"],["Harondor Men",116,107,17,"n"],["MORDOR",150,85.5,36,"r"],
 ["MOUNTAIN ORCS",122,16,15,"r"],["Mountain",101,28.5,13,"r"],["Orcs",101,30.8,13,"r"],["Blue Mts",23,17.5,13,"n"],["Dwarves",23,19.8,13,"n"],["Eryn Vorn",37,62.5,12,"n"],["Dunlendings",73.5,54.6,13,"n"],["(old Eregion)",74,51.8,11,"n"],["Dunlendings",66,65,16,"n"],["Hill-men",82,18.6,14,"n"],["Drúedain",59.5,80.6,17,"n"],["Men of the Mountains",91.5,80.5,13,"n"],["Men of",105.5,34,12,"n"],["the Vales",105.5,36.2,12,"n"],["Men of",104.5,46.3,12,"n"],["the Vales",104.5,48.5,12,"n"],
 ["Fangorn",90.5,63.8,12,"n"],["Entwives",127,63.5,17,"n"],["Northmen",147,33.5,20,"n"],["Northmen",146,69.5,17,"n"],["Iron Hills Dwarves",154,26.6,12,"n"],["Longbeards",140,21.9,11,"n"],["Dorwinion",157,53,18,"n"],["Forodwaith",85,10.8,18,"n"],
 ["NEAR HARAD",146,113,24,"r"],["RHÛN",view==="all"?198:174.8,view==="all"?48:34,view==="all"?40:17,"r"],
 ...(view==="all"?[["KHAND",201,98,40,"r"],["FAR HARAD",150,140,32,"r"],["UMBAR",96,142,22,"r"],["Forodwaith",185,12,26,"n"]]:[]),
 ["Grey Havens",30,41,0,"p"],["Annúminas",51,33.5,0,"p"],["Fornost",59,32.5,-5,"p"],["Tharbad",63,56.5,0,"p"],["Rivendell",91,40.5,0,"p"],["Ost-in-Edhil (ruin)",76,57,0,"p"],["Gundabad",98,20,0,"p"],["Isengard",82,65,0,"p"],["Minas Anor",119,85.5,0,"p"],["Minas Ithil",126,84,0,"p"],["Pelargir",113,94.5,0,"p"],["Erebor",136.5,27,0,"p"],["Barad-dûr",136,80,0,"p"],["Dagorlad",128,72,0,"p"],["Amon Lanc",115,53.5,0,"p"],["Erech",91,79.5,0,"-"],["Morannon",126,75,0,"p"],...(view==="all"?[["Umbar",104,137,0,"p"]]:[])];
const esc=s=>s.replace(/&/g,"&amp;"),text=LABELS.map(([s,q,row,z,kind])=>{const x=X(q),y=Y(row);if(kind==="-")return"";
 if(kind==="p")return `<circle cx="${f(x)}" cy="${f(y)}" r="3.2" fill="#fff" stroke="#111" stroke-width="1.6"/><text class="p" x="${f(x+6)}" y="${f(y+4+z)}">${esc(s)}</text>`;
 return `<text class="${kind}" x="${f(x)}" y="${f(y+z*.35)}" font-size="${z*V.f}">${esc(s)}</text>`}).join("");
const by=s=>Object.entries(data.peoples).filter(([,p])=>p.side===s).slice(0,s==="neutral"?6:7).map(([,p])=>p.colour),sw=(x,cs)=>cs.map((c,i)=>`<rect x="${x+i*17}" y="${H+58}" width="17" height="22" fill="${c}"/>`).join("");
const c2=Math.round(W*.36),c3=Math.round(W*.69);
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H+LEG}"><defs><pattern id="h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.2" height="7" fill="#fff" fill-opacity=".38"/></pattern><clipPath id="c"><rect width="${W}" height="${H}"/></clipPath></defs>
<rect width="100%" height="100%" fill="#f7f3e8"/><g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="#cfdde6"/>${Object.entries(fill).map(([n,p])=>`<path d="${p.join("")}" fill="${data.peoples[n].colour}" stroke="${data.peoples[n].colour}" stroke-width=".7"/>`).join("")}
<path d="${hatch.join("")}" fill="url(#h)"/><path d="${marks.join("")}" fill="none" stroke="#1b1b1b" stroke-opacity=".3" stroke-width=".9"/><path d="${rivers}" fill="none" stroke="#3b78b5" stroke-width="1.6" stroke-opacity=".85"/>
<path d="${edges.same.join("")}" stroke="#5c6f7c" stroke-width="1" fill="none"/><path d="${edges.reading.join("")}" stroke="#fff" stroke-width="2" stroke-dasharray="3 2.4" fill="none"/><path d="${edges.source.join("")}" stroke="#111" stroke-width="3" stroke-linecap="round" fill="none"/>${text}</g>
<g class="l"><text x="16" y="${H+34}" class="t">${D?.title??"The political map in March S.A. 3429 (draft)"}</text>
${sw(16,by("free"))}<text x="16" y="${H+102}">${D?.legend[0]??"Peoples who fought Sauron"}</text>${sw(c2,by("sauron"))}<text x="${c2}" y="${H+102}">${D?.legend[1]??"Sauron and his side"}</text>${sw(c3,by("neutral"))}<text x="${c3}" y="${H+102}">${D?.legend[2]??"Everyone else"}</text>
<path d="M16 ${H+127}h40" stroke="#111" stroke-width="3.4"/><text x="64" y="${H+133}">Border from a text</text><path d="M${c2} ${H+127}h40" stroke="#777" stroke-width="3" stroke-dasharray="5 4"/><text x="${c2+48}" y="${H+133}">My reading (white)</text><rect x="${c3}" y="${H+115}" width="40" height="22" fill="#6f9fd8"/><rect x="${c3}" y="${H+115}" width="40" height="22" fill="url(#h)"/><text x="${c3+48}" y="${H+133}">Striped: few people live there</text></g></svg>`;
const css=`body{margin:0}text{font-family:"Liberation Serif",serif}.r{font-weight:bold;fill:#fff;stroke:#14181c;stroke-width:3.6px;paint-order:stroke;text-anchor:middle;letter-spacing:.06em}.n{font-weight:bold;fill:#1d1a14;stroke:#fffdf4;stroke-width:3.2px;paint-order:stroke;text-anchor:middle}.p{font:12.5px "Liberation Sans",sans-serif;fill:#111;stroke:#fff;stroke-width:2.8px;paint-order:stroke}.l text{font-size:19px;fill:#222}.l .t{font-size:27px;font-weight:bold}`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:W,height:H+LEG},deviceScaleFactor:2});await p.setContent(`<style>${css}</style>${svg}`);await p.screenshot({path:out});await b.close();console.log(out,W,H+LEG)})();
