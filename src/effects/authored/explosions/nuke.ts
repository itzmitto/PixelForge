import { referenceEffect } from '../../reference/art.ts'
import { explosions } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'nuke', name: "Nuke", category: 'Explosions',
  description: "A bright rising column widens into a smoky cap and sends out a broad floor ring.",
  seconds: 9, loop: false, palette: 'fire', size: [144, 112],
  poster: 0.49, actor: false, draw: explosions["nuke"],
})
