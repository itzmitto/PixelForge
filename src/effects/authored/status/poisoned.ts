import { referenceEffect } from '../../reference/art.ts'
import { condition } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'poisoned', name: "Poisoned", category: 'Status',
  description: "Toxic steam rolls off discolored armor and gathers at the feet.",
  seconds: 1.6, loop: true, palette: 'poison', size: [128, 112],
  poster: 0.49, actor: true, draw: condition["poisoned"],
})
