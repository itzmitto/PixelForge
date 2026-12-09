import { referenceEffect } from '../../reference/art.ts'
import { waterEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'bubbles', name: "Bubbles", category: 'Water',
  description: "Glass bubbles rise from the floor and widen as they break the surface.",
  seconds: 4, loop: true, palette: 'water', size: [144, 112],
  poster: 0.49, actor: false, draw: waterEnvironment["bubbles"],
})
