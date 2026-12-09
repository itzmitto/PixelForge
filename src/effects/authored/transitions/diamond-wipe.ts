import { referenceEffect } from '../../reference/art.ts'
import { transitions } from '../../reference/transitions.ts'

export default referenceEffect({
  id: 'diamond-wipe', name: "Diamond wipe", category: 'Transitions',
  description: "A stepped diamond grows outward from the center.",
  seconds: 2, loop: false, palette: 'water', size: [144, 96],
  poster: 0.49, actor: false, draw: transitions["diamond-wipe"],
})
