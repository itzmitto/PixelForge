import { referenceEffect } from '../../reference/art.ts'
import { waterEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'waterfall', name: "Waterfall", category: 'Water',
  description: "Moving water bands fall through a rock face into foaming spray.",
  seconds: 2, loop: true, palette: 'water', size: [144, 112],
  poster: 0.49, actor: false, draw: waterEnvironment["waterfall"],
})
