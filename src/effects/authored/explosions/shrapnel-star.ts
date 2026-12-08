import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "shrapnel-star",
  "name": "Shrapnel Star",
  "category": "Explosions",
  "tags": [
    "Impacts"
  ],
  "description": "A sharp explosion throws out a starburst of heated shrapnel.",
  "style": "burst",
  "seed": 2502,
  "palette": [
    "#25140d",
    "#62301a",
    "#ad5423",
    "#e89136",
    "#ffd17c",
    "#fff7df"
  ],
  "frames": 84,
  "poster": 28,
  "loop": false,
  "groundY": 18,
  "radius": 34,
  "glow": [
    255,
    150,
    84
  ]
}
)
