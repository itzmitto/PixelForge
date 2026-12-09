import { referenceEffect } from '../../reference/art.ts'
import { condition } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'sleep', name: "Sleep", category: 'Status',
  description: "Soft blue letters drift away from a lowered helmet.",
  seconds: 2.4, loop: true, palette: 'ice', size: [128, 112],
  poster: 0.49, actor: true, draw: condition["sleep"],
})
