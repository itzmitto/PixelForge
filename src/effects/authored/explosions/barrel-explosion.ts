import { referenceEffect } from '../../reference/art.ts'
import { explosions } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'barrel-explosion', name: "Barrel explosion", category: 'Explosions',
  description: "A banded barrel sparks, splits and sends burning fragments outward.",
  seconds: 5.2, loop: false, palette: 'fire', size: [144, 112],
  poster: 0.49, actor: false, draw: explosions["barrel-explosion"],
})
