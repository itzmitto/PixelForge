import { referenceEffect } from '../../reference/art.ts'
import { condition } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'rage', name: "Rage", category: 'Status',
  description: "A pulsing silhouette flares red between two pillars of fire.",
  seconds: 1.2, loop: true, palette: 'fire', size: [128, 112],
  poster: 0.49, actor: true, draw: condition["rage"],
})
