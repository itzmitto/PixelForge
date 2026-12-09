import { referenceEffect } from '../../reference/art.ts'
import { technology } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'teleporter-pad', name: "Teleporter pad", category: 'Sci-fi',
  description: "Thin rings ascend from a powered projection pad.",
  seconds: 2.4, loop: true, palette: 'neon', size: [144, 112],
  poster: 0.49, actor: false, draw: technology["teleporter-pad"],
})
