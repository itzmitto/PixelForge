import { referenceEffect } from '../../reference/art.ts'
import { waterEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'wave-crash', name: "Wave crash", category: 'Water',
  description: "A broad breaking lip curls over a dark face and throws spray.",
  seconds: 3.2, loop: false, palette: 'water', size: [144, 112],
  poster: 0.49, actor: false, draw: waterEnvironment["wave-crash"],
})
