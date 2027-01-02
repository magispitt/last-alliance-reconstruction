# EVS v63b — owner-reviewed map corrections (2026-12-15)

The owner reviewed the v63a browser display and reported two concrete issues: dotted straight lines extending into the sea and an isolated Near Harad enclave in the east. Both are corrected by a narrow overlay on v63a, rather than by altering the recovered map reference or its archive.

## Offshore raster-edge fragments

49 unclaimed, non-playable review cells along the original raster edges: seven even columns C002–C014 at R000, and 42 odd columns C015–C097 at R116. These lie among water/outside cells, have no archived owner, claim, display terrain or playable land neighbor, and originated in palette-distance review of the raster boundary. The new opening classifies these cells as impassable water, so neither terrain, political, nor any other layer shows the white/pink dotted line. Cell identity, source evidence, legal land connectivity and genuine islands/coastlines are otherwise unchanged. The immutable v63a source reference remains available.

## Contiguous Near and Far Harad

The accepted R130 split created a ten-cell eastern Near Harad exclave, separated from the main Near Harad territory by Khand but adjacent to Far Harad. The owner requested contiguous regions. Reassign the entire disconnected pocket to Far Harad rather than opening a corridor through another faction. Axial cells: 192,33; 193,32; 194,31; 194,32; 195,31; 196,29; 196,30; 196,31; 197,29; 197,30. This changes initial territorial affiliation and actual opening control only, while preserving original archive owner/controller Harad and terrain. There are no sites in the pocket. R130 is retained elsewhere.

Connectivity verification: Near Harad claim 1,445, actual control 1,444; Far Harad claim 2,081, actual control 2,042. Each is one component both by geometric adjacency and by passable/legal movement adjacency. No Khand or other faction hex changes hands.

## Verification and delivery

The source-diff check verifies exactly 59 changed cells, with every other hex and all non-geography opening options and troop allocation identical to v63a. The 31,128-cell lattice, 25,394 playable land hexes and all sites, economic/physical allocations and blocked land edges remain identical. The browser-linked scenario matches native source; all six map modes return water on offshore cells, and the changed pocket returns Far Harad's political colour. Reproducible test: `node evs/browser/verify_v63b.cjs --opening`. The full native opening and month advancement passed. Direct comparison with the prior native starting snapshot confirms that only hexes and genesis differ; all groups, sites, physical lots, food, events, and all other state fields are identical. Real-browser/Windows/Defender acceptance remains unverified.

Use `evs/releases/EVS-v63b-offline.zip` and start New campaign. Older saves retain their original map; no migration or live campaign editing. No changes to main or CI.
