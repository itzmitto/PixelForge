import { referenceEffect } from '../../reference/art.ts'
import { spawn } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'poof', name: "Poof", category: 'Spawn & Death',
  description: "A soft ring of puffs expands into a small white pop.",
  seconds: 1.6, loop: false, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: false, draw: spawn["poof"],
})
