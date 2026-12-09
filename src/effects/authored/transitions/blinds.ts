import { referenceEffect } from '../../reference/art.ts'
import { transitions } from '../../reference/transitions.ts'

export default referenceEffect({
  id: 'blinds', name: "Blinds", category: 'Transitions',
  description: "Thin horizontal bars close in staggered rows.",
  seconds: 2, loop: false, palette: 'cloud', size: [144, 96],
  poster: 0.59, actor: false, draw: transitions["blinds"],
})
