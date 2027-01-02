const {E,S}=require('./setup68.cjs'),assert=require('assert');let w=require('/tmp/stress68-both-save.json'),r=require('/tmp/stress68-both.json').at(-1);
assert(w.state.turn===r.turn&&r.stop&&r.risk.length);
let z=E.order(w,{kind:'end-month',reason:'Disposable override solely to verify ration hold prediction'});
let actual=z.state.groups.filter(g=>g.lastSupply?.deficit).map(g=>({id:g.id,gap:g.lastSupply.deficit}));
assert.deepStrictEqual(actual,r.risk);assert(S.validate(z.state));assert.strictEqual(w.state.turn,r.turn);
console.log('Exact ration forecast agrees with actual month-end',actual);
w=require('/tmp/westcon68-save.json');r=require('/tmp/westcon68.json').at(-1);
z=E.order(w,{kind:'end-month',reason:'Disposable western ration hold verification'});
actual=z.state.groups.filter(g=>g.lastSupply?.deficit).map(g=>({id:g.id,gap:g.lastSupply.deficit}));assert.deepStrictEqual(actual,r.risk);assert(S.validate(z.state));
for(const name of ['mordor68','north68']){w=require('/tmp/'+name+'-save.json');z=E.order(w,{kind:'end-month',reason:'Complete fifth recurring freight month for corridor test'});assert(z.state.groups.every(g=>!g.lastSupply?.deficit));assert(S.validate(z.state))}
