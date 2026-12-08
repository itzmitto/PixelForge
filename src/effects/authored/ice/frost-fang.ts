import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "frost-fang",
  "name": "Frost Fang",
  "category": "Ice",
  "tags": [
    "Melee"
  ],
  "description": "A savage icy fang slices through the air with razor-cold light.",
  "style": "slash",
  "seed": 1402,
  "palette": [
    "#091625",
    "#1d3557",
    "#31709e",
    "#67b8d4",
    "#c4f0ff",
    "#f6ffff"
  ],
  "frames": 72,
  "poster": 22,
  "loop": false,
  "groundY": 18,
  "radius": 30,
  "glow": [
    150,
    225,
    255
  ]
}
)
