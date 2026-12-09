import { referenceEffect } from '../../reference/art.ts'
import { critters } from '../../reference/critters.ts'

export default referenceEffect({
  id: 'flying-skull', name: "Flying skull", category: 'Critters',
  description: "A bobbing skull trails dim points of light and a loose jaw.",
  seconds: 2.4, loop: true, palette: 'shadow', size: [128, 112],
  poster: 0.49, actor: false, draw: critters["flying-skull"],
})
