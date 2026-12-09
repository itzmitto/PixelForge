import { referenceEffect } from '../../reference/art.ts'
import { waterEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'ref-whirlpool', name: "Whirlpool Study", category: 'Water',
  description: "Several spiraling foam arms curl into a dark water eye.",
  seconds: 3, loop: true, palette: 'water', size: [144, 112],
  poster: 0.49, actor: false, draw: waterEnvironment["whirlpool"],
})
