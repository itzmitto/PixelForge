import { referenceEffect } from '../../reference/art.ts'
import { projectiles } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'plasma-shot', name: "Plasma shot", category: 'Projectiles',
  description: "A glob of energy leads flickering branches along its tail.",
  seconds: 0.8, loop: true, palette: 'neon', size: [144, 96],
  poster: 0.49, actor: false, draw: projectiles["plasma-shot"],
})
