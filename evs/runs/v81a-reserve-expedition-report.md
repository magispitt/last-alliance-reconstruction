# EVS v81a reserve-expedition workflow

Source 0495c5ed22f6c4b87057a1bd86cafba8ed84440a; ZIP SHA-256 0f5d36af49afa7eb2c31ca405ad1c67028467a3e83623094a720c89121ad14d8; 2,876,890 bytes; ZIP CRC32 b8250878; 27 entries. All 26 source resources match the exact source commit, and the uploaded archive matches local Git blob 76a7028add1a82baa547a98a106b2bb0328c274a.

## Player workflow

Command scopes now include eligible dormant reserve sites, including combined Harad (Near and Far). Choose Mobilise reserves & march, select actual home sites and any currently available standing formations, set the maximum ordinary foot per muster site (default 1,000, exact batches specified in forecast), and enter/inspect any traversable hex. Forecast requires full starting food, protects current forces, uses existing legal freight and physical construction by available selected-faction builders, waits for production or release where needed, recruits conserved roster lots and assigns finite march operations. Approval is metadata-only; subsequent paid advances actually execute. No new food, diplomatic rights, production, roster or capacity is fabricated. Existing advanced controls retained. Parent command links child marches; cancellation remains transactional.

## Why Harad is not yet deployable

The original v43g site-mobilisation table marks the three Harad sites' "Hybrid conservative monthly market" as zero, and the opening set initial stock at twice that column. Legacy staged figures in the same source are 2,778, 46,409 and 5,487, respectively, but those use a different supply abstraction and are not an authorisation to import troops/food. All three sites have no supply rights to a stocked producer at the opening. Selecting combined Harad and 1,000 ordinary foot per site produces precise 60,000 food/site holds. No simulation month or authorisation occurs. This is an economic-model limitation, not a historical or canonical assertion of zero agriculture. An explicitly approved economic-model assumption is still needed to make the starting Harad scenario deployable; diplomacy, territorial access and route capacity may introduce further constraints. No opening data were revised.

## Local verification

- Actual opening: combined Harad exposed all three dormant sites, blocked without committing.
- Actual opening: 1,000 Umbar reserve ordinary foot raised, marched to 104,85 by May S.A. 1693 (two months), one actual relay, freight, zero deficits, exact save replay.
- Disposable tests: existing legal donor freight before recruitment, two months; local production accumulation before recruitment, four months; physically available builder constructs missing pre-muster relay, three months.
- All nine Node regression suites passed (verify_v81a_expedition, verify_v80a_forecast, verify_v78a_play, verify_v78a_ui with 17 checks, verify_battles, verify_v69a_core, verify_v71a_ui, verify_v76a_isolation, verify_v77a_efficiency). UI harness is browser-shaped rather than a live rendering. Full GitHub browser engine and real-browser workflows were running when published; previous v80a workflows both completed successfully.
- Existing historical/geographic inputs, engine physical rules, resource quantities and prior save semantics preserved. New optional validated command deployment metadata links each recruited group to its finite march. Limited to ordinary foot under current recruitment rules, bounded forecast, no exhaustive route optimization or automatic economic-policy changes. 
