import { referenceEffect } from '../../reference/art.ts'
import { pickups } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'chest-open', name: "Chest open", category: 'Pickups',
  description: "A banded chest opens and releases a curved row of coins.",
  seconds: 4.6, loop: false, palette: 'sun', size: [128, 112],
  poster: 0.49, actor: false, draw: pickups["chest-open"],
})
