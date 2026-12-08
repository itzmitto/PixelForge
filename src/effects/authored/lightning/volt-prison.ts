import { makeHeroSpell } from '../_hero_pack.ts'

export default makeHeroSpell({
  "id": "volt-prison",
  "name": "Volt Prison",
  "category": "Lightning",
  "tags": [
    "Character Effects",
    "Portals"
  ],
  "description": "Rotating rings of current form a prison of snapping electric arcs.",
  "style": "portal",
  "seed": 1302,
  "palette": [
    "#101530",
    "#26357a",
    "#4560dd",
    "#76b4ff",
    "#d6eeff",
    "#fbffff"
  ],
  "frames": 144,
  "poster": 44,
  "loop": true,
  "groundY": 8,
  "radius": 26,
  "glow": [
    128,
    208,
    255
  ]
}
)
