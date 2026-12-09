import { spellEffect } from '../../repertoire/effect.ts'
import { shockwave, vortex, weather } from '../../repertoire/fields.ts'
import { vines } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'leaf-tornado', name: 'Leaf Tornado', category: 'Nature', status: 'nature',
  description: "Thin leaf clusters spiral upward through a crooked funnel with a low dust skirt.",
  duration: 2.87, release: .35, hits: [.55,.74], power: 1.10,
  weapon: 'wand', particle: 'leaf', style: 'staff',
  cues: [
    [vortex, .35, .88, 'ground', 41, 4],
    [weather, .37, .87, 'target', 35, 37],
    [vines, .47, .76, 'ground', 25, 5],
    [shockwave, .72, .95, 'ground', 33, 2],
  ],
})
