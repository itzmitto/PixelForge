import { referenceEffect } from '../../reference/art.ts'
import { fireEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'campfire', name: "Campfire", category: 'Fire',
  description: "Folded orange tongues and sparks lift from crossed logs.",
  seconds: 3, loop: true, palette: 'fire', size: [128, 112],
  poster: 0.49, actor: false, draw: fireEnvironment["campfire"],
})
