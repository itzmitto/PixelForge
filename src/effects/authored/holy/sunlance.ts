import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "sunlance",
  "name": "Sunlance",
  "category": "Holy",
  "tags": [
    "Projectiles"
  ],
  "description": "A radiant spear of sunlight surges forward with a sanctified core.",
  "style": "projectile",
  "seed": 2002,
  "palette": [
    "#2a180a",
    "#8d5c19",
    "#d69c31",
    "#f3db72",
    "#fff1b1",
    "#fffdf2"
  ],
  "frames": 84,
  "poster": 26,
  "loop": false,
  "groundY": 12,
  "radius": 24,
  "glow": [
    255,
    222,
    116
  ]
}
)
