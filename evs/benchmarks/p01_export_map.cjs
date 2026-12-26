const fs = require('fs'), path = require('path');
const dir = process.argv[2] || 'evs/browser', out = process.argv[3] || 'map81.json';
const r = {};
for (const n of ['runtime.js','engine-tactical.js','engine-campaign.js','data-ledger.js','data-geography.js','data-map.js','data-hydro.js','data-prices.js','map_model.js','strategic_orders.js','campaign_command.js','logistics.js','campaign_play.js'])
  new Function('globalThis', fs.readFileSync(path.join(dir,n),'utf8'))(r);
const E=r.EVS,s=E.open().state;
fs.writeFileSync(out, JSON.stringify({version:E.version,hexes:s.hexes,sites:s.sites,groups:s.groups,factions:s.factions,rules:s.rules,relations:s.relations,permissions:s.permissions,blocked:s.blocked,sieges:s.sieges}));
