import { referenceEffect } from '../../reference/art.ts'
import { critters } from '../../reference/critters.ts'

export default referenceEffect({
  id: 'bird', name: "Bird", category: 'Critters',
  description: "A long-tailed bird banks through a flapping flight cycle.",
  seconds: 2.4, loop: true, palette: 'sun', size: [128, 112],
  poster: 0.49, actor: false, draw: critters["bird"],
})
