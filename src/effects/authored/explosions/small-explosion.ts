import { referenceEffect } from '../../reference/art.ts'
import { explosions } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'small-explosion', name: "Smoke Column Explosion", category: 'Explosions',
  description: "A compact ground detonation lifts a warm cloud and scattered debris.",
  seconds: 5.4, loop: false, palette: 'fire', size: [144, 112],
  poster: 0.49, actor: false, draw: explosions["small-explosion"],
})
