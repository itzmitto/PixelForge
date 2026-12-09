import { referenceEffect } from '../../reference/art.ts'
import { critters } from '../../reference/critters.ts'

export default referenceEffect({
  id: 'butterfly', name: "Butterfly", category: 'Critters',
  description: "Spotted wings fold around a narrow articulated body.",
  seconds: 3.2, loop: true, palette: 'red', size: [128, 112],
  poster: 0.49, actor: false, draw: critters["butterfly"],
})
