import { referenceEffect } from '../../reference/art.ts'
import { pickups } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'crystal-shard', name: "Crystal shard", category: 'Pickups',
  description: "A tall hovering shard turns across angular highlights.",
  seconds: 3.2, loop: true, palette: 'sun', size: [128, 112],
  poster: 0.49, actor: false, draw: pickups["crystal-shard"],
})
