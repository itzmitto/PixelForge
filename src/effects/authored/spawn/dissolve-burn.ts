import { referenceEffect } from '../../reference/art.ts'
import { spawn } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'dissolve-burn', name: "Dissolve burn", category: 'Spawn & Death',
  description: "A rising ember seam leaves dark sparks where armor disappears.",
  seconds: 3.6, loop: false, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: true, draw: spawn["dissolve-burn"],
})
