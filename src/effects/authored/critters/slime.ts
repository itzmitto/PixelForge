import { referenceEffect } from '../../reference/art.ts'
import { critters } from '../../reference/critters.ts'

export default referenceEffect({
  id: 'slime', name: "Slime", category: 'Critters',
  description: "A squash-and-stretch jelly hops in a low arc.",
  seconds: 1.8, loop: true, palette: 'leaf', size: [128, 112],
  poster: 0.49, actor: false, draw: critters["slime"],
})
