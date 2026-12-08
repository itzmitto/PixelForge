import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "phoenix-dive",
  "name": "Phoenix Dive",
  "category": "Fire",
  "tags": [
    "Impacts",
    "Character Effects"
  ],
  "description": "A blazing phoenix-shaped mass dives down and erupts into sacred flame.",
  "style": "summon",
  "seed": 1202,
  "palette": [
    "#30110c",
    "#7c2218",
    "#d9481b",
    "#ff8d2d",
    "#ffd36b",
    "#fff7dd"
  ],
  "frames": 120,
  "poster": 46,
  "loop": false,
  "groundY": 20,
  "radius": 28,
  "glow": [
    255,
    124,
    70
  ]
}
)
