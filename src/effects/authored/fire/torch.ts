import { referenceEffect } from '../../reference/art.ts'
import { fireEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'torch', name: "Torch", category: 'Fire',
  description: "A wrapped wall torch fans uneven flame over its iron bracket.",
  seconds: 2, loop: true, palette: 'fire', size: [128, 112],
  poster: 0.49, actor: false, draw: fireEnvironment["torch"],
})
