import { referenceEffect } from '../../reference/art.ts'
import { critters } from '../../reference/critters.ts'

export default referenceEffect({
  id: 'fish-school', name: "Fish school", category: 'Critters',
  description: "Six fish wave their tails and change direction along staggered paths.",
  seconds: 4.8, loop: true, palette: 'water', size: [128, 112],
  poster: 0.49, actor: false, draw: critters["fish-school"],
})
