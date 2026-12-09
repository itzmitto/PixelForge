import { referenceEffect } from '../../reference/art.ts'
import { condition } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'haste', name: "Haste", category: 'Status',
  description: "Pale afterimages and long streaks follow the moving knight.",
  seconds: 1.2, loop: true, palette: 'wind', size: [128, 112],
  poster: 0.49, actor: true, draw: condition["haste"],
})
