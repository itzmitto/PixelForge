import { referenceEffect } from '../../reference/art.ts'
import { explosions } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'implosion', name: "Implosion", category: 'Explosions',
  description: "Concentric marks collapse into a dark point and pop back outward.",
  seconds: 1.65, loop: false, palette: 'fire', size: [144, 112],
  poster: 0.43, actor: false, draw: explosions["implosion"],
})
