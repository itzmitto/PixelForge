import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "meteor-slam",
  "name": "Meteor Slam",
  "category": "Explosions",
  "tags": [
    "Impacts"
  ],
  "description": "A meteor-like blast lands and explodes in a heavy fiery detonation.",
  "style": "burst",
  "seed": 2501,
  "palette": [
    "#29130d",
    "#6b2616",
    "#c9481e",
    "#ff8c2e",
    "#ffd56f",
    "#fff8da"
  ],
  "frames": 102,
  "poster": 34,
  "loop": false,
  "groundY": 18,
  "radius": 36,
  "glow": [
    255,
    132,
    60
  ]
}
)
