import { referenceEffect } from '../../reference/art.ts'
import { pickups } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'loot-beam', name: "Loot beam", category: 'Pickups',
  description: "A thin beacon rises above a faceted collectible.",
  seconds: 2.4, loop: true, palette: 'sun', size: [128, 112],
  poster: 0.49, actor: false, draw: pickups["loot-beam"],
})
