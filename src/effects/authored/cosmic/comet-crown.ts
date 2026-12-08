import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "comet-crown",
  "name": "Comet Crown",
  "category": "Cosmic",
  "tags": [
    "Character Effects"
  ],
  "description": "Orbiting comet-fragments form a regal cosmic crown around the target.",
  "style": "aura",
  "seed": 2303,
  "palette": [
    "#0d1124",
    "#28366e",
    "#594bc8",
    "#a379f4",
    "#cce6ff",
    "#fffaff"
  ],
  "frames": 168,
  "poster": 46,
  "loop": true,
  "groundY": 8,
  "radius": 30,
  "glow": [
    156,
    160,
    255
  ]
}
)
