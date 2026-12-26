"use strict";
// First-campaign hints: one at a time, only when that step is next, gone once done, off with one click.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
class Elem{constructor(){this.children=[];this.on={};this.textContent="";this.hidden=false}append(...x){this.children.push(...x)}addEventListener(k,f){this.on[k]=f}click(){this.on.click()}}
const root={};new Function("globalThis","document",fs.readFileSync(path.join(__dirname,"hints.js"),"utf8"))(root,{createElement:()=>new Elem()});
const H=root.EVSHints,kept=new Map(),storage={getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,v)},start={campaign:null,referee:true,busy:false,trial:false,pane:"command",army:false,moving:false,orders:false,urgent:false,ran:false};
let page=start,box,again,h;const open=()=>{box=new Elem();again=new Elem();h=H.create(box,again,()=>page,storage)},see=change=>{page={...page,...change};h.update();return box.hidden?null:Object.keys(H.TEXT).find(k=>H.TEXT[k]===box.children[0].textContent)};
let n=0;const ok=(name,got,want)=>{assert.equal(got,want,name);n++};
open();
ok("nothing before a campaign starts",see({}),null);
ok("a new campaign asks which side you play",see({campaign:"a"}),"side");
ok("then it asks for an army",see({campaign:"a2",sided:true}),"select");
ok("a selected army asks for a move",see({army:true}),"move");
ok("no hint while the form asks for a destination",see({moving:true}),null);
ok("a preview asks for a commit",see({trial:true}),"commit");
ok("cancelling teaches nothing",(see({trial:false}),see({trial:true})),"commit");
ok("orders under way leave Continue to the next-step box",see({trial:false,moving:false,orders:true,campaign:"b"}),null);
ok("the first run explains Undo",see({campaign:"c",orders:false,ran:true}),"undo");
ok("a decision comes before a hint",see({urgent:true}),null);
ok("Undo is explained once",(see({urgent:false,campaign:"d"}),see({ran:false,army:false})),null);
ok("the Diplomacy tab explains itself",see({pane:"diplomacy"}),"diplomacy");
box.children[1].click();ok("one click turns every hint off",see({}),null);
open();ok("and they stay off after reopening",see({}),null);
again.click();ok("they can be brought back",box.hidden,false);
ok("a player running one faction gets none",see({referee:false}),null);
kept.set("evs-hints","{broken");open();ok("a damaged setting is ignored",see({referee:true}),"diplomacy");
console.log(JSON.stringify({checks:n}));
