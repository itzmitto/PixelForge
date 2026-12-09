import { referenceEffect } from '../../reference/art.ts'
import { pickups } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'coin-spin', name: "Coin spin", category: 'Pickups',
  description: "A gold coin spins between a narrow edge and a broad face.",
  seconds: 1.6, loop: true, palette: 'sun', size: [128, 112],
  poster: 0.49, actor: false, draw: pickups["coin-spin"],
})
