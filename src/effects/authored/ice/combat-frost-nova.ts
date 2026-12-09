import { spellEffect } from '../../repertoire/effect.ts'
import { shockwave, sigil } from '../../repertoire/fields.ts'
import { ridgeline } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'combat-frost-nova', name: 'Frost Nova (Combat)', category: 'Ice', status: 'ice',
  description: "A snow seal collapses into an expanding double ring and a sharp crown of ice.",
  duration: 1.96, release: .40, hits: [.51], power: 1.05,
  weapon: 'froststaff', particle: 'ice', style: 'staff',
  cues: [
    [sigil, .14, .50, 'ground', 20, 8],
    [shockwave, .40, .87, 'ground', 42, 3],
    [ridgeline, .50, .84, 'ground', 30, 7],
  ],
})
