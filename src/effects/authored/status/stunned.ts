import { referenceEffect } from '../../reference/art.ts'
import { condition } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'stunned', name: "Stunned", category: 'Status',
  description: "A garland of small gold stars circles the visor.",
  seconds: 2, loop: true, palette: 'sun', size: [128, 112],
  poster: 0.49, actor: true, draw: condition["stunned"],
})
