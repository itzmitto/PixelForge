import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "falcon-rush",
  "name": "Falcon Rush",
  "category": "Wind",
  "tags": [
    "Projectiles"
  ],
  "description": "A razor-fast wind bolt flies with a falcon-like silhouette.",
  "style": "projectile",
  "seed": 1701,
  "palette": [
    "#0f1a19",
    "#1e4a47",
    "#31948c",
    "#65d9d0",
    "#cbfffb",
    "#f5ffff"
  ],
  "frames": 72,
  "poster": 22,
  "loop": false,
  "groundY": 10,
  "radius": 24,
  "glow": [
    126,
    232,
    224
  ]
}
)
