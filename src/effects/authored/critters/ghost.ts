import { referenceEffect } from '../../reference/art.ts'
import { critters } from '../../reference/critters.ts'

export default referenceEffect({
  id: 'ghost', name: "Ghost", category: 'Critters',
  description: "A rippling translucent sheet floats around two shaded eyes.",
  seconds: 2.4, loop: true, palette: 'shadow', size: [128, 112],
  poster: 0.49, actor: false, draw: critters["ghost"],
})
