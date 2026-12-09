import { spellEffect } from '../../repertoire/effect.ts'
import { mist, vortex, weather } from '../../repertoire/fields.ts'
import { ridgeline } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'combat-blizzard', name: 'Blizzard (Combat)', category: 'Ice', status: 'ice',
  description: "Two snowfall layers cross a capped funnel with a narrow clearing at its base.",
  duration: 3.14, release: .27, hits: [.50,.73], power: .83,
  weapon: 'froststaff', particle: 'ice', style: 'staff',
  cues: [
    [weather, .27, .92, 'target', 41, 59],
    [vortex, .33, .89, 'ground', 33, 3],
    [mist, .22, .97, 'ground', 43, 12],
    [ridgeline, .59, .87, 'ground', 20, 6],
  ],
})
