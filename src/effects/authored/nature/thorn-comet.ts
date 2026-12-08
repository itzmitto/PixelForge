import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "thorn-comet",
  "name": "Thorn Comet",
  "category": "Nature",
  "tags": [
    "Projectiles"
  ],
  "description": "A spiked seed-comet launches forward trailing leaves and thorny sparks.",
  "style": "projectile",
  "seed": 2201,
  "palette": [
    "#122010",
    "#235221",
    "#3d8b35",
    "#67c55f",
    "#c2f1ad",
    "#f4ffe8"
  ],
  "frames": 84,
  "poster": 26,
  "loop": false,
  "groundY": 12,
  "radius": 24,
  "glow": [
    122,
    205,
    112
  ]
}
)
