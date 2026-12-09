import { referenceEffect } from '../../reference/art.ts'
import { explosions } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'big-explosion', name: "Big explosion", category: 'Explosions',
  description: "A huge floor blast rolls into a climbing mushroom cloud.",
  seconds: 7.2, loop: false, palette: 'fire', size: [144, 112],
  poster: 0.49, actor: false, draw: explosions["big-explosion"],
})
