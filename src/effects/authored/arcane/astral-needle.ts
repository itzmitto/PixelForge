import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "astral-needle",
  "name": "Astral Needle",
  "category": "Arcane",
  "tags": [
    "Projectiles"
  ],
  "description": "A narrow, high-speed astral dart pierces ahead with a cold glow.",
  "style": "projectile",
  "seed": 1803,
  "palette": [
    "#0f1327",
    "#26356b",
    "#4457c9",
    "#7392ff",
    "#d2deff",
    "#fbfcff"
  ],
  "frames": 66,
  "poster": 20,
  "loop": false,
  "groundY": 10,
  "radius": 24,
  "glow": [
    145,
    170,
    255
  ]
}
)
