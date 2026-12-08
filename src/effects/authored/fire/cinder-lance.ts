import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "cinder-lance",
  "name": "Cinder Lance",
  "category": "Fire",
  "tags": [
    "Projectiles"
  ],
  "description": "A compact fire lance tears forward with a molten core and ember impact.",
  "style": "projectile",
  "seed": 1201,
  "palette": [
    "#2f1209",
    "#7f2312",
    "#d94a1b",
    "#ff8a2a",
    "#ffd36d",
    "#fff7d7"
  ],
  "frames": 72,
  "poster": 24,
  "loop": false,
  "groundY": 14,
  "radius": 24,
  "glow": [
    255,
    120,
    60
  ]
}
)
