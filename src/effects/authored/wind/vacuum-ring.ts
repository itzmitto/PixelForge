import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "vacuum-ring",
  "name": "Vacuum Ring",
  "category": "Wind",
  "tags": [
    "Character Effects"
  ],
  "description": "A thin ring of compressed air spins and pulses around the center.",
  "style": "aura",
  "seed": 1702,
  "palette": [
    "#0f1919",
    "#1d4443",
    "#2f8780",
    "#63d0c8",
    "#cbfffa",
    "#f7ffff"
  ],
  "frames": 150,
  "poster": 34,
  "loop": true,
  "groundY": 8,
  "radius": 34,
  "glow": [
    122,
    224,
    214
  ]
}
)
