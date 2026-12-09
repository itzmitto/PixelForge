import { referenceEffect } from '../../reference/art.ts'
import { condition } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'petrified', name: "Petrified", category: 'Status',
  description: "Patches of armor take on a granular stone ramp as spikes rise.",
  seconds: 3.8, loop: false, palette: 'earth', size: [128, 112],
  poster: 0.49, actor: true, draw: condition["petrified"],
})
