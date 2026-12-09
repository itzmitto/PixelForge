import { referenceEffect } from '../../reference/art.ts'
import { critters } from '../../reference/critters.ts'

export default referenceEffect({
  id: 'wisp', name: "Wisp", category: 'Critters',
  description: "A wandering light spirals above a tapering tail.",
  seconds: 3.2, loop: true, palette: 'fire', size: [128, 112],
  poster: 0.49, actor: false, draw: critters["wisp"],
})
