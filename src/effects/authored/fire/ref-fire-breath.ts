import { referenceEffect } from '../../reference/art.ts'
import { fireEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'ref-fire-breath', name: "Fire breath Study", category: 'Fire',
  description: "A continuous tapered fire cone trails hot flecks and breaks into mottled tongues.",
  seconds: 1.5, loop: true, palette: 'fire', size: [128, 112],
  poster: 0.49, actor: false, draw: fireEnvironment["fire-breath"],
})
