import { referenceEffect } from '../../reference/art.ts'
import { pickups } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'power-star', name: "Power star", category: 'Pickups',
  description: "A rotating star throws a thin ring beneath its orbit.",
  seconds: 1.6, loop: true, palette: 'sun', size: [128, 112],
  poster: 0.49, actor: false, draw: pickups["power-star"],
})
