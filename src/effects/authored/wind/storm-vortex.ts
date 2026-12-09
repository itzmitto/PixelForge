import { spellEffect } from '../../repertoire/effect.ts'
import { corona, vortex } from '../../repertoire/fields.ts'
import { cascade } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'storm-vortex', name: 'Storm Vortex', category: 'Wind', status: 'wind',
  description: "A leaning funnel draws in a branching charge and scatters it across a broken crown.",
  duration: 2.80, release: .36, hits: [.57,.72], power: 1.21,
  weapon: 'none', particle: 'trail', style: 'onehand',
  cues: [
    [vortex, .36, .90, 'ground', 42, 4],
    [cascade, .49, .84, 'target', 39, 5],
    [corona, .69, .9, 'target', 28, 8],
  ],
})
