import { referenceEffect } from '../../reference/art.ts'
import { explosions } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'dirt-explosion', name: "Dirt explosion", category: 'Explosions',
  description: "Dense clods arc over a wide split in the ground.",
  seconds: 3.6, loop: false, palette: 'fire', size: [144, 112],
  poster: 0.49, actor: false, draw: explosions["dirt-explosion"],
})
