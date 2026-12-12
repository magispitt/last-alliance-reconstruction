"use strict";
// Source replay end of turn one; fixed fixture avoids coupling scenarios to later replay execution.
module.exports=[
  {
    "name": "Cannae",
    "M": 8,
    "AL": 3,
    "zoneWidth": 800,
    "expected": [
      70,
      84
    ],
    "historicalWinner": 1,
    "source": "Lost Battles pp77–83, figures 3–4 and 33; opening source replay deployed all 36 counters, with historical map orientation, general guard assignments and lead selections explicitly reconstructed. Terrain includes river flank and Punic rear hill; camps outside board.",
    "config": {
      "startTurn": 2,
      "order": [
        0,
        1
      ],
      "AL": 3,
      "keyZones": [
        7,
        12
      ],
      "campZones": [
        null,
        null
      ],
      "terrain": {
        "0": [
          "river"
        ],
        "5": [
          "river"
        ],
        "10": [
          "river"
        ],
        "15": [
          "river"
        ],
        "19": [
          "hill"
        ]
      },
      "units": [
        {
          "id": "R-leg-1",
          "side": 0,
          "code": "ALE",
          "zone": 1,
          "facing": 2,
          "status": "fresh"
        },
        {
          "id": "R-leg-2",
          "side": 0,
          "code": "ALE",
          "zone": 1,
          "facing": 2,
          "status": "fresh"
        },
        {
          "id": "R-leg-3",
          "side": 0,
          "code": "ALE",
          "zone": 1,
          "facing": 2,
          "status": "fresh"
        },
        {
          "id": "R-leg-4",
          "side": 0,
          "code": "ALE",
          "zone": 2,
          "facing": 2,
          "status": "fresh"
        },
        {
          "id": "R-leg-5",
          "side": 0,
          "code": "ALE",
          "zone": 2,
          "facing": 2,
          "status": "fresh"
        },
        {
          "id": "R-leg-6",
          "side": 0,
          "code": "ALE",
          "zone": 2,
          "facing": 2,
          "status": "fresh"
        },
        {
          "id": "R-leg-7",
          "side": 0,
          "code": "ALE",
          "zone": 2,
          "facing": 2,
          "status": "fresh"
        },
        {
          "id": "R-leg-8",
          "side": 0,
          "code": "ALE",
          "zone": 2,
          "facing": 2,
          "status": "fresh"
        },
        {
          "id": "R-leg-9",
          "side": 0,
          "code": "ALE",
          "zone": 2,
          "facing": 2,
          "status": "fresh"
        },
        {
          "id": "R-leg-10",
          "side": 0,
          "code": "ALE",
          "zone": 3,
          "facing": 2,
          "status": "fresh"
        },
        {
          "id": "R-leg-11",
          "side": 0,
          "code": "ALE",
          "zone": 3,
          "facing": 2,
          "status": "fresh"
        },
        {
          "id": "R-leg-12",
          "side": 0,
          "code": "ALE",
          "zone": 3,
          "facing": 2,
          "status": "fresh"
        },
        {
          "id": "R-sk-1",
          "side": 0,
          "code": "ALI",
          "zone": 7,
          "facing": 2,
          "status": "fresh"
        },
        {
          "id": "R-lev-1",
          "side": 0,
          "code": "LLI",
          "zone": 6,
          "facing": 2,
          "status": "fresh"
        },
        {
          "id": "R-lev-2",
          "side": 0,
          "code": "LLI",
          "zone": 8,
          "facing": 2,
          "status": "fresh"
        },
        {
          "id": "R-horse-1",
          "side": 0,
          "code": "AHC",
          "zone": 5,
          "facing": 2,
          "status": "fresh"
        },
        {
          "id": "R-horse-2",
          "side": 0,
          "code": "AHC",
          "zone": 4,
          "facing": 1,
          "status": "fresh"
        },
        {
          "id": "R-horse-3",
          "side": 0,
          "code": "AHC",
          "zone": 4,
          "facing": 1,
          "status": "fresh"
        },
        {
          "id": "C-vhi-1",
          "side": 1,
          "code": "VHI",
          "zone": 16,
          "facing": 0,
          "status": "fresh"
        },
        {
          "id": "C-vhi-2",
          "side": 1,
          "code": "VHI",
          "zone": 16,
          "facing": 0,
          "status": "fresh"
        },
        {
          "id": "C-vhi-3",
          "side": 1,
          "code": "VHI",
          "zone": 18,
          "facing": 0,
          "status": "fresh"
        },
        {
          "id": "C-vhi-4",
          "side": 1,
          "code": "VHI",
          "zone": 18,
          "facing": 0,
          "status": "fresh"
        },
        {
          "id": "C-hi-1",
          "side": 1,
          "code": "AHI",
          "zone": 12,
          "facing": 0,
          "status": "fresh"
        },
        {
          "id": "C-hi-2",
          "side": 1,
          "code": "AHI",
          "zone": 16,
          "facing": 0,
          "status": "fresh"
        },
        {
          "id": "C-hi-3",
          "side": 1,
          "code": "AHI",
          "zone": 16,
          "facing": 0,
          "status": "fresh"
        },
        {
          "id": "C-hi-4",
          "side": 1,
          "code": "AHI",
          "zone": 17,
          "facing": 0,
          "status": "fresh"
        },
        {
          "id": "C-hi-5",
          "side": 1,
          "code": "AHI",
          "zone": 17,
          "facing": 0,
          "status": "fresh"
        },
        {
          "id": "C-hi-6",
          "side": 1,
          "code": "AHI",
          "zone": 18,
          "facing": 0,
          "status": "fresh"
        },
        {
          "id": "C-li-1",
          "side": 1,
          "code": "ALI",
          "zone": 12,
          "facing": 0,
          "status": "fresh"
        },
        {
          "id": "C-li-2",
          "side": 1,
          "code": "ALI",
          "zone": 18,
          "facing": 0,
          "status": "fresh"
        },
        {
          "id": "C-vhc-1",
          "side": 1,
          "code": "VHC",
          "zone": 10,
          "facing": 0,
          "status": "fresh"
        },
        {
          "id": "C-vhc-2",
          "side": 1,
          "code": "VHC",
          "zone": 10,
          "facing": 0,
          "status": "fresh"
        },
        {
          "id": "C-hc-1",
          "side": 1,
          "code": "AHC",
          "zone": 10,
          "facing": 0,
          "status": "fresh"
        },
        {
          "id": "C-hc-2",
          "side": 1,
          "code": "AHC",
          "zone": 15,
          "facing": 3,
          "status": "fresh"
        },
        {
          "id": "C-lc-1",
          "side": 1,
          "code": "ALC",
          "zone": 14,
          "facing": 0,
          "status": "fresh"
        },
        {
          "id": "C-lc-2",
          "side": 1,
          "code": "ALC",
          "zone": 14,
          "facing": 0,
          "status": "fresh"
        }
      ],
      "generals": [
        {
          "id": "Paullus",
          "side": 0,
          "code": "UC",
          "zone": 1
        },
        {
          "id": "Varro",
          "side": 0,
          "code": "UL",
          "guardId": "R-horse-2"
        },
        {
          "id": "Hannibal",
          "side": 1,
          "code": "BC",
          "zone": 17
        },
        {
          "id": "Hasdrubal",
          "side": 1,
          "code": "AL",
          "guardId": "C-vhc-1"
        }
      ],
      "initialLeads": {
        "1": "R-leg-1",
        "2": "R-leg-4",
        "3": "R-leg-10",
        "4": "R-horse-2",
        "5": "R-horse-1",
        "6": "R-lev-1",
        "7": "R-sk-1",
        "8": "R-lev-2",
        "10": "C-hc-1",
        "12": "C-li-1",
        "14": "C-lc-1",
        "15": "C-hc-2",
        "16": "C-vhi-1",
        "17": "C-hi-4",
        "18": "C-vhi-3"
      }
    },
    "figure": 33,
    "sourcePage": 183
  }
];
