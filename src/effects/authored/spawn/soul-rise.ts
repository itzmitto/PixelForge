import { referenceEffect } from '../../reference/art.ts'
import { spawn } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'soul-rise', name: "Soul rise", category: 'Spawn & Death',
  description: "A pale double lifts out of the fading knight.",
  seconds: 3.2, loop: false, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: true, draw: spawn["soul-rise"],
})
