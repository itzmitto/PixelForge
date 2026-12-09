import { referenceEffect } from '../../reference/art.ts'
import { waterEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'splash', name: "Splash", category: 'Water',
  description: "A vertical crown opens from a landing point and breaks into spray.",
  seconds: 2.5, loop: false, palette: 'water', size: [144, 112],
  poster: 0.49, actor: false, draw: waterEnvironment["splash"],
})
