import { referenceEffect } from '../../reference/art.ts'
import { explosions } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'firework-rocket', name: "Firework rocket", category: 'Explosions',
  description: "A shell coasts upward and unrolls several long falling fronds.",
  seconds: 3.8, loop: false, palette: 'fire', size: [144, 112],
  poster: 0.58, actor: false, draw: explosions["firework-rocket"],
})
