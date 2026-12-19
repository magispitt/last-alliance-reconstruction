"use strict";
// Deterministic browser-ready projection of the owner-approved P02D manifest.
// Source identities remain indexed against the pinned P02B artifact.
const fs=require("fs"),z=require("zlib"),crypto=require("crypto"),assert=require("assert/strict"),path=require("path");
const base=path.join(__dirname,"../reference");
function read(name){const raw=fs.readFileSync(path.join(base,name));return {sha:crypto.createHash("sha256").update(raw).digest("hex"),data:JSON.parse(z.gunzipSync(raw))}}
const b=read("p02b_formation_manifest.json.gz"),d=read("p02d_opening_approved_v2.json.gz"),m=d.data,r=m.roster;
assert.equal(d.sha,"064faf694139b1152cec10d4fe0d3b4e996f48b504c57392bc13c299aefbe180");
const refs=[...b.data.sourceLots,r.purchased],carry=new Map(m.carry.map(c=>[c.formation,c])),used=refs.map(()=>0);
function pieces(rows,owner){const n=new Map();for(const x of rows){assert(refs[x.lot]&&refs[x.lot].owner===owner&&Number.isSafeInteger(x.quantity)&&x.quantity>0);used[x.lot]+=x.quantity;n.set(x.lot,(n.get(x.lot)||0)+x.quantity)}return [...n]}
const groups=r.formations.map(f=>{const c=carry.get(f.id);assert(c&&c.site===f.site&&f.metrics.slots<=b.data.policy.physicalSlotCap);return {id:f.id,owner:f.owner,hex:f.hex,stock:c.stock,capacity:c.capacity,slots:f.metrics.slots,dailySP:f.metrics.dailySP,parts:pieces(f.packages.flatMap(p=>[{lot:p.primary,quantity:p.quantity},...p.companions]),f.owner)}});
const fixed=r.siteService.map(x=>({site:x.site,owner:x.owner,parts:pieces([x],x.owner)}));
const reserves=b.data.reserves.map(x=>({site:x.site,owner:refs[x.lot].owner,parts:pieces([x],refs[x.lot].owner)}));
assert.deepEqual(used,refs.map(x=>x.quantity));
const input={schema:"EVS-P02E-input-v1",sources:{p02b:b.sha,p02d:d.sha},rules:m.rules,slotCap:b.data.policy.physicalSlotCap,depots:m.depots.map(d=>({id:d.site,owner:d.owner,hex:d.hex,stock:d.openingStockSP,capacity:d.capacitySP,production:d.monthlySP,firstIssueDebitSP:d.firstIssueDebitSP})),groups,fixed,reserves,refs:refs.map(x=>[x.cohortId,x.owner,x.quantity]),draft:{stockId:r.purchased.cohortId,owner:r.purchased.owner,quantity:r.purchased.quantity,priceSP:r.purchase.priceSP,evidence:r.purchased.evidence},summary:m.summary};
const output=JSON.stringify(input)+"\n",target=path.join(base,"p02e_genesis_input.json");
if(process.argv.includes("--check"))assert.equal(fs.readFileSync(target,"utf8"),output);else fs.writeFileSync(target,output);
console.log("P02E input",refs.length,"source lots",groups.length,"groups",input.depots.length,"depots",output.length,"bytes");
