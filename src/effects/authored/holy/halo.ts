import { referenceEffect } from '../../reference/art.ts'
import { condition } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'halo', name: "Halo", category: 'Holy',
  description: "Two thin gold rims sway overhead, trailing dust from a traveling glint.",
  seconds: 2, loop: true, palette: 'holy', size: [128, 112],
  poster: 0.49, actor: true, draw: condition["halo"],
})
