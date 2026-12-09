import { referenceEffect } from '../../reference/art.ts'
import { spawn } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'blink-in', name: "Blink in", category: 'Arcane',
  description: "Particles collect into a slit that opens over the arriving knight.",
  seconds: 1.4, loop: false, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: true, draw: spawn["blink-in"],
})
