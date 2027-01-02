# v65a — inherited blocked-edge audit (2026-12-16)

## Decision

All 41 independently blocked land-to-land edges inherited from the recovered geography remain unchanged. Terrain adjudication in v64a resolved land cells, not independent edge restrictions. A blocked edge forbids a particular crossing, not movement into either cell from every direction. This review does not establish authorial intent or an authoritative obstacle at any individual edge.

- 5 mountain-related edges are geographically plausible barriers but not independently verified.
- 18 edges connect columns q198 and q199 (16 open/open, 2 desert/desert): the concentration is suspicious of a raster seam or imported boundary artifact, but does not establish one.
- 18 other nonmountain edges require specific provenance.
- Five edge segments geometrically intersect recovered river vectors. Intersection alone does not imply impassability, and neither the absence of a vector nor the terrain pair establishes that a crossing ought to be legal.

Method: inventory inherited blocked edges, look up the v64a endpoint terrain and recovered territorial claims, compare the straight endpoint-to-endpoint segment with recovered river polylines, and classify by terrain and column concentration. Claims are contextual rather than proof of a barrier. No rules, terrain, ownership or blocked edges were changed by this UI release.

## Edge inventory

| From | To | Terrain | Claims | Geometric river intersection | Classification |
|---|---|---|---|---|---|
| 125,12 | 126,12 | desolation / mountain | Northmen / Mordor | — | Mountain-related, plausible barrier |
| 125,13 | 126,12 | mountain / mountain | Mordor / Mordor | — | Mountain-related, plausible barrier |
| 126,12 | 127,12 | mountain / desolation | Mordor / Mordor | — | Mountain-related, plausible barrier |
| 127,15 | 128,14 | mountain / mountain | Mordor / Mordor | — | Mountain-related, plausible barrier |
| 128,14 | 129,14 | mountain / desolation | Mordor / Mordor | — | Mountain-related, plausible barrier |
| 99,73 | 100,73 | desert / desert | Native coastal Men of future Umbar / Native coastal Men of future Umbar | — | Nonmountain, provenance required |
| 100,71 | 100,72 | desert / desert | Native coastal Men of future Umbar / Native coastal Men of future Umbar | — | Nonmountain, provenance required |
| 101,68 | 102,68 | desert / desert | Harad / Harad | — | Nonmountain, provenance required |
| 101,69 | 102,68 | desert / desert | Harad / Harad | — | Nonmountain, provenance required |
| 102,66 | 103,66 | open / open | Harad / Harad | — | Nonmountain, provenance required |
| 102,67 | 102,68 | desert / desert | Harad / Harad | — | Nonmountain, provenance required |
| 103,65 | 103,66 | open / open | Harad / Harad | — | Nonmountain, provenance required |
| 110,83 | 111,83 | hills / hills | Native coastal Men of future Umbar / Harad | — | Nonmountain, provenance required |
| 110,84 | 111,83 | hills / hills | Native coastal Men of future Umbar / Harad | — | Nonmountain, provenance required |
| 111,79 | 112,79 | hills / hills | Harad / Harad | — | Nonmountain, provenance required |
| 111,82 | 111,83 | desert / hills | Harad / Harad | — | Nonmountain, provenance required |
| 111,82 | 112,81 | desert / desert | Harad / Harad | — | Nonmountain, provenance required |
| 111,82 | 112,82 | desert / desert | Harad / Harad | — | Nonmountain, provenance required |
| 194,21 | 195,20 | desert / desert | Khand / Khand | Stream | Nonmountain, provenance required |
| 198,-24 | 199,-24 | open / open | Rhun / Rhun | — | Column-boundary cluster, possible seam |
| 198,-23 | 199,-23 | open / open | Rhun / Rhun | — | Column-boundary cluster, possible seam |
| 198,-22 | 199,-23 | open / open | Rhun / Rhun | Stream | Column-boundary cluster, possible seam |
| 198,-22 | 199,-22 | open / open | Rhun / Rhun | — | Column-boundary cluster, possible seam |
| 198,-21 | 199,-22 | open / open | Rhun / Rhun | — | Column-boundary cluster, possible seam |
| 198,-21 | 199,-21 | open / open | Rhun / Rhun | — | Column-boundary cluster, possible seam |
| 198,-20 | 199,-21 | open / open | Rhun / Rhun | — | Column-boundary cluster, possible seam |
| 198,-20 | 199,-20 | open / open | Rhun / Rhun | — | Column-boundary cluster, possible seam |
| 198,-19 | 199,-20 | open / open | Rhun / Rhun | — | Column-boundary cluster, possible seam |
| 198,-19 | 199,-19 | open / open | Rhun / Khand | Stream | Column-boundary cluster, possible seam |
| 198,-18 | 199,-19 | open / open | Khand / Khand | Stream | Column-boundary cluster, possible seam |
| 198,-18 | 199,-18 | open / open | Khand / Khand | — | Column-boundary cluster, possible seam |
| 198,-16 | 199,-17 | open / open | Khand / Khand | — | Column-boundary cluster, possible seam |
| 198,-14 | 199,-15 | open / open | Khand / Khand | Stream | Column-boundary cluster, possible seam |
| 198,-14 | 199,-14 | open / open | Khand / Khand | — | Column-boundary cluster, possible seam |
| 198,-12 | 199,-12 | open / open | Khand / Khand | — | Column-boundary cluster, possible seam |
| 198,10 | 199,9 | desert / desert | Khand / Khand | — | Column-boundary cluster, possible seam |
| 198,10 | 199,10 | desert / desert | Khand / Khand | — | Column-boundary cluster, possible seam |
| 199,9 | 199,10 | desert / desert | Khand / Khand | — | Nonmountain, provenance required |
| 199,9 | 200,9 | desert / desert | Khand / Khand | — | Nonmountain, provenance required |
| 200,8 | 200,9 | desert / desert | Khand / Khand | — | Nonmountain, provenance required |
| 209,-1 | 209,0 | desert / desert | Khand / Khand | — | Nonmountain, provenance required |

## Follow-up

Inspect source-map and original blocked-edge authoring evidence, prioritizing the q198–199 cluster. Seek an explicit owner ruling on specific corrections only after documenting their effects on campaign connectivity. v65a provides clearer route failure diagnostics; it does not silently open questionable crossings.
