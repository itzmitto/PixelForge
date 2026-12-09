import { referenceEffect } from '../../reference/art.ts'
import { transitions } from '../../reference/transitions.ts'

export default referenceEffect({
  id: 'burn-away', name: "Burn away", category: 'Transitions',
  description: "An irregular ember seam sweeps through the field of pixels.",
  seconds: 3, loop: false, palette: 'fire', size: [144, 96],
  poster: 0.49, actor: false, draw: transitions["burn-away"],
})
