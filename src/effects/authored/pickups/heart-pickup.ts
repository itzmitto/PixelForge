import { referenceEffect } from '../../reference/art.ts'
import { pickups } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'heart-pickup', name: "Heart pickup", category: 'Pickups',
  description: "A floating heart swells and lands above a narrow ring.",
  seconds: 1.2, loop: true, palette: 'sun', size: [128, 112],
  poster: 0.49, actor: false, draw: pickups["heart-pickup"],
})
