import { referenceEffect } from '../../reference/art.ts'
import { ui } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'health-bar-hit', name: "Health bar hit", category: 'UI',
  description: "A segmented meter loses a large portion of its fill and leaves delayed chip damage.",
  seconds: 2, loop: false, palette: 'sun', size: [144, 96],
  poster: 0.49, actor: false, draw: ui["health-bar-hit"],
})
