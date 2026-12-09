import { referenceEffect } from '../../reference/art.ts'
import { condition } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'blessing', name: "Blessing", category: 'Holy',
  description: "Gold feathers and floor runes bathe the knight in rising particles.",
  seconds: 3, loop: true, palette: 'holy', size: [128, 112],
  poster: 0.49, actor: true, draw: condition["blessing"],
})
