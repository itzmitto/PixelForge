import { referenceEffect } from '../../reference/art.ts'
import { critters } from '../../reference/critters.ts'

export default referenceEffect({
  id: 'eyeball', name: "Eyeball", category: 'Critters',
  description: "A wandering iris looks across a drifting eye with trailing filaments.",
  seconds: 3.2, loop: true, palette: 'red', size: [128, 112],
  poster: 0.49, actor: false, draw: critters["eyeball"],
})
