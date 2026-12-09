import { referenceEffect } from '../../reference/art.ts'
import { waterEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'water-jet', name: "Water jet", category: 'Water',
  description: "A tapered water jet crosses the stage and drops into a small ring.",
  seconds: 1, loop: true, palette: 'water', size: [144, 112],
  poster: 0.49, actor: false, draw: waterEnvironment["water-jet"],
})
