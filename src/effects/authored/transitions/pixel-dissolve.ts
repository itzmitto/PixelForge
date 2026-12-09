import { referenceEffect } from '../../reference/art.ts'
import { transitions } from '../../reference/transitions.ts'

export default referenceEffect({
  id: 'pixel-dissolve', name: "Pixel dissolve", category: 'Transitions',
  description: "A seeded mosaic gradually fills the frame with coarse squares.",
  seconds: 2.2, loop: false, palette: 'cloud', size: [144, 96],
  poster: 0.49, actor: false, draw: transitions["pixel-dissolve"],
})
