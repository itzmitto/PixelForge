import { referenceEffect } from '../../reference/art.ts'
import { explosions } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'firework-burst', name: "Firework burst", category: 'Explosions',
  description: "A rising light breaks into a round burst of falling fragments.",
  seconds: 3.6, loop: false, palette: 'fire', size: [144, 112],
  poster: 0.49, actor: false, draw: explosions["firework-burst"],
})
