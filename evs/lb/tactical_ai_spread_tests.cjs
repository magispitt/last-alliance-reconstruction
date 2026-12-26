"use strict";
// The computer player forms a centre and two wings, and that beats the earlier player, which put everybody in the centre.
const A=require("./tactical_ai.cjs"),assert=require("node:assert/strict");let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const kinds=["AHI","ALI","AHI","VHI","AAR","AHI","ALI","AHC"],army=(side,size,shift=0)=>Array.from({length:size},(_,i)=>({id:side+":"+i,code:kinds[(i+shift)%8],side,zone:null,facing:null}));
const cfg=(size,first,shift=0)=>({startTurn:1,AL:4,order:[first,1-first],terrain:{},units:[...army(0,size,shift),...army(1,size,shift+3)]});
const widest=(opt)=>{const G=require("./native_game.cjs"),s=G.create(cfg(12,0)),die=A.dice(7);let most=0;while(!s.ended&&s.turn<4){const side=s.order[s.orderIndex],roll=die(),sky=die();G.begin(s,roll,sky,A.beginOptions(s,side,sky));A.takeTurn(s,die,opt,opt);for(const i of [0,1])most=Math.max(most,new Set(s.units.filter(u=>u.side===i&&u.zone!==null&&["fresh","spent"].includes(u.status)).map(u=>u.zone%5)).size)}return most};
t("an army of twelve counters uses the centre and both wings; the earlier player used one column",()=>{assert.ok(widest({})>=3);assert.equal(widest({massed:true}),1)});
t("it wins more battles than the earlier player, each taking both sides of the same battles",()=>{let won=0,lost=0;
 for(let i=0;i<24;i++)for(const side of [0,1]){const g=A.play(cfg(9+i%6,i%2,i),900+i,{sides:side?[{massed:true},{}]:[{},{massed:true}]}),loser=g.state.fieldLoser;if(loser===side)lost++;if(loser===1-side)won++}
 console.log("  "+won+" won, "+lost+" lost");assert.ok(won>lost,won+" to "+lost)});
console.log(n+" computer-player spread checks passed");
