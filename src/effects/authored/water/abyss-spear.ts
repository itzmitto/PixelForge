import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "abyss-spear",
  "name": "Abyss Spear",
  "category": "Water",
  "tags": [
    "Projectiles"
  ],
  "description": "A dense spear of abyssal water rushes ahead and splashes on impact.",
  "style": "projectile",
  "seed": 1501,
  "palette": [
    "#071627",
    "#0d3a65",
    "#1672b4",
    "#27b8e8",
    "#a4efff",
    "#ebffff"
  ],
  "frames": 78,
  "poster": 24,
  "loop": false,
  "groundY": 14,
  "radius": 24,
  "glow": [
    80,
    190,
    255
  ]
}
)
