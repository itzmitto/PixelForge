import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "blast-rush",
  "name": "Blast Rush",
  "category": "Explosions",
  "tags": [
    "Projectiles",
    "Impacts"
  ],
  "description": "A rushing detonation streaks forward and erupts at close range.",
  "style": "projectile",
  "seed": 2503,
  "palette": [
    "#28120d",
    "#6a2615",
    "#c9481d",
    "#ff8f30",
    "#ffd670",
    "#fff9dc"
  ],
  "frames": 78,
  "poster": 24,
  "loop": false,
  "groundY": 12,
  "radius": 24,
  "glow": [
    255,
    138,
    64
  ]
}
)
