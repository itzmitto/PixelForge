import { referenceEffect } from '../../reference/art.ts'
import { spawn } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'summon-rise', name: "Summon rise", category: 'Spawn & Death',
  description: "A figure rises above a fault as sparks and dust roll around it.",
  seconds: 4.6, loop: false, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: true, draw: spawn["summon-rise"],
})
