import { referenceEffect } from '../../reference/art.ts'
import { spawn } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'disintegrate', name: "Disintegrate", category: 'Spawn & Death',
  description: "A bright seam peels the knight away from the helmet down.",
  seconds: 3.4, loop: false, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: true, draw: spawn["disintegrate"],
})
