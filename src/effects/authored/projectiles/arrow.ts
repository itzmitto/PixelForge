import { referenceEffect } from '../../reference/art.ts'
import { projectiles } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'arrow', name: "Arrow", category: 'Projectiles',
  description: "A broadhead and fletching cut through short passing air streaks.",
  seconds: 0.6, loop: true, palette: 'sun', size: [144, 96],
  poster: 0.49, actor: false, draw: projectiles["arrow"],
})
