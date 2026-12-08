import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "crystal-rain",
  "name": "Crystal Rain",
  "category": "Ice",
  "tags": [
    "Impacts"
  ],
  "description": "Tall crystal shards rain down in repeated frozen streaks.",
  "style": "rain",
  "seed": 1403,
  "palette": [
    "#0a1524",
    "#173456",
    "#2f6e96",
    "#69b7d9",
    "#c5efff",
    "#fbffff"
  ],
  "frames": 120,
  "poster": 36,
  "loop": false,
  "groundY": 18,
  "radius": 24,
  "glow": [
    145,
    218,
    255
  ]
}
)
