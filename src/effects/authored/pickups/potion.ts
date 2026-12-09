import { referenceEffect } from '../../reference/art.ts'
import { pickups } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'potion', name: "Potion", category: 'Pickups',
  description: "A glass bottle bobs while bubbles rise through its contents.",
  seconds: 2.4, loop: true, palette: 'sun', size: [128, 112],
  poster: 0.49, actor: false, draw: pickups["potion"],
})
