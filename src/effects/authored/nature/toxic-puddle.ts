import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'toxic-puddle', name: "Toxic puddle", category: 'Nature',
  description: "Small bubbles expand on a black pool with a green edge.",
  seconds: 4, loop: true, palette: 'nature', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["toxic-puddle"],
})
