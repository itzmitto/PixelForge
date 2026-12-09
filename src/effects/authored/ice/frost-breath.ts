import { referenceEffect } from '../../reference/art.ts'
import { fireEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'frost-breath', name: "Frost breath", category: 'Ice',
  description: "A pressurized ice cone carries bands of frost and tiny sharp flakes.",
  seconds: 1.2, loop: true, palette: 'ice', size: [144, 112],
  poster: 0.49, actor: false, draw: fireEnvironment["frost-breath"],
})
