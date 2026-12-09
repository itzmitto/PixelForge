import { referenceEffect } from '../../reference/art.ts'
import { spawn } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'blink-out', name: "Blink out", category: 'Arcane',
  description: "The armor compresses into a glowing seam and streams away.",
  seconds: 1.6, loop: false, palette: 'arcane', size: [128, 112],
  poster: 0.36, actor: true, draw: spawn["blink-out"],
})
