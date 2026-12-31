"use strict";
// Short rations behind the walls (trial, 2026-12-31; off unless ordered, for every people). A garrison that has been shut
// in for a whole month goes on half rations, so the rest of its food lasts twice as long, and the hunger puts part of it
// out of action until it is fed in full again. Boats that get through (boats.cjs) bring full rations.
//  When and how much: at Przemysl the first general cut came on 1 December 1914, 25 days after the siege began, and food
//  for three months lasted four and a half. At Kut rations for 60 days lasted 147, with horses and the town's grain.
//  Caesar on Alesia: "scarcely thirty days' corn", but a little longer "by a sparing distribution" (Gallic War 7.71).
//  Half is a round middle of those, 1.5 to 2.45 times as long; horses are not eaten here.
//  LOSS: of 1,000 fit soldiers with nothing to eat, 140 a month fall out, so 70 on half rations. At Przemysl a fifth had
//  fallen out by the start of March, three months after the cut (72 in 1,000 a month), and 28,000 of 107,000 were invalids
//  at the surrender on 22 March (78). Nobody dies of it here.
const POLICY="short-rations-2026-12-31",AFTER=1,SHARE=500,LOSS=140;
module.exports={POLICY,AFTER,SHARE,LOSS};
