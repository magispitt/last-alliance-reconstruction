"use strict";
// Qualification of P16's benchmark: count the personnel domain, not all physical lots.
const H=require("../../m3-m4-gate/common.cjs"),F=require("../../m3-m4-gate/fixtures.cjs"),{E,assert,base,lots,cohort}=H;
let w=E.order(base,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"Owner decision 2026-12-21: depot freight hauled by trains, no flat cap",reason:"P16 runner"});
w=E.order(w,{kind:"permission",actor:"Near Harad",owner:"Native Men of the Southern Westlands",transit:true,supply:true,construction:true,reason:"P16 scenario assumption",evidence:"P16 runner: test passage grant, not historical"});
w=F.splitFoot(w,"p02b-home-11-005","p16-harad-8000",8000);
const ids=["p02b-home-11-004","p16-harad-8000"],counts={};
for(const id of ids)for(const l of lots(w,id)){const d=cohort(w,l).domain;counts[d]=(counts[d]??0)+l.quantity}
console.log(JSON.stringify({ids,counts,allLots:Object.values(counts).reduce((a,b)=>a+b,0)}));
assert.equal(counts.personnel,18000,"P16 benchmark must count people, excluding mounts and equipment");
