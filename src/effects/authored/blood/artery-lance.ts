import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "artery-lance",
  "name": "Artery Lance",
  "category": "Blood",
  "tags": [
    "Projectiles"
  ],
  "description": "A pressurized blood lance rockets forward with a dark red core.",
  "style": "projectile",
  "seed": 2403,
  "palette": [
    "#21090d",
    "#5c1520",
    "#9e2735",
    "#dd4f5f",
    "#ffbcc5",
    "#fff5f5"
  ],
  "frames": 72,
  "poster": 22,
  "loop": false,
  "groundY": 10,
  "radius": 24,
  "glow": [
    210,
    90,
    110
  ]
}
)
