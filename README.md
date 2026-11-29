# Last Alliance reconstruction

Evidence-first reconstruction of Middle-earth in the War of the Last Alliance (S.A. 3429–3441), ultimately to estimate plausible faction armies and construct a Mighty Empires campaign.

## Current research stage
- First-order regional economy/population/military model: **Step 3Q (frozen)**.
- Second-order audits of history, demography, provisioning, operational attendance: **Rounds A–D complete as source audits**.
- Next: **construction-first playable Mighty Empires alpha**, with targeted third-order research where it affects play. Begin with the exact supplied rules and S.A. 3429 opening theatre. [Three-layer design](docs/THREE_LAYER_CAMPAIGN_DESIGN.md).
- **Actual deployed troops at Dagorlad remain UNKNOWN.** The familiar 38,964 Good vs 17,041 Evil figures are *conditional Roman-style funded 90-day comparisons*, not historically demonstrated armies.

## Repository workflow
Read [docs/RESEARCH_PROTOCOL.md](docs/RESEARCH_PROTOCOL.md), [docs/START_HERE.md](docs/START_HERE.md) and [research/queue.json](research/queue.json) before any research run. Record sourced findings and alternative calculations; **never silently alter the accepted checkpoint**. Place evidence-backed changes in a branch/pull request for human review. Each run should add concrete progress even when a proposed correction cannot be adopted.

This repository is private. The **full 36.5 MB cumulative research ZIP is now stored in GitHub** as 18 binary parts under `checkpoints/parts/`, with SHA-256 manifest and reassembly script. The detailed Step3Q, Step3L and Step4D source CSVs and scripts are also readable under `archive/stages/`. See [checkpoint instructions](checkpoints/README.md) and [import guide](docs/IMPORT_FULL_CHECKPOINT.md).

## Data interpretation
The dataset has 74 subregions and Minimal/Central/Maximal territorial presets. Economic value is in **tonnes of grain-value equivalent per year (tGVE/year)**, *not physical grains nor a verified Second Age GDP*. Cereal output, livestock stocks and iron flows use different units. Population and troop numbers are historical analogue estimates.

## Safety and research quality
Only source-backed numerical revisions. No synthetic coefficients chosen for gameplay balance, no invented citations or mislabelled source interpretations, no unsourced fixed combat/siege attrition rate. For accepted calculations, document input, units, source scope, assumptions and effect on each faction's total. Do not auto-merge research proposals.

This is research into fictional history, not a claim of precise Tolkien-provided army populations.

## Ultimate outcome
The hourly automation must advance the [full Mighty Empires delivery roadmap](docs/DELIVERY_ROADMAP.md) with explicit stage gates, research and campaign-building runs, and a playable final release. Historical uncertainties must never become fabricated facts; discretionary gameplay rules must be identified as such.
