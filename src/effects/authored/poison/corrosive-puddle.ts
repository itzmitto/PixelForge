import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "corrosive-puddle",
  "name": "Corrosive Puddle",
  "category": "Poison",
  "tags": [
    "Character Effects"
  ],
  "description": "A bubbling ring of corrosive poison churns and breathes around the center.",
  "style": "aura",
  "seed": 2101,
  "palette": [
    "#102010",
    "#21481f",
    "#4b8f2a",
    "#8cda44",
    "#d8ff8d",
    "#f7ffe3"
  ],
  "frames": 150,
  "poster": 34,
  "loop": true,
  "groundY": 12,
  "radius": 30,
  "glow": [
    128,
    226,
    82
  ]
}
)
