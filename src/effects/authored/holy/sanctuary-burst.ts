import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "sanctuary-burst",
  "name": "Sanctuary Burst",
  "category": "Holy",
  "tags": [
    "Impacts",
    "Character Effects"
  ],
  "description": "A holy eruption blooms outward in layered rings of golden light.",
  "style": "burst",
  "seed": 2003,
  "palette": [
    "#29180a",
    "#8c5c18",
    "#d59c31",
    "#f0d96f",
    "#fff2b4",
    "#fffdf4"
  ],
  "frames": 102,
  "poster": 38,
  "loop": false,
  "groundY": 18,
  "radius": 30,
  "glow": [
    255,
    223,
    120
  ]
}
)
