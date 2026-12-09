import { referenceEffect } from '../../reference/art.ts'
import { projectiles } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'homing-missile', name: "Homing missile", category: 'Projectiles',
  description: "A finned missile curves upward, banks and dives into a fiery burst.",
  seconds: 3.8, loop: false, palette: 'fire', size: [144, 96],
  poster: 0.49, actor: false, draw: projectiles["homing-missile"],
})
