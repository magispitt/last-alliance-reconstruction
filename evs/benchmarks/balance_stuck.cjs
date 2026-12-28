// Which armies keep a month from ending at an enemy town or fortress, from a balance war's save: BR=<browser folder> node balance_stuck.cjs save.json out.json
const fs=require("fs"),path=require("path"),[,,from,to]=process.argv,B=process.env.BR||path.join(__dirname,"../browser"),r={};
for(const n of ["runtime","engine-tactical","engine-campaign","data-ledger","data-opening","data-geography","data-map","data-hydro","data-prices"])new Function("globalThis",fs.readFileSync(path.join(B,n+".js"),"utf8"))(r);
const E=r.EVS,S=E.context().S,w=E.resume(fs.readFileSync(from,"utf8")),s=w.state,kinds=new Map(s.roster.cohorts.map(c=>[c.id,c]));
const army=g=>{const lots=s.roster.lots.filter(l=>l.place==="group:"+g.id),n={};for(const l of lots){const c=kinds.get(l.cohortId),k=[c.domain,c.kind,l.status].join("/");n[k]=(n[k]??0)+l.quantity}
 return {id:g.id,owner:g.owner,command:g.command,troops:n,group:g,operations:w.command.operations.filter(o=>o.members.some(m=>m.id===g.id)).map(o=>({name:o.name,kind:o.kind,target:o.target,paused:o.paused,createdTurn:o.createdTurn})),events:s.events.filter(e=>e.group===g.id).slice(-8)}};
const places=s.sites.filter(d=>s.groups.some(g=>g.hex===d.hex&&S.present(s,g)&&S.relation(s,g.owner,d.owner)==="hostile"));
fs.writeFileSync(to,JSON.stringify({turn:s.turn,contacts:S.contacts(s),places:places.map(d=>({site:d,sieges:s.sieges.filter(z=>z.site===d.id).slice(-2),armies:s.groups.filter(g=>g.hex===d.hex).map(army)}))},null,1));
