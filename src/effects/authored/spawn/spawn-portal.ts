import { referenceEffect } from '../../reference/art.ts'
import { spawn } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'spawn-portal', name: "Spawn portal", category: 'Spawn & Death',
  description: "A low ring frames a brief purple doorway and surrounding vapor.",
  seconds: 3.8, loop: false, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: false, draw: spawn["spawn-portal"],
})
