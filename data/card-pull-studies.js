'use strict';
// English booster-pack samples. Odds are [per-pack probability for the tier, eligible card count].
// Zero count keeps the estimate at tier level. Rarity counts come from the English TCGdex checklist.
window.CARD_PULL_STUDIES = {
  "30th": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-30th-Celebration-Pull-Rates/587b3657-481a-4ab8-827c-68cd3ab585b0/",
    packs: 3000, tiers: {dr: [.2102,12], ir: [.1972,18], sir: [.0488,10], fr: [.0083,2]}
  },
  "me05": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Pitch-Black-Pull-Rates/069a5fda-2d1f-44a1-97de-b6dcdc5abfb8/",
    packs: 4000, tiers: {dr: [0.2,10], ir: [0.1111111,11], ur: [0.0833333,18], sir: [0.0125,6], mhr: [0.0009251,1]}
  },
  "me04": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Chaos-Rising-Pull-Rates/304e8bfc-175a-4d31-93fe-5bb1be11e5d2/",
    packs: 8500, tiers: {dr: [0.2,10], ir: [0.1111111,11], ur: [0.0833333,18], sir: [0.0120482,6], mhr: [0.001046,1]}
  },
  "me03": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Perfect-Order-Pull-Rates/73148119-ebcb-40b7-84b6-52b3a6d0c631/",
    packs: 3500, tiers: {dr: [0.2,9], ir: [0.1111111,11], ur: [0.0833333,18], sir: [0.0123457,6], mhr: [0.0005599,1]}
  },
  "me02.5": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Ascended-Heroes-Pull-Rates/60143d94-88a7-42ce-8e73-babd7b3fabd6/",
    packs: 2000, tiers: {ir: [0.1111111,33], ur: [0.047619,14], sir: [0.0142857,22], mhr: [0.0018519,2]}
  },
  "me02": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Phantasmal-Flames-Pull-Rates/9abae60d-b7fb-448f-874e-176f78d6a6ca/",
    packs: 5000, tiers: {dr: [0.2,10], ir: [0.1111111,13], ur: [0.0833333,17], sir: [0.0125,5], mhr: [0.0007937,1]}
  },
  "me01": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Mega-Evolution-Pull-Rates/40cbeedc-21ce-473b-aef1-74e3969d9f91/",
    packs: 5000, tiers: {dr: [0.2,10], ir: [0.1111111,22], ur: [0.0833333,22], sir: [0.009901,10], mhr: [0.0007937,2]}
  },
  "sv10.5b": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Black-Bolt-and-White-Flare-Pull-Rates/bac92199-a2a7-4668-b4a4-2647a111776f/",
    packs: 700, tiers: {dr: [0.2111,6], ir: [0.1639,69], ur: [0.0583,8], sir: [0.0125,7]},
    patterns: {"Poké Ball foil":[0.3056,0],"Master Ball foil":[0.0514,0]},
    pooled: true
  },
  "sv10.5w": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Black-Bolt-and-White-Flare-Pull-Rates/bac92199-a2a7-4668-b4a4-2647a111776f/",
    packs: 700, tiers: {dr: [0.2111,6], ir: [0.1639,70], ur: [0.0583,8], sir: [0.0125,7]},
    patterns: {"Poké Ball foil":[0.3056,0],"Master Ball foil":[0.0514,0]},
    pooled: true
  },
  "sv10": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Destined-Rivals-Pull-Rates/43ba832e-44c9-45a4-ae2e-594df2defdda/",
    packs: 8000, tiers: {dr: [0.2,17], ir: [0.0833333,23], ur: [0.0625,22], sir: [0.0106383,11], hr: [0.0067114,6]}
  },
  "sv09": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Journey-Together-Pull-Rates/1b9f379f-97cb-45cc-b6f6-a1a070a422cd/",
    packs: 8000, tiers: {dr: [0.2,16], ir: [0.0833333,11], ur: [0.0666667,11], sir: [0.0116279,6], hr: [0.0072993,3]}
  },
  "sv08.5": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Prismatic-Evolutions-Pull-Rates/d94889ea-f76a-4a13-b74d-5b0b071220a7/",
    packs: 1200, tiers: {dr: [0.1651,25], ur: [0.0746,12], ace: [0.0468,6], sir: [0.0222,32], hr: [0.0056,5]},
    patterns: {"Poké Ball foil":[0.331,100],"Master Ball foil":[0.0492,67]}
  },
  "sv08": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Surging-Sparks-Pull-Rates/6ccfb6ab-f26a-4ce8-bab5-5f91c85ec70e/",
    packs: 8000, tiers: {dr: [0.1694,18], ir: [0.0767,23], ur: [0.0674,21], ace: [0.0503,8], sir: [0.0115,11], hr: [0.0053,6]}
  },
  "sv07": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Stellar-Crown-Pull-Rates/2c0743dd-dbd0-4504-9ff8-be5a72dd04d1/",
    packs: 8000, tiers: {dr: [0.1666667,14], ir: [0.0769231,13], ur: [0.0666667,11], ace: [0.05,3], sir: [0.0111111,6], hr: [0.0072993,3]}
  },
  "sv06": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Twilight-Masquerade-Pull-Rates/f3eea967-e5fb-4108-8655-bb1c89587628/",
    packs: 8000, tiers: {dr: [0.1666667,14], ir: [0.0769231,21], ur: [0.0666667,21], ace: [0.05,6], sir: [0.0116279,11], hr: [0.0068493,6]}
  },
  "sv05": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Temporal-Forces-Pull-Rates/28c0ad22-00a4-428f-b22d-e7fee9ec50bc/",
    packs: 8000, tiers: {dr: [0.1683,15], ir: [0.0772,22], ur: [0.0667,18], ace: [0.05,7], sir: [0.0117,10], hr: [0.0072,6]}
  },
  "sv04": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Paradox-Rift-Pull-Rates/0b5fb648-38fc-4f61-a6af-57c2737b4a48/",
    packs: 8000, tiers: {dr: [0.1666667,20], ir: [0.0769231,34], ur: [0.0666667,28], sir: [0.0211,15], hr: [0.0121951,7]}
  },
  "sv03.5": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Scarlet-Violet%E2%80%94151-Pull-Rates/b237df74-fbb0-40d0-9e13-d69ee6e804d9/",
    packs: 1500, tiers: {dr: [0.125,12], ir: [0.085,16], ur: [0.0625,16], sir: [0.0311,7], hr: [0.0194,3]}
  },
  "sv03": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Obsidian-Flames-Pull-Rates/e2a66999-a7b5-4621-9765-c9a132e04bd2/",
    packs: 8000, tiers: {dr: [0.1428571,21], ir: [0.0769231,12], ur: [0.0666667,12], sir: [0.0313,6], hr: [0.0192308,3]}
  },
  "sv02": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Paldea-Evolved-Pull-Rates/1b7d3e70-9542-4a50-8692-1661e2316521/",
    packs: 8000, tiers: {dr: [0.1428571,17], ir: [0.0769231,36], ur: [0.0666667,26], sir: [0.0317,15], hr: [0.0175439,9]}
  },
  "sv01": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Scarlet-Violet-Pull-Rates/a7702fce-dd64-4a58-beb1-0f871c853215/",
    packs: 8000, tiers: {dr: [0.1428571,12], ir: [0.0769231,24], ur: [0.0666667,20], sir: [0.03125,10], hr: [0.0185185,6]}
  },
  "sv04.5": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Paldean-Fates-Pull-Rates/23de3e93-0d0f-4ae0-abc4-13664f3001a3/",
    packs: 1500, tiers: {dr: [0.1589,10], ur: [0.0661,5], sr: [0.2544,120], sur: [0.0772,12], ir: [0.0722,3], sir: [0.0172,8], hr: [0.0161,6]}
  },
  "sv06.5": {
    source: "https://www.poke-life.com/sets/shrouded-fable/#pull-rates",
    packs: 1008, tiers: {dr: [0.1686508,6], ace: [0.0575397,3], ir: [0.0813492,15], ur: [0.0714286,10], sir: [0.014881,5], hr: [0.0069444,5]},
    sample: "counted"
  },
  "me06": {
    source: "https://tcgtalk.com/guides/delta-reign-pull-rates",
    packs: 252, tiers: {dr: [0.2261905,10], ir: [0.0952381,14], ur: [0.0873016,17], sir: [0.015873,6], mhr: [0.0039683,1]},
    sample: "prerelease"
  },
  "swsh7": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Evolving-Skies-Pull-Rates/6a743d7b-e5ee-4fd6-9d18-64a636990e8c/",
    packs: 8000, tiers: {},
    groups: [{tier:'Alternate-art VMAX',odds:[6/1994,6],numbers:['205','209','212','215','218','220']}]
  },
  "swsh12.5": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Crown-Zenith-Pull-Rates/56af3032-cb34-4da1-92fb-9cf206d10c0f/",
    packs: 1900, tiers: {},
    groups: [{tier:'Secret Rare Pikachu',odds:[.0075,1],numbers:['160']}]
  },
  "swsh12.5gg": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Crown-Zenith-Pull-Rates/56af3032-cb34-4da1-92fb-9cf206d10c0f/",
    packs: 1900, tiers: {},
    groups: [{tier:'Gold Galarian Gallery VSTAR',odds:[.008,4],numbers:['GG67','GG68','GG69','GG70']}]
  },
  "swsh12": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Silver-Tempest-Pull-Rates/6490d591-e582-4930-8446-00e190876d30/",
    packs: 8000, tiers: {rad:[.0455,3]},
    groups: [{tier:'Alternate-art Pokémon V',rank:'special illustration rare',odds:[4/674,4],numbers:['177','181','184','186']}]
  },
  "swsh12tg": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Silver-Tempest-Pull-Rates/6490d591-e582-4930-8446-00e190876d30/",
    packs: 8000, tiers: {},
    groups: [
      {tier:'Non-V Trainer Gallery Pokémon',rank:'illustration rare',odds:[.0825,11],range:[1,11]},
      {tier:'Trainer Gallery V, VMAX or Trainer',rank:'ultra rare',odds:[.0308,17],range:[12,28]},
      {tier:'Gold Trainer Gallery VMAX',rank:'hyper rare',odds:[.009,2],range:[29,30]}
    ]
  },
  "swsh11": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Lost-Origin-Pull-Rates/ba20ac4d-9448-45ce-b919-d856d107c744/",
    packs: 8000, tiers: {rad:[.0501,3]},
    groups: [{tier:'Alternate-art Pokémon V',rank:'special illustration rare',odds:[.005,4],numbers:['177','180','184','186']}]
  },
  "swsh11tg": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-Lost-Origin-Pull-Rates/ba20ac4d-9448-45ce-b919-d856d107c744/",
    packs: 8000, tiers: {},
    groups: [
      {tier:'Non-V Trainer Gallery Pokémon',rank:'illustration rare',odds:[.0829,11],range:[1,11]},
      {tier:'Trainer Gallery V, VMAX or Trainer',rank:'ultra rare',odds:[.0317,17],range:[12,28]},
      {tier:'Gold Trainer Gallery VMAX',rank:'hyper rare',odds:[.0086,2],range:[29,30]}
    ]
  },
  "30th-c": {
    source: "https://www.tcgplayer.com/content/article/Pok%C3%A9mon-TCG-30th-Celebration-Pull-Rates/587b3657-481a-4ab8-827c-68cd3ab585b0/",
    packs: 3000, tiers: {}, product:'Regular 30th Celebration boosters',
    groups: [{tier:'Classic Collection card',rank:'classic collection',odds:[.1015,30]}]
  }
};
