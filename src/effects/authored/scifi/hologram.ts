import { referenceEffect } from '../../reference/art.ts'
import { technology } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'hologram', name: "Hologram", category: 'Sci-fi',
  description: "A wireframe rotates in a projection cone on a small platform.",
  seconds: 4, loop: true, palette: 'neon', size: [144, 112],
  poster: 0.49, actor: false, draw: technology["hologram"],
})
