import { referenceEffect } from '../../reference/art.ts'
import { projectiles } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'laser-bolt', name: "Laser bolt", category: 'Projectiles',
  description: "A white-hot bolt rides a thin tapering magenta beam.",
  seconds: 0.5, loop: true, palette: 'red', size: [144, 96],
  poster: 0.49, actor: false, draw: projectiles["laser-bolt"],
})
