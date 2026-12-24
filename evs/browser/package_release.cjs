"use strict";
// Deterministic ZIP32 (stored, no compression). No player dependencies.
// Run: node evs/browser/package_release.cjs [output.zip] [source-commit]
const names=["index.html","strategic.css","runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","map_view.js","strategic_orders.js","diplomacy_ui.js","report_text.js","lb_board.js","wotr_scenarios.js","table_sheet.js","battle_guide.js","battle_ui.js","autosave.js","management_ui.js","campaign_command.js","logistics.js","campaign_play.js","suggest_diplomacy.js","suggest.js","command_ui.js","suggest_ui.js","logistics_ui.js","intel_ui.js","war_report.js","chronicle.js","ending.js","hints.js","strategic_ui.js","verify.html","verification.js","README.md","QUICK_START.txt","WHERE_THINGS_MOVED.md","RELEASE_NOTES.txt"];
function utf8(s){let out=[];for(let c of s){let n=c.codePointAt(0);if(n<128)out.push(n);else if(n<2048)out.push(192|n>>6,128|n&63);else if(n<65536)out.push(224|n>>12,128|n>>6&63,128|n&63);else out.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|n&63)}return Uint8Array.from(out)}
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let b=0;b<8;b++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
function crc32(bytes){let c=0xffffffff;for(let b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function hex(n){return n.toString(16).padStart(8,"0")}
function join(parts){let a=new Uint8Array(parts.reduce((n,p)=>n+p.length,0)),i=0;for(let p of parts){a.set(p,i);i+=p.length}return a}
function header(n,fields){let a=new Uint8Array(n),v=new DataView(a.buffer);for(let [o,size,x] of fields){if(size===2)v.setUint16(o,x,true);else v.setUint32(o,x,true)}return a}
function packageFiles(files,sourceCommit){
 if(!/^[0-9a-f]{40}$/.test(sourceCommit))throw Error("A full source commit SHA is required");
 for(let n of names)if(typeof files[n]!=="string")throw Error("Missing text resource: "+n);
 let manifest={version:"v83o",sourceCommit,entry:"index.html",diagnostics:"verify.html",format:"ZIP32 stored, UTF-8",files:names.map(n=>{let b=utf8(files[n]);return {name:n,bytes:b.length,crc32:hex(crc32(b))}})};
 let entries=[...names.map(n=>[n,utf8(files[n])]),["MANIFEST.json",utf8(JSON.stringify(manifest,null,2)+"\n")]],parts=[],central=[],offset=0;
 for(let [name,bytes] of entries){let fn=utf8(name),crc=crc32(bytes),size=bytes.length;
  let local=header(30,[[0,4,0x04034b50],[4,2,20],[6,2,0x800],[8,2,0],[10,2,0],[12,2,0x5d8f],[14,4,crc],[18,4,size],[22,4,size],[26,2,fn.length],[28,2,0]]);
  let record=header(46,[[0,4,0x02014b50],[4,2,20],[6,2,20],[8,2,0x800],[10,2,0],[12,2,0],[14,2,0x5d8f],[16,4,crc],[20,4,size],[24,4,size],[28,2,fn.length],[30,2,0],[32,2,0],[34,2,0],[36,2,0],[38,4,0],[42,4,offset]]);
  parts.push(local,fn,bytes);central.push(record,fn);offset+=local.length+fn.length+size
 }
 let dir=join(central),end=header(22,[[0,4,0x06054b50],[8,2,entries.length],[10,2,entries.length],[12,4,dir.length],[16,4,offset],[20,2,0]]);
 return {bytes:join([...parts,dir,end]),manifest}
}
function verifyZip(bytes,files,sourceCommit){
 let {manifest}=packageFiles(files,sourceCommit),expected=new Map([...names.map(n=>[n,utf8(files[n])]),["MANIFEST.json",utf8(JSON.stringify(manifest,null,2)+"\n")]]),v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const u16=o=>v.getUint16(o,true),u32=o=>v.getUint32(o,true),assert=(x,m)=>{if(!x)throw Error(m)},ascii=(p,n)=>String.fromCharCode(...bytes.subarray(p,p+n));
 let end=bytes.length-22;assert(u32(end)===0x06054b50&&u16(end+10)===expected.size,"Invalid central-directory end");let p=u32(end+16);assert(p+u32(end+12)===end,"Central directory bounds");let seen=new Set();
 while(p<end){assert(u32(p)===0x02014b50&&u16(p+10)===0,"Unsupported ZIP entry");let n=u16(p+28),name=ascii(p+46,n),size=u32(p+24),off=u32(p+42),crc=u32(p+16),src=expected.get(name);assert(src&&!seen.has(name)&&src.length===size,"Unexpected entry "+name);seen.add(name);
  assert(u32(off)===0x04034b50&&u32(off+14)===crc&&u32(off+18)===size&&u32(off+22)===size&&ascii(off+30,u16(off+26))===name,"Local entry mismatch "+name);
  let start=off+30+u16(off+26)+u16(off+28),data=bytes.subarray(start,start+size);assert(crc32(data)===crc&&data.every((b,i)=>b===src[i]),"CRC or bytes mismatch "+name);
  p+=46+n+u16(p+30)+u16(p+32)
 }
 assert(p===end&&seen.size===expected.size,"Missing ZIP entries");return {entries:seen.size,bytes:bytes.length,crc32:hex(crc32(bytes))}
}
function base64(bytes){let chars="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",chunks=[],s="";for(let i=0;i<bytes.length;i+=3){let a=bytes[i],b=bytes[i+1]??0,c=bytes[i+2]??0,n=a<<16|b<<8|c;s+=chars[n>>>18]+chars[n>>>12&63]+(i+1<bytes.length?chars[n>>>6&63]:"=")+(i+2<bytes.length?chars[n&63]:"=");if(s.length>=32768){chunks.push(s);s=""}}return chunks.join("")+s}
module.exports={names,packageFiles,verifyZip,base64,crc32,utf8};
if(require.main===module){let fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process"),source=process.argv[3]??cp.execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),files=Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),"utf8")])),out=process.argv[2]??"EVS-v83o-offline.zip";let {bytes}=packageFiles(files,source);console.log(verifyZip(bytes,files,source));fs.writeFileSync(out,bytes,{flag:"wx"});console.log("Wrote "+out)}

