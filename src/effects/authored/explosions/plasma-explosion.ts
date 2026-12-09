import { referenceEffect } from '../../reference/art.ts'
import { explosions } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'plasma-explosion', name: "Plasma explosion", category: 'Explosions',
  description: "A violet shell expands around several short electrical branches.",
  seconds: 1.7, loop: false, palette: 'fire', size: [144, 112],
  poster: 0.49, actor: false, draw: explosions["plasma-explosion"],
})
