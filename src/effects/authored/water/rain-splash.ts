import { referenceEffect } from '../../reference/art.ts'
import { waterEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'rain-splash', name: "Rain splash", category: 'Water',
  description: "Drops fall into a shared pool and throw overlapping rings.",
  seconds: 2.4, loop: true, palette: 'water', size: [144, 112],
  poster: 0.49, actor: false, draw: waterEnvironment["rain-splash"],
})
