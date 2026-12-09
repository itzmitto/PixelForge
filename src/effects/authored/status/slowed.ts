import { referenceEffect } from '../../reference/art.ts'
import { condition } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'slowed', name: "Slowed", category: 'Status',
  description: "A segmented clock surrounds the knight and sweeps one long arm.",
  seconds: 2.4, loop: true, palette: 'water', size: [128, 112],
  poster: 0.49, actor: true, draw: condition["slowed"],
})
