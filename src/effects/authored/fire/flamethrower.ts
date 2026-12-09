import { referenceEffect } from '../../reference/art.ts'
import { fireEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'flamethrower', name: "Flamethrower", category: 'Fire',
  description: "A metal nozzle spits a concentrated jet which breaks into flickering drops.",
  seconds: 1.6, loop: true, palette: 'fire', size: [128, 112],
  poster: 0.49, actor: false, draw: fireEnvironment["flamethrower"],
})
