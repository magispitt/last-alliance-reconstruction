"use strict";
// Exercise the unchanged finite-POI runner with automatic construction disabled.
// ROADMAP P04 / §4 require ordinary domestic deployment on the opening network.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),Module=require("node:module");
const runner=path.resolve(__dirname,"../poi120-2026-12-21/m2rt.cjs");
const index=process.argv[2]??"89",out=process.argv[3];
assert(out,"Usage: node opening-network-only.cjs 89 /tmp/opening-network.jsonl");
const raw=fs.readFileSync(runner,"utf8");
const start="let list;if(kind===";
assert.equal(raw.split(start).length,2);
const draft="cur=d.next;opIds.push(d.id)";
assert.equal(raw.split(draft).length,2);
const marker="if(nxt.state.turn>prevTurn)";
assert.equal(raw.split(marker).length,2);
const code=raw
 .replace(start,"w0=L.configure(w0,{build:false});const initialSites=new Set(w0.state.sites.map(d=>d.id));\n"+start)
 .replace(draft,"cur=L.configure(d.next,{build:false});opIds.push(d.id)")
 .replace(marker,"if(L.data(nxt).build)throw Error('Construction reenabled in opening-only trial');if(nxt.state.sites.some(d=>!initialSites.has(d.id)))throw Error('New depot in domestic opening-only trial: '+nxt.state.sites.filter(d=>!initialSites.has(d.id)).map(d=>d.id).join(','));\n  "+marker);
const mod=new Module(runner,module);mod.filename=runner;mod.paths=Module._nodeModulePaths(path.dirname(runner));
process.argv=[process.execPath,runner,"poi","haul",index,String(+index+1),out];mod._compile(code,runner);
