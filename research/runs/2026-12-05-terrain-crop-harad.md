# Terrain/crop compatibility and Harad military institution — 2026-12-05 UTC
Classification CONDITIONAL_CASE, M1/M2/M3. Continuation draft PR #8. No separate issue ID; LA-R3-001 is distinct Umma source issue, not resolved here. Source ledger research/proposals/SA3429_terrain_crop_harad_20261205.json, commit 92b97046f339783b454e10750ae0cf1d77995db6, readback blob 654c0c7506293fa1b7245f9cf9189362650294a8. Exact terrain and institutional input refs in JSON. 11 Central owners joined on territory area within .01km²; no independent or Khazad-dum group in terrain replay; no invented zero. 3 Harad presets. Readback and unit/aggregation tests passed in connector JS, not CI. No manual Actions dispatch or frozen/playable updates.

## Terrain diagnostic
C5 gentle near-river mapped artwork screen (8km fixed buffer, tone gradient, prior landcover precedence) is not true arable land. Q inherited net-of-seed cereal proxy; Lower Rhine 0.4t/ha/arable-year =40t/km² borrowed solely as sensitivity. Inverse fraction Q/(40*C5), dietary requirement/(40*C5*conversion) at .55/.8, not actual cultivated percentage. Unknown expedition = civilian-only test. Mordor retains original core Q in this join, not the earlier arid-core removal test. No terrain cap or claim of food surplus. 
| Faction | C5 km² | Output / C5 at common yield (%) | Food at .55 (%) | Food at .8 (%) |
|---|---:|---:|---:|---:|
|Gondor|148534.7|60.0|71.8|49.4|
|Arnor|133879.9|36.3|45.5|31.3|
|Mordor|115291.8|22.0|22.6|15.5|
|Lindon|65350.0|14.8|19.9|13.7|
|Greenwood|255.8|1287.0|2149.0|1477.4|
|Lorinand|1973.0|18.5|29.0|19.9|
|Imladris|3140.3|24.5|30.1|20.7|
|Harad|63486.7|35.2|41.4|28.5|
|Khand|69427.3|36.8|31.9|21.9|
|Rhun|166333.4|15.1|14.3|9.9|
|Umbar|3130.6|537.1|446.9|307.2|
Greenwood requires Q/40=3292km² vs C5=256, extra 3036km² at common yield if every C5 hectare used. Umbar Q/40=16815km² vs3131, extra13685km²; C5 only diagnostic of mapped river access and excluded woodland. Do not infer famine, irrigation or zero rainfed agriculture from this. Other values <100% are arithmetic compatibility, not feasibility. Khand/Rhun existing cereal proxies remain unsupported by irrigation evidence. Next obtain sector-level C5/C7/forest/rivers exact spatial crosswalk and separate woodland gardens, irrigation, rainfed agriculture, other foods. Distinguish crop productivity, settlement share and actual population.

## Harad
Fenwick et al. A Medieval Boom in the North-west Sahara, JIA8.2 (2021), pp140,158 images directly inspected https://discovery.ucl.ac.uk/id/eprint/10134701/; Sijilmasa palmery c100km², Tamdult cultivated >=5km² with 4–6 parallel canals; intensive labour, regional trade even in productive oases. No transfer of oasis count or crops. Alstola, Judeans in Babylonia (2020), pp109,182–184 https://www.academia.edu/41333502/Judeans_in_Babylonia_A_Study_of_Deportees_in_the_Sixth_and_Fifth_Centuries_BCE documents variable bow land holdings, coholders, obligations; no constant hectares per archer.
Levanoni, The Halqah in the Mamluk Army, MSR XV (2011) pp48–49 https://doi.org/10.6082/M1DV1H2N: 1315 quota24000, halqah8932; 10/24 cultivated land share royal, 14/24 amirs/halqah; 800 or1200 failed 1312 muster. Quota not actual army; slave and foreign recruitment disallows equating it with a resident trained pool. UN Population Bulletin31–32 (1991) pp84–85 https://digitallibrary.un.org/record/146942/files/un_1991_population_bulletin_31-32.pdf: 1298/1315 total3637000 feddans; Russell population 4–4.2m derives from assumed people per cultivated feddan, not census. Kumakura, Sugar to Grains, pp211–212 n31 https://dokumen.pub/studies-on-the-history-and-culture-of-the-mamluk-sultanate-12501517-1nbsped-9783737010313-9783847110316.html gives later medieval feddan6368m², uncertain 1315 transfer. PDF screenshots for Levanoni and UN unavailable, extracted text inspected. Egypt quota / population .5714–.6%; per assumed hectare .0103625, approx96.5ha per quota position, not personal fief or cost. Use Harad Q/.4 as land-equivalent diagnostic not mapped crop area. Population and land comparisons not independent since both Egyptian and Harad populations are crop/land-derived.
| Preset | Pop | Quota by population (4.2m/4m) | Quota by output-equivalent land |
|---|---:|---:|---:|
|Minimal|1201814|6868 / 7211|7880|
|Central|3535830|20205 / 21215|23184|
|Maximal|6558728|37478 / 39352|43005|
Harad no adopted expedition: regional levies/tribal or allied forces and allegiance unknown; quota alone not total fighting population. Existing Good pre-supply scenario retained, no combined Evil figure. Next independently investigate regional mobilisation, Harad ecological partition, Umbar and Greenwood crop evidence. M0–M6 unchanged 100/85/85/72/78/52/0. Construction-first opening alpha priority preserved.
