import { referenceEffect } from '../../reference/art.ts'
import { transitions } from '../../reference/transitions.ts'

export default referenceEffect({
  id: 'star-iris', name: "Star iris", category: 'Transitions',
  description: "The picture closes toward a five-point aperture.",
  seconds: 2.2, loop: false, palette: 'holy', size: [144, 96],
  poster: 0.66, actor: false, draw: transitions["star-iris"],
})
