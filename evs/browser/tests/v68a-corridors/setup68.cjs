const dir='/tmp/evs68/';
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js"])require(dir+n);
const E=global.EVS,C=global.EVSCommand,L=global.EVSLogistics,S=E.context().S;
module.exports={E,C,L,S};
