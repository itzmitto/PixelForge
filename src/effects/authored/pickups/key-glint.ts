import { referenceEffect } from '../../reference/art.ts'
import { pickups } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'key-glint', name: "Key glint", category: 'Pickups',
  description: "A small key catches light passing along its bit.",
  seconds: 2, loop: true, palette: 'sun', size: [128, 112],
  poster: 0.49, actor: false, draw: pickups["key-glint"],
})
