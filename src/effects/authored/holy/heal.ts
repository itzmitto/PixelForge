import { referenceEffect } from '../../reference/art.ts'
import { condition } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'heal', name: "Heal", category: 'Holy',
  description: "Small plus-shaped flares rise from a restoring circle around the knight.",
  seconds: 1.9, loop: false, palette: 'holy', size: [128, 112],
  poster: 0.49, actor: true, draw: condition["heal"],
})
