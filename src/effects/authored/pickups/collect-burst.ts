import { referenceEffect } from '../../reference/art.ts'
import { pickups } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'collect-burst', name: "Collect burst", category: 'Pickups',
  description: "Light and ribbon fragments escape from a collected pickup.",
  seconds: 1.35, loop: false, palette: 'sun', size: [128, 112],
  poster: 0.49, actor: false, draw: pickups["collect-burst"],
})
