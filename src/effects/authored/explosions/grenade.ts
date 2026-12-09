import { referenceEffect } from '../../reference/art.ts'
import { explosions } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'grenade', name: "Grenade", category: 'Explosions',
  description: "A tumbling charge flashes and scatters sharp fragments across the floor.",
  seconds: 4.2, loop: false, palette: 'fire', size: [144, 112],
  poster: 0.52, actor: false, draw: explosions["grenade"],
})
