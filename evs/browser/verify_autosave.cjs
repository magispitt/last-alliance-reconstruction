"use strict";
// Autosave rules against an in-memory store. Real browser storage is covered by benchmarks/playtest_autosave.cjs.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};new Function("globalThis",fs.readFileSync(path.join(__dirname,"autosave.js"),"utf8"))(root);
const {create,SLOT,PREVIOUS}=root.EVSAutosave,memory=new Map();let fail=false,puts=0,states=[];
const store={get:async k=>memory.get(k),put:async r=>{if(fail)throw Error("quota");puts++;memory.set(r.key,r)}},record=(key,w)=>({key,document:w.id}),wait=()=>new Promise(r=>setImmediate(r));
const make=session=>create({store,record,session,onState:s=>states.push(s),delay:null});
(async()=>{
 const a=make("a"),one={id:"one"};a.changed(one);await a.flush();assert.equal(memory.get(SLOT).document,"one");const n=puts;a.changed(one);await a.flush();assert.equal(puts,n,"an unchanged campaign is not written again");
 a.changed({id:"one+"});await a.flush();assert.equal(memory.get(SLOT).document,"one+");assert(!memory.has(PREVIOUS),"continuing the same campaign makes no second copy");
 a.replaced();a.changed({id:"two"});await a.flush();assert.equal(memory.get(PREVIOUS).document,"one+","a new campaign keeps the one before it");assert.equal(memory.get(PREVIOUS).key,PREVIOUS);
 // Another visit that does not continue the saved campaign keeps it; one that does carries on in place.
 const b=make("b");b.changed({id:"three"});await b.flush();assert.equal(memory.get(PREVIOUS).document,"two");
 const c=make("c");await c.adopt();c.replaced(true);c.changed({id:"three+"});await c.flush();assert.equal(memory.get(SLOT).document,"three+");assert.equal(memory.get(PREVIOUS).document,"two");
 // Two tabs: neither erases the other's campaign.
 b.changed({id:"tab b"});await b.flush();assert.equal(memory.get(PREVIOUS).document,"three+");
 fail=true;c.changed({id:"lost"});await c.flush();assert.equal(states.at(-1),"failed");assert.equal(memory.get(SLOT).document,"tab b","a failed write leaves the last save");fail=false;c.changed({id:"again"});await c.flush();assert.equal(states.at(-1),"saved");
 // Bursts are written once, with the newest state.
 let run=null;const d=create({store,record,session:"d",delay:f=>{run=f}});const p=puts;d.changed({id:"x"});d.changed({id:"y"});await run();await wait();assert.equal(memory.get(SLOT).document,"y");assert(puts-p<=2);
 console.log("PASS autosave: 11 checks");
})().catch(e=>{console.error(e);process.exitCode=1});
