import { spellEffect } from '../../repertoire/effect.ts'
import { mist, sigil } from '../../repertoire/fields.ts'
import { rampart, ridgeline } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'ice-wall', name: 'Ice Wall', category: 'Ice', status: 'ice',
  description: "Segmented frozen columns lock together and foam with frost at the base.",
  duration: 2.57, release: .39, hits: [.55], power: 1.15,
  weapon: 'froststaff', particle: 'ice', style: 'staff',
  cues: [
    [sigil, .20, .48, 'ground', 25, 6],
    [rampart, .39, .85, 'ground', 42, 5],
    [ridgeline, .52, .91, 'ground', 23, 8],
    [mist, .60, .95, 'ground', 30, 7],
  ],
})
