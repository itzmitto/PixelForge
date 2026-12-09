import { spellEffect } from '../../repertoire/effect.ts'
import { shockwave, sigil, vortex, weather } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'combat-tornado', name: 'Tornado (Combat)', category: 'Wind', status: 'wind',
  description: "Pale ribbons coil from an open base into a tall, leaning funnel.",
  duration: 2.88, release: .35, hits: [.56,.74], power: 1.10,
  weapon: 'none', particle: 'trail', style: 'onehand',
  cues: [
    [vortex, .35, .92, 'ground', 45, 4],
    [sigil, .19, .58, 'ground', 26, 7],
    [weather, .49, .84, 'target', 29, 23],
    [shockwave, .73, .94, 'ground', 38, 2],
  ],
})
