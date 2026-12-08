import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "prism-lance",
  "name": "Prism Lance",
  "category": "Arcane",
  "tags": [
    "Projectiles"
  ],
  "description": "A crystalline arcane lance drives forward with refracted light.",
  "style": "projectile",
  "seed": 1802,
  "palette": [
    "#120f24",
    "#352866",
    "#6046b7",
    "#a081ff",
    "#dcd0ff",
    "#ffffff"
  ],
  "frames": 84,
  "poster": 28,
  "loop": false,
  "groundY": 12,
  "radius": 24,
  "glow": [
    188,
    160,
    255
  ]
}
)
