import { referenceEffect } from '../../reference/art.ts'
import { transitions } from '../../reference/transitions.ts'

export default referenceEffect({
  id: 'iris', name: "Iris", category: 'Transitions',
  description: "An oval aperture closes in around the remaining picture.",
  seconds: 2.2, loop: false, palette: 'cloud', size: [144, 96],
  poster: 0.49, actor: false, draw: transitions["iris"],
})
