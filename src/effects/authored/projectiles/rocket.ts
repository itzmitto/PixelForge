import { referenceEffect } from '../../reference/art.ts'
import { projectiles } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'rocket', name: "Rocket", category: 'Projectiles',
  description: "A pointed steel rocket throws alternating rings of lit exhaust.",
  seconds: 1.2, loop: true, palette: 'fire', size: [144, 96],
  poster: 0.49, actor: false, draw: projectiles["rocket"],
})
