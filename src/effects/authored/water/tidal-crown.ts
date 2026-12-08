import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "tidal-crown",
  "name": "Tidal Crown",
  "category": "Water",
  "tags": [
    "Character Effects"
  ],
  "description": "A crown of looping water currents circulates around its center.",
  "style": "aura",
  "seed": 1502,
  "palette": [
    "#07192c",
    "#0f3f66",
    "#1b76ab",
    "#31bce2",
    "#a8efff",
    "#f0ffff"
  ],
  "frames": 150,
  "poster": 36,
  "loop": true,
  "groundY": 8,
  "radius": 30,
  "glow": [
    78,
    188,
    255
  ]
}
)
