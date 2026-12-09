import { referenceEffect } from '../../reference/art.ts'
import { spawn } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'respawn-beam', name: "Respawn beam", category: 'Spawn & Death',
  description: "A scan bar rebuilds the knight from the feet up within light.",
  seconds: 2.5, loop: false, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: true, draw: spawn["respawn-beam"],
})
