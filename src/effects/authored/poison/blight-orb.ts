import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "blight-orb",
  "name": "Blight Orb",
  "category": "Poison",
  "tags": [
    "Projectiles"
  ],
  "description": "A diseased orb streaks forward and bursts into virulent droplets.",
  "style": "projectile",
  "seed": 2103,
  "palette": [
    "#122111",
    "#255120",
    "#4f992a",
    "#93e346",
    "#ddff93",
    "#f9ffe6"
  ],
  "frames": 78,
  "poster": 24,
  "loop": false,
  "groundY": 12,
  "radius": 24,
  "glow": [
    126,
    222,
    76
  ]
}
)
