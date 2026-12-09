import { referenceEffect } from '../../reference/art.ts'
import { pickups } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'gem-spin', name: "Gem spin", category: 'Pickups',
  description: "A cut jewel spins against a small shifting glint.",
  seconds: 2.4, loop: true, palette: 'sun', size: [128, 112],
  poster: 0.49, actor: false, draw: pickups["gem-spin"],
})
