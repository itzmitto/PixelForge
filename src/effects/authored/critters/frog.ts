import { referenceEffect } from '../../reference/art.ts'
import { critters } from '../../reference/critters.ts'

export default referenceEffect({
  id: 'frog', name: "Frog", category: 'Critters',
  description: "A wide frog kicks into a hop, lands and flicks its tongue.",
  seconds: 2.6, loop: true, palette: 'leaf', size: [128, 112],
  poster: 0.49, actor: false, draw: critters["frog"],
})
