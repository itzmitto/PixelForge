import { referenceEffect } from '../../reference/art.ts'
import { fireEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'brazier', name: "Brazier", category: 'Fire',
  description: "Fire rolls from a shallow metal brazier balanced on three legs.",
  seconds: 3, loop: true, palette: 'fire', size: [128, 112],
  poster: 0.49, actor: false, draw: fireEnvironment["brazier"],
})
