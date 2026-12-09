import { referenceEffect } from '../../reference/art.ts'
import { explosions } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'cartoon-pow', name: "Cartoon POW", category: 'Explosions',
  description: "A drawn POW mark springs out over a jagged comic burst.",
  seconds: 1.05, loop: false, palette: 'fire', size: [144, 112],
  poster: 0.49, actor: false, draw: explosions["cartoon-pow"],
})
