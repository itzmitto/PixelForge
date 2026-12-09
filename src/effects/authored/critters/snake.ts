import { referenceEffect } from '../../reference/art.ts'
import { critters } from '../../reference/critters.ts'

export default referenceEffect({
  id: 'snake', name: "Snake", category: 'Critters',
  description: "Alternating bands travel down the body toward a flicking tongue.",
  seconds: 2.4, loop: true, palette: 'leaf', size: [128, 112],
  poster: 0.49, actor: false, draw: critters["snake"],
})
